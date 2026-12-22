import { GoogleGenAI } from '@google/genai';
import { PROFESSIONALS } from '../data/professionals';
import { SERVICES } from '../data/services';

export const EMBEDDING_MODEL = 'gemini-embedding-2';

export interface SmartRentalSummary {
  id: string;
  title: string;
  category: string;
  listingType?: 'rent' | 'sale';
  condition: string;
  specsLabel?: string;
  pricePerDay: number;
  salePrice?: number;
  yearOfManufacture?: number;
  hoursLoggedLabel?: string;
  operatorDailyRate?: number;
  depositAmount: number;
  societyName: string;
}

export interface SmartMatchItem {
  id: string;
  kind: 'service' | 'professional' | 'rental';
  score: number;
  matchPercent: number;
}

export interface SmartMatchResult {
  services: SmartMatchItem[];
  professionals: SmartMatchItem[];
  rentals: SmartMatchItem[];
  inputMode: 'text' | 'image' | 'multimodal';
  model: string;
}

interface CatalogEntry {
  id: string;
  kind: 'service' | 'professional' | 'rental';
  text: string;
}

// Persistent unit-normalized embedding cache across requests
const vectorCache = new Map<string, number[]>();
let baseCatalogWarmed = false;
let warmupPromise: Promise<void> | null = null;

function normalizeVector(raw: number[]): number[] {
  let sumSq = 0;
  for (let i = 0; i < raw.length; i++) {
    sumSq += raw[i] * raw[i];
  }
  const norm = Math.sqrt(sumSq);
  if (!norm || !Number.isFinite(norm)) return raw;
  const out = new Array<number>(raw.length);
  for (let i = 0; i < raw.length; i++) {
    out[i] = raw[i] / norm;
  }
  return out;
}

export function cosineSimilarityNormalized(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
  }
  return dot;
}

function toDisplayPercent(score: number): number {
  // gemini-embedding-2 cosine similarities for relevant matches typically span ~0.35 - 0.85
  // Map smoothly to an intuitive 0-99% match badge while preserving exact ranking order.
  const clamped = Math.max(0, Math.min(1, score));
  const scaled = Math.round(Math.min(99, Math.max(15, (clamped - 0.15) * 125)));
  return scaled;
}

function serviceToText(s: (typeof SERVICES)[number]): string {
  return [
    `Service: ${s.name} (${s.shortName})`,
    `Category: ${s.group}`,
    s.shortDescription,
    s.fullDescription,
    `Options: ${s.options.join(', ')}`,
    `Rate: INR ${s.startingPrice ?? 'Custom quote'} ${s.pricingUnitLabel}`,
  ].join('. ');
}

function proToText(p: (typeof PROFESSIONALS)[number]): string {
  return [
    `Specialist: ${p.name}`,
    `Service: ${p.serviceName} (${p.serviceSlug})`,
    `Area: ${p.cityZone}, ${p.serviceAreas.join(', ')}`,
    `Skills: ${p.skills.join(', ')}`,
    p.about,
    `Experience: ${p.experienceYears} years, Rating: ${p.rating}`,
  ].join('. ');
}

function rentalToText(r: SmartRentalSummary): string {
  return [
    r.listingType === 'sale' ? 'Heavy Machine For Sale' : 'Equipment Rental',
    `Title: ${r.title}`,
    `Category: ${r.category}`,
    `Condition: ${r.condition}`,
    r.specsLabel ? `Specs: ${r.specsLabel}` : '',
    `Location: ${r.societyName}`,
    r.listingType === 'sale'
      ? `Sale Price: INR ${r.salePrice ?? r.pricePerDay}`
      : `Rent: INR ${r.pricePerDay} per day`,
  ]
    .filter(Boolean)
    .join('. ');
}

function cacheKey(kind: CatalogEntry['kind'], id: string): string {
  return `${kind}:${id}`;
}

async function embedBatchTexts(
  ai: GoogleGenAI,
  entries: CatalogEntry[],
  batchSize = 24
): Promise<void> {
  const missing = entries.filter((e) => !vectorCache.has(cacheKey(e.kind, e.id)));
  if (missing.length === 0) return;

  for (let i = 0; i < missing.length; i += batchSize) {
    const slice = missing.slice(i, i + batchSize);
    const result = await ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: slice.map((e) => e.text),
    });

    const embeddings = result.embeddings ?? [];
    for (let j = 0; j < slice.length; j++) {
      const vec = embeddings[j]?.values;
      if (Array.isArray(vec) && vec.length > 0) {
        vectorCache.set(cacheKey(slice[j].kind, slice[j].id), normalizeVector(vec));
      }
    }
  }
}

async function ensureCatalogEmbeddings(
  ai: GoogleGenAI,
  rentalCatalog: SmartRentalSummary[]
): Promise<void> {
  if (!baseCatalogWarmed) {
    if (!warmupPromise) {
      const baseEntries: CatalogEntry[] = [
        ...SERVICES.map((s) => ({
          id: s.slug,
          kind: 'service' as const,
          text: serviceToText(s),
        })),
        ...PROFESSIONALS.map((p) => ({
          id: p.id,
          kind: 'professional' as const,
          text: proToText(p),
        })),
      ];
      warmupPromise = embedBatchTexts(ai, baseEntries)
        .then(() => {
          baseCatalogWarmed = true;
        })
        .finally(() => {
          warmupPromise = null;
        });
    }
    await warmupPromise;
  }

  const rentalEntries: CatalogEntry[] = rentalCatalog.map((r) => ({
    id: r.id,
    kind: 'rental',
    text: rentalToText(r),
  }));
  await embedBatchTexts(ai, rentalEntries);
}

export async function computeQueryEmbedding(
  ai: GoogleGenAI,
  queryText?: string,
  imageBase64?: string,
  imageMimeType?: string
): Promise<{ vector: number[]; inputMode: 'text' | 'image' | 'multimodal' }> {
  const cleanText = typeof queryText === 'string' ? queryText.trim().slice(0, 700) : '';
  const hasImage = Boolean(
    imageBase64 &&
      typeof imageBase64 === 'string' &&
      imageBase64.length > 32 &&
      imageMimeType &&
      /^image\/(jpeg|jpg|png|webp)$/i.test(imageMimeType)
  );

  if (!cleanText && !hasImage) {
    throw new Error('Provide a search query or attach a photo to match.');
  }

  const contents: Array<string | { inlineData: { data: string; mimeType: string } }> = [];
  if (cleanText) {
    contents.push(cleanText);
  }
  if (hasImage && imageBase64 && imageMimeType) {
    const cleanMime = imageMimeType.toLowerCase() === 'image/jpg' ? 'image/jpeg' : imageMimeType.toLowerCase();
    contents.push({
      inlineData: {
        data: imageBase64,
        mimeType: cleanMime,
      },
    });
  }

  const inputMode: 'text' | 'image' | 'multimodal' =
    cleanText && hasImage ? 'multimodal' : hasImage ? 'image' : 'text';

  const result = await ai.models.embedContent({
    model: EMBEDDING_MODEL,
    contents,
  });

  const embeddings = (result.embeddings ?? [])
    .map((e) => e.values)
    .filter((v): v is number[] => Array.isArray(v) && v.length > 0)
    .map((v) => normalizeVector(v));

  if (embeddings.length === 0) {
    throw new Error('Embedding model returned no vectors.');
  }

  if (embeddings.length === 1) {
    return { vector: embeddings[0], inputMode };
  }

  // Average normalized text + image vectors into one combined unit vector
  const dim = embeddings[0].length;
  const combined = new Array<number>(dim).fill(0);
  for (const vec of embeddings) {
    for (let i = 0; i < Math.min(dim, vec.length); i++) {
      combined[i] += vec[i];
    }
  }
  return { vector: normalizeVector(combined), inputMode };
}

export async function runSmartMatch(
  ai: GoogleGenAI,
  options: {
    queryText?: string;
    imageBase64?: string;
    imageMimeType?: string;
    rentalCatalog: SmartRentalSummary[];
    serviceLimit?: number;
    professionalLimit?: number;
    rentalLimit?: number;
    cityZoneFilter?: string;
  }
): Promise<SmartMatchResult> {
  const {
    queryText,
    imageBase64,
    imageMimeType,
    rentalCatalog,
    serviceLimit = 5,
    professionalLimit = 6,
    rentalLimit = 4,
    cityZoneFilter,
  } = options;

  const [, queryEmbed] = await Promise.all([
    ensureCatalogEmbeddings(ai, rentalCatalog),
    computeQueryEmbedding(ai, queryText, imageBase64, imageMimeType),
  ]);

  const queryVec = queryEmbed.vector;

  const rankKind = (
    ids: string[],
    kind: CatalogEntry['kind'],
    limit: number
  ): SmartMatchItem[] => {
    const scored: SmartMatchItem[] = [];
    for (const id of ids) {
      const vec = vectorCache.get(cacheKey(kind, id));
      if (!vec) continue;
      const score = cosineSimilarityNormalized(queryVec, vec);
      scored.push({
        id,
        kind,
        score,
        matchPercent: toDisplayPercent(score),
      });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit);
  };

  const services = rankKind(
    SERVICES.map((s) => s.slug),
    'service',
    serviceLimit
  );

  const proPool =
    cityZoneFilter && cityZoneFilter !== 'all'
      ? PROFESSIONALS.filter((p) => p.cityZone === cityZoneFilter)
      : PROFESSIONALS;

  const professionals = rankKind(
    proPool.map((p) => p.id),
    'professional',
    professionalLimit
  );

  const rentals = rankKind(
    rentalCatalog.map((r) => r.id),
    'rental',
    rentalLimit
  );

  return {
    services,
    professionals,
    rentals,
    inputMode: queryEmbed.inputMode,
    model: EMBEDDING_MODEL,
  };
}
