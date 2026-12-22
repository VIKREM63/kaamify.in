import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { SERVICES } from './src/data/services';
import { PROFESSIONALS } from './src/data/professionals';
import { lookupDelhiNcrPinCode } from './src/utils/delhiNcrLocations';
import { INITIAL_RENTAL_ITEMS } from './src/data/rentals';
import {
  EMBEDDING_MODEL,
  runSmartMatch,
  SmartRentalSummary,
} from './src/server/smartMatch';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const INTERACTIONS_MODEL = 'gemini-helium';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 30000,
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withBackoff<T>(fn: () => Promise<T>, maxRetries = 1): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isRetryable = /429|500|502|503|504|RESOURCE_EXHAUSTED|UNAVAILABLE/i.test(msg);
      if (!isRetryable || attempt === maxRetries) {
        throw err;
      }
      await new Promise((res) => setTimeout(res, 450 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

const CATALOG_TEXT = SERVICES.map(
  (s) =>
    `${s.slug} | ${s.name} | ₹${s.startingPrice ?? 'Quote'} ${s.pricingUnitLabel} | opts:[${s.options.join(', ')}]`
).join('\n');

const PROS_TEXT = PROFESSIONALS.map(
  (p) =>
    `${p.id}|${p.name}|${p.serviceSlug}|${p.cityZone}|₹${p.startingPrice}|★${p.rating}`
).join('\n');

const BASE_RENTALS_SUMMARY: SmartRentalSummary[] = INITIAL_RENTAL_ITEMS.map((r) => ({
  id: r.id,
  title: r.title,
  category: r.category,
  listingType: r.listingType ?? 'rent',
  condition: r.condition,
  specsLabel: r.specsLabel,
  pricePerDay: r.pricePerDay,
  salePrice: r.salePrice,
  yearOfManufacture: r.yearOfManufacture,
  hoursLoggedLabel: r.hoursLoggedLabel,
  operatorDailyRate: r.operatorAvailable ? r.operatorDailyRate : undefined,
  depositAmount: r.depositAmount,
  societyName: r.societyName,
}));

function mapGeminiError(error: unknown, res: express.Response, fallbackLabel: string): void {
  const msg = error instanceof Error ? error.message : fallbackLabel;
  console.error(`${fallbackLabel}:`, msg);
  if (/API_KEY_INVALID|PERMISSION_DENIED/i.test(msg)) {
    res.status(400).json({
      error: 'Gemini API key could not be validated. Please check Settings > Secrets.',
    });
    return;
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(msg)) {
    res.status(429).json({
      error: 'Kaamify AI is busy right now. Please try again in a few seconds.',
    });
    return;
  }
  if (/timeout|aborted|ETIMEDOUT/i.test(msg)) {
    res.status(504).json({
      error: 'Kaamify AI took too long to respond. Please try again.',
    });
    return;
  }
  res.status(500).json({
    error: `Unable to reach Kaamify AI right now (${msg.slice(0, 140)}).`,
  });
}

function sanitizeImagePayload(
  imageBase64?: unknown,
  imageMimeType?: unknown
): { data: string; mimeType: string } | null {
  if (typeof imageBase64 !== 'string' || typeof imageMimeType !== 'string') return null;
  const trimmedData = imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '').trim();
  const normalizedMime = imageMimeType.trim().toLowerCase() === 'image/jpg'
    ? 'image/jpeg'
    : imageMimeType.trim().toLowerCase();
  if (!/^image\/(jpeg|png|webp)$/.test(normalizedMime)) return null;
  if (trimmedData.length < 64 || trimmedData.length > 6_000_000) return null;
  return { data: trimmedData, mimeType: normalizedMime };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req, res) => {
    const key = process.env.GEMINI_API_KEY;
    res.json({
      ok: true,
      aiConfigured: Boolean(key && key !== 'MY_GEMINI_API_KEY'),
      model: INTERACTIONS_MODEL,
      embeddingModel: EMBEDDING_MODEL,
    });
  });

  app.post('/api/search/smart-match', async (req, res) => {
    try {
      const { query, imageBase64, imageMimeType, activeRentalItems, cityZone } = (req.body ?? {}) as {
        query?: string;
        imageBase64?: string;
        imageMimeType?: string;
        activeRentalItems?: SmartRentalSummary[];
        cityZone?: string;
      };

      const cleanQuery = typeof query === 'string' ? query.trim() : '';
      const validImage = sanitizeImagePayload(imageBase64, imageMimeType);

      if (!cleanQuery && !validImage) {
        res.status(400).json({
          error: 'Enter a search phrase or upload a photo to run Smart Match.',
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Gemini AI key is not configured on the server yet. Please check Settings > Secrets for GEMINI_API_KEY.',
        });
        return;
      }

      const rentalCatalog =
        Array.isArray(activeRentalItems) && activeRentalItems.length > 0
          ? activeRentalItems.slice(0, 40)
          : BASE_RENTALS_SUMMARY;

      const result = await withBackoff(() =>
        runSmartMatch(ai, {
          queryText: cleanQuery || undefined,
          imageBase64: validImage?.data,
          imageMimeType: validImage?.mimeType,
          rentalCatalog,
          serviceLimit: 5,
          professionalLimit: 6,
          rentalLimit: 4,
          cityZoneFilter: typeof cityZone === 'string' ? cityZone : undefined,
        })
      );

      res.json(result);
    } catch (error) {
      mapGeminiError(error, res, 'Smart Match Error');
    }
  });

  app.post('/api/ai/concierge', async (req, res) => {
    try {
      const { query, pinCode, history, activeRentalItems, imageBase64, imageMimeType } = (req.body ?? {}) as {
        query?: string;
        pinCode?: string;
        history?: { role: 'user' | 'assistant'; text: string }[];
        activeRentalItems?: SmartRentalSummary[];
        imageBase64?: string;
        imageMimeType?: string;
      };

      const cleanQuery = typeof query === 'string' ? query.trim() : '';
      const validImage = sanitizeImagePayload(imageBase64, imageMimeType);

      if (cleanQuery.length < 2 && !validImage) {
        res.status(400).json({
          error: 'Please describe what you need or take/upload a problem photo.',
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Gemini AI key is not configured on the server yet. Please check Settings > Secrets for GEMINI_API_KEY.',
        });
        return;
      }

      const pinInfo = pinCode ? lookupDelhiNcrPinCode(pinCode) : null;

      const rentalCatalog =
        Array.isArray(activeRentalItems) && activeRentalItems.length > 0
          ? activeRentalItems.slice(0, 40)
          : BASE_RENTALS_SUMMARY;

      // Compute semantic / multimodal match scores via gemini-embedding-2
      let smartMatchSummary = '';
      let matchScores: Record<string, number> = {};
      try {
        const embeddingMatches = await runSmartMatch(ai, {
          queryText: cleanQuery || undefined,
          imageBase64: validImage?.data,
          imageMimeType: validImage?.mimeType,
          rentalCatalog,
          serviceLimit: 5,
          professionalLimit: 6,
          rentalLimit: 3,
        });
        for (const item of [
          ...embeddingMatches.services,
          ...embeddingMatches.professionals,
          ...embeddingMatches.rentals,
        ]) {
          matchScores[item.id] = item.matchPercent;
        }
        smartMatchSummary = [
          'TOP_EMBEDDING_MATCHES (gemini-embedding-2 cosine similarity):',
          `Services: ${embeddingMatches.services.map((s) => `${s.id}(${s.matchPercent}%)`).join(', ')}`,
          `Professionals: ${embeddingMatches.professionals.map((p) => `${p.id}(${p.matchPercent}%)`).join(', ')}`,
          `Rentals: ${embeddingMatches.rentals.map((r) => `${r.id}(${r.matchPercent}%)`).join(', ')}`,
        ].join('\n');
      } catch (embedErr) {
        console.warn('Smart match pre-retrieval skipped:', embedErr instanceof Error ? embedErr.message : embedErr);
      }

      const rentalsText = rentalCatalog
        .map((r) =>
          r.listingType === 'sale'
            ? `${r.id}|[FOR SALE]|${r.title}|${r.category}|${r.condition}${
                r.specsLabel ? `|${r.specsLabel}` : ''
              }|SalePrice ₹${r.salePrice ?? r.pricePerDay}${
                r.yearOfManufacture ? `|Model ${r.yearOfManufacture}` : ''
              }|${r.societyName}`
            : `${r.id}|[FOR RENT]|${r.title}|${r.category}|${r.condition}${
                r.specsLabel ? `|${r.specsLabel}` : ''
              }|₹${r.pricePerDay}/shift${
                r.operatorDailyRate ? `|op+₹${r.operatorDailyRate}/day` : ''
              }|dep₹${r.depositAmount}|${r.societyName}`
        )
        .join('\n');

      const systemInstruction = [
        'You are Kaamify AI, an intelligent, warm, multi-turn concierge for Kaamify in Delhi NCR, India.',
        'You understand both English and natural Hinglish (e.g., "site ke liye JCB 3DX chahiye", "used JCB or crane kharidni hai", "shaadi ke liye wedding planner chahiye", "ghar ke liye electrician"). Respond clearly and naturally in the same language style the user wrote in (English or light Hinglish).',
        'When the user sends a PHOTO of a problem (leaking pipe, broken AC, damaged switchboard, cracked wall, carpentry issue, appliance fault, vehicle/machine breakdown, pest issue, garden, pet care, event space, etc.), carefully inspect the image, clearly state what issue you see in detectedIssue (under 18 words), and match the single BEST Kaamify service and top 2-3 professionals strictly from SERVICES and PROFESSIONALS.',
        'Kaamify has TWO offerings:',
        `1) Skilled Services across 9 categories (A–I): Events & Celebrations, Fashion & Personal Services (including Personal Assistant), Education & Guidance, Legal & Financial Services, Real Estate & Design, Fitness & Wellness, Digital & Creative Services, Home & Maintenance, and Pet & Other Services (${SERVICES.length} services in SERVICES, ${PROFESSIONALS.length} professionals in PROFESSIONALS).`,
        '2) "Self Help" (Heavy Machinery Rentals & Used Heavy Machines For Sale) — both shift rentals and pre-owned heavy machines FOR SALE from Delhi NCR depots (in SELF_HELP_RENTALS).',
        'Routing rules:',
        '- Choose intentType carefully: "rental" when renting/buying machinery; "service" when needing a skilled professional; "both" when combining a service + machine helps; "advice" for general questions.',
        '- recommendedServiceSlug MUST come strictly from SERVICES, recommendedServiceOption from its opts, and recommendedProfessionalIds (2 best matches) strictly from PROFESSIONALS matching that slug.',
        '- Whenever recommending Self Help machinery/tools, recommendedRentalIds (up to 2) MUST come strictly from SELF_HELP_RENTALS.',
        '- Keep assistantSummary concise and helpful (35-85 words) with real INR numbers from the catalog.',
        '- Provide 2-3 practical checklistTips and 2-3 short followUpSuggestions (under 7 words each).',
        smartMatchSummary ? `\n${smartMatchSummary}` : '',
        `\nSERVICES:\n${CATALOG_TEXT}`,
        `\nPROFESSIONALS:\n${PROS_TEXT}`,
        `\nSELF_HELP_RENTALS:\n${rentalsText}`,
      ]
        .filter(Boolean)
        .join('\n');

      const recentHistory = Array.isArray(history)
        ? history
            .slice(-4)
            .filter(
              (h) =>
                h &&
                (h.role === 'user' || h.role === 'assistant') &&
                typeof h.text === 'string' &&
                h.text.trim().length > 0
            )
            .map((h) => `${h.role === 'assistant' ? 'Assistant' : 'User'}: ${h.text.trim().slice(0, 320)}`)
            .join('\n')
        : '';

      const textPromptParts: string[] = [];
      if (recentHistory) {
        textPromptParts.push(`Recent conversation:\n${recentHistory}`);
      }
      if (cleanQuery) {
        textPromptParts.push(`Current request: ${cleanQuery.slice(0, 700)}`);
      } else if (validImage) {
        textPromptParts.push(
          'Current request: Please inspect this problem photo, diagnose what needs fixing or handling, and recommend the single best Kaamify service and top professionals.'
        );
      }
      if (pinInfo) {
        textPromptParts.push(
          `Resolved NCR PIN: ${pinInfo.pinCode} (${pinInfo.localities.join(', ')}, ${pinInfo.city})`
        );
      }

      const interactionInput = validImage
        ? [
            {
              type: 'image' as const,
              mime_type: validImage.mimeType,
              data: validImage.data,
            },
            {
              type: 'text' as const,
              text: textPromptParts.join('\n\n'),
            },
          ]
        : textPromptParts.join('\n\n');

      const interaction = await withBackoff(() =>
        ai.interactions.create({
          model: INTERACTIONS_MODEL,
          input: interactionInput,
          system_instruction: systemInstruction,
          generation_config: {
            thinking_level: 'minimal',
          },
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                intentType: {
                  type: 'string',
                  enum: ['service', 'rental', 'both', 'advice'],
                },
                detectedIssue: { type: 'string' },
                assistantSummary: { type: 'string' },
                recommendedServiceSlug: { type: 'string' },
                recommendedServiceOption: { type: 'string' },
                recommendedProfessionalIds: {
                  type: 'array',
                  items: { type: 'string' },
                },
                recommendedRentalIds: {
                  type: 'array',
                  items: { type: 'string' },
                },
                estimatedBudgetRange: { type: 'string' },
                suggestedRequirements: { type: 'string' },
                checklistTips: {
                  type: 'array',
                  items: { type: 'string' },
                },
                followUpSuggestions: {
                  type: 'array',
                  items: { type: 'string' },
                },
                extractedPinCode: { type: 'string' },
                extractedArea: { type: 'string' },
                extractedCity: { type: 'string' },
              },
              required: [
                'intentType',
                'assistantSummary',
                'estimatedBudgetRange',
                'suggestedRequirements',
                'checklistTips',
                'followUpSuggestions',
              ],
            },
          },
        })
      );

      const rawText = (interaction.output_text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as Record<string, unknown>;

      const intentType =
        parsed.intentType === 'rental' ||
        parsed.intentType === 'service' ||
        parsed.intentType === 'both' ||
        parsed.intentType === 'advice'
          ? parsed.intentType
          : 'service';

      const validRentalIds = Array.isArray(parsed.recommendedRentalIds)
        ? parsed.recommendedRentalIds
            .map(String)
            .filter((rid) => rentalCatalog.some((r) => r.id === rid))
            .slice(0, 2)
        : [];

      const wantsService =
        intentType === 'service' ||
        intentType === 'both' ||
        (intentType !== 'advice' && validRentalIds.length === 0);

      let matchedSvc = wantsService
        ? SERVICES.find((s) => s.slug === parsed.recommendedServiceSlug)
        : undefined;
      if (wantsService && !matchedSvc) {
        matchedSvc = SERVICES[0];
      }

      const matchedOpt = matchedSvc
        ? matchedSvc.options.includes(String(parsed.recommendedServiceOption ?? ''))
          ? String(parsed.recommendedServiceOption)
          : matchedSvc.options[0]
        : undefined;

      let matchedProIds: string[] = [];
      if (matchedSvc) {
        const servicePros = PROFESSIONALS.filter(
          (p) => p.serviceSlug === matchedSvc!.slug
        );
        const requestedProIds = Array.isArray(parsed.recommendedProfessionalIds)
          ? parsed.recommendedProfessionalIds.map(String)
          : [];
        matchedProIds = requestedProIds
          .filter((pid) => servicePros.some((p) => p.id === pid))
          .slice(0, 2);
        if (matchedProIds.length === 0 && servicePros.length > 0) {
          matchedProIds = servicePros.slice(0, 2).map((p) => p.id);
        }
      }

      const pinFromPrompt =
        typeof parsed.extractedPinCode === 'string' &&
        /^[1-9][0-9]{5}$/.test(parsed.extractedPinCode.trim())
          ? parsed.extractedPinCode.trim()
          : pinInfo?.pinCode;

      const defaultBudget =
        validRentalIds.length > 0 && !matchedSvc
          ? (() => {
              const firstR = rentalCatalog.find((r) => r.id === validRentalIds[0]);
              if (!firstR) return 'See machinery cards';
              if (firstR.listingType === 'sale') {
                return `For Sale: ₹${(firstR.salePrice ?? firstR.pricePerDay).toLocaleString('en-IN')}`;
              }
              return `₹${firstR.pricePerDay}/day + ₹${firstR.depositAmount} refundable deposit`;
            })()
          : matchedSvc?.startingPrice
          ? `Starting ₹${matchedSvc.startingPrice.toLocaleString('en-IN')} (${matchedSvc.pricingUnitLabel})`
          : 'Transparent NCR estimate';

      res.json({
        intentType,
        detectedIssue:
          typeof parsed.detectedIssue === 'string' && parsed.detectedIssue.trim()
            ? parsed.detectedIssue.trim().slice(0, 140)
            : undefined,
        assistantSummary: String(
          parsed.assistantSummary ||
            (matchedSvc
              ? `I recommend ${matchedSvc.name} (${matchedOpt}) for your request.`
              : 'Here are the closest matches from Kaamify Delhi NCR.')
        ),
        recommendedServiceSlug: matchedSvc?.slug,
        recommendedServiceOption: matchedOpt,
        recommendedProfessionalId: matchedProIds[0],
        recommendedProfessionalIds: matchedProIds,
        recommendedRentalIds: validRentalIds,
        matchScores,
        inputMode: validImage && cleanQuery ? 'multimodal' : validImage ? 'image' : 'text',
        estimatedBudgetRange: String(parsed.estimatedBudgetRange || defaultBudget),
        suggestedRequirements: String(
          parsed.suggestedRequirements || cleanQuery.slice(0, 400) || 'Inspect and repair the issue shown in photo.'
        ),
        checklistTips: Array.isArray(parsed.checklistTips)
          ? parsed.checklistTips.slice(0, 3).map(String)
          : [
              'Confirm society gate entry or security desk handover timing.',
              'Share PIN code or landmark for punctual arrival.',
            ],
        followUpSuggestions: Array.isArray(parsed.followUpSuggestions)
          ? parsed.followUpSuggestions.slice(0, 3).map(String)
          : [
              'Show lower-budget options',
              'Check Self Help rentals instead',
              'Compare top 2 professionals',
            ],
        extractedPinCode: pinFromPrompt,
        extractedArea:
          typeof parsed.extractedArea === 'string' && parsed.extractedArea.trim()
            ? parsed.extractedArea.trim()
            : pinInfo?.localities[0],
        extractedCity:
          typeof parsed.extractedCity === 'string' && parsed.extractedCity.trim()
            ? parsed.extractedCity.trim()
            : pinInfo?.city,
      });
    } catch (error) {
      mapGeminiError(error, res, 'AI Concierge Error');
    }
  });

  app.post('/api/ai/refine-requirements', async (req, res) => {
    try {
      const { serviceName, serviceOption, draftNotes } = (req.body ?? {}) as {
        serviceName?: string;
        serviceOption?: string;
        draftNotes?: string;
      };

      if (!draftNotes || typeof draftNotes !== 'string' || draftNotes.trim().length < 4) {
        res.status(400).json({ error: 'Enter a few words about your task first.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Gemini AI key is not configured in Settings > Secrets.',
        });
        return;
      }

      const interaction = await withBackoff(() =>
        ai.interactions.create({
          model: INTERACTIONS_MODEL,
          input: `Service: ${serviceName ?? 'Home Service'} (${serviceOption ?? 'Standard'})\nDraft notes: ${draftNotes.trim().slice(0, 500)}`,
          system_instruction:
            'Rewrite the customer booking draft into a clear, polite, itemized 2-3 sentence requirement brief for a Delhi NCR service specialist. Include key logistics questions (headcount/scope, parking/society entry, equipment needed) in plain text under 70 words. Do not use markdown formatting.',
          generation_config: {
            thinking_level: 'minimal',
          },
          store: false,
        })
      );

      res.json({
        refinedRequirements: (interaction.output_text ?? draftNotes).trim(),
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to refine notes.';
      console.error('AI Refine Error:', msg);
      res.status(500).json({ error: 'Could not refine requirements right now.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kaamify server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
