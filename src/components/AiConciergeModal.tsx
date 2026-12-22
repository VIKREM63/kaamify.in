import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ImagePlus,
  MapPin,
  Mic,
  MicOff,
  Package,
  RotateCcw,
  Send,
  Sparkles,
  Star,
  UserCheck,
  X,
} from 'lucide-react';
import { PROFESSIONALS } from '../data/professionals';
import { INITIAL_RENTAL_ITEMS } from '../data/rentals';
import { SERVICES } from '../data/services';
import {
  AiChatEntry,
  AiChatMessage,
  AiConciergeRecommendation,
  PageRoute,
  RentalItem,
  SearchHistoryEntry,
} from '../types/marketplace';
import { formatINR } from '../utils/marketplaceLogic';
import {
  CompressedImagePayload,
  compressImageToJpeg,
} from '../utils/smartMatchClient';
import { CameraCaptureModal } from './CameraCaptureModal';
import { SPRING_MODAL } from './MotionPrimitives';
import { SafeImage } from './SafeImage';

interface AiConciergeModalProps {
  isOpen: boolean;
  initialQuery?: string;
  autoRun?: boolean;
  elevatedMobile?: boolean;
  rentalItems?: RentalItem[];
  isSignedIn?: boolean;
  cloudChatEntries?: AiChatEntry[];
  onSaveAiChatEntry?: (entry: Omit<AiChatEntry, 'userId' | 'createdAt'>) => void;
  onClearAiChats?: () => void;
  onClose: () => void;
  onNavigate: (route: PageRoute) => void;
  onSaveSearchHistory?: (entry: Omit<SearchHistoryEntry, 'userId' | 'createdAt'>) => void;
}

const CHAT_STORAGE_KEY = 'kaamify_ai_chat_v2';

const STARTER_PROMPTS = [
  'Private chef for a Jain dinner party of 8',
  'Electrician & AC repair in Gurugram 122002',
  'Need a wedding planner & photographer in South Delhi',
  'Deep home cleaning and pest control in Noida',
];

function loadSavedChat(): AiChatMessage[] {
  try {
    const raw = sessionStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AiChatMessage[];
    return Array.isArray(parsed) ? parsed.slice(-20) : [];
  } catch {
    return [];
  }
}

function saveChat(messages: AiChatMessage[]): void {
  try {
    sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-20)));
  } catch {
    // ignore storage errors
  }
}

interface SpeechRecognitionAlternative {
  transcript: string;
}
interface SpeechRecognitionResultItem {
  0: SpeechRecognitionAlternative;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultItem>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const AiConciergeModal: React.FC<AiConciergeModalProps> = ({
  isOpen,
  initialQuery = '',
  autoRun = false,
  elevatedMobile = false,
  rentalItems = INITIAL_RENTAL_ITEMS,
  isSignedIn = false,
  cloudChatEntries = [],
  onSaveAiChatEntry,
  onClearAiChats,
  onClose,
  onNavigate,
  onSaveSearchHistory,
}) => {
  const [messages, setMessages] = useState<AiChatMessage[]>(() =>
    isSignedIn
      ? cloudChatEntries.map((entry) => ({
          id: entry.id,
          role: entry.role,
          text: entry.text,
          pinCode: entry.pinCode,
          timestamp: entry.createdAt,
        }))
      : loadSavedChat()
  );
  const [input, setInput] = useState(autoRun ? '' : initialQuery);
  const [pinCode, setPinCode] = useState('');
  const [showPinInput, setShowPinInput] = useState(false);
  const [attachedImage, setAttachedImage] = useState<CompressedImagePayload | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [minimized, setMinimized] = useState(false);
  const [listening, setListening] = useState(false);

  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const autoRanRef = useRef(false);

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
        (window as unknown as Record<string, unknown>).webkitSpeechRecognition
    );

  useEffect(() => {
    if (isSignedIn) {
      // Only hydrate from cloud when local thread is empty so rich in-flight cards stay intact
      if (cloudChatEntries.length > 0) {
        setMessages((prev) => {
          const existingIds = new Set(prev.map((m) => m.id));
          if (prev.length === 0) {
            return cloudChatEntries.map((entry) => ({
              id: entry.id,
              role: entry.role,
              text: entry.text,
              pinCode: entry.pinCode,
              timestamp: entry.createdAt,
            }));
          }
          const additions = cloudChatEntries
            .filter((entry) => !existingIds.has(entry.id))
            .map((entry) => ({
              id: entry.id,
              role: entry.role,
              text: entry.text,
              pinCode: entry.pinCode,
              timestamp: entry.createdAt,
            }));
          return additions.length > 0 ? [...prev, ...additions] : prev;
        });
      }
      return;
    }
    saveChat(messages);
  }, [isSignedIn, cloudChatEntries, messages]);

  useEffect(() => {
    if (!minimized) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, loading, minimized]);

  useEffect(() => {
    if (isOpen && autoRun && initialQuery.trim().length >= 3 && !autoRanRef.current) {
      autoRanRef.current = true;
      void sendPrompt(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, autoRun, initialQuery]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  if (!isOpen) return null;

  const sendPrompt = async (
    rawPrompt: string,
    overrideImage?: CompressedImagePayload | null
  ) => {
    const clean = rawPrompt.trim();
    const imageToSend = overrideImage !== undefined ? overrideImage : attachedImage;
    if ((clean.length < 2 && !imageToSend) || loading) {
      if (clean.length < 2 && !imageToSend) {
        setError('Type a short message or snap a problem photo to ask Kaamify AI.');
      }
      return;
    }

    setMinimized(false);
    setError('');

    const userMsg: AiChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean || 'Find the best professional for this problem photo',
      pinCode: pinCode.trim() || undefined,
      imagePreviewUrl: imageToSend?.dataUrl,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (isSignedIn && onSaveAiChatEntry) {
      onSaveAiChatEntry({
        id: userMsg.id,
        role: 'user',
        text: userMsg.text,
        pinCode: userMsg.pinCode,
      });
    }
    setInput('');
    setAttachedImage(null);
    setLoading(true);

    try {
      const historyPayload = messages.slice(-6).map((m) => ({
        role: m.role,
        text: m.recommendation
          ? `${m.text} [Matched: ${[
              m.recommendation.recommendedServiceSlug,
              ...(m.recommendation.recommendedRentalIds ?? []),
            ]
              .filter(Boolean)
              .join(', ')}]`
          : m.text,
      }));

      const activeRentalSummary = rentalItems
        .filter((r) => r.listingStatus === 'Active')
        .slice(0, 40)
        .map((r) => ({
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

      const res = await fetch('/api/ai/concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: clean,
          pinCode: pinCode.trim() || undefined,
          history: historyPayload,
          activeRentalItems: activeRentalSummary,
          imageBase64: imageToSend?.base64,
          imageMimeType: imageToSend?.mimeType,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not reach Kaamify AI right now.');
        return;
      }

      const rec = data as AiConciergeRecommendation;
      const aiMsg: AiChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: rec.assistantSummary,
        recommendation: rec,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);

      if (isSignedIn && onSaveAiChatEntry) {
        onSaveAiChatEntry({
          id: aiMsg.id,
          role: 'assistant',
          text: rec.assistantSummary,
          summary: rec.detectedIssue || rec.estimatedBudgetRange || undefined,
          recommendedServiceSlug: rec.recommendedServiceSlug,
          recommendedProfessionalId:
            rec.recommendedProfessionalIds?.[0] ?? rec.recommendedProfessionalId,
        });
      }

      if (onSaveSearchHistory) {
        const mode = imageToSend && clean ? 'multimodal' : imageToSend ? 'image' : 'text';
        onSaveSearchHistory({
          id: `sh-${Date.now()}`,
          queryText: clean || rec.detectedIssue || 'Problem photo match',
          inputMode: mode,
          topServiceSlug: rec.recommendedServiceSlug,
          topProfessionalId: rec.recommendedProfessionalIds?.[0] ?? rec.recommendedProfessionalId,
          topRentalId: rec.recommendedRentalIds?.[0],
          matchCount:
            (rec.recommendedProfessionalIds?.length ?? 0) +
            (rec.recommendedRentalIds?.length ?? 0),
        });
      }
    } catch {
      setError('Network error while connecting to Kaamify AI.');
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoPicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setError('');
      const compressed = await compressImageToJpeg(file, 1024, 0.84);
      setAttachedImage(compressed);
      // Immediately find best professionals when uploading a problem photo with no draft text
      if (!input.trim()) {
        void sendPrompt('', compressed);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read image.');
    }
  };

  const handleCameraCaptured = (payload: CompressedImagePayload) => {
    setAttachedImage(payload);
    // Automatically run visual diagnosis & specialist matching right after snapping!
    void sendPrompt(input, payload);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendPrompt(input);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setError('');
    if (isSignedIn && onClearAiChats) {
      onClearAiChats();
      return;
    }
    try {
      sessionStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const toggleVoiceInput = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const RecCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!RecCtor) return;

    const rec = new RecCtor();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const handlePrefillBooking = (
    rec: AiConciergeRecommendation,
    proId?: string
  ) => {
    if (!rec.recommendedServiceSlug) return;
    onClose();
    onNavigate({
      name: 'book',
      serviceSlug: rec.recommendedServiceSlug,
      serviceOption: rec.recommendedServiceOption,
      professionalId:
        proId ||
        rec.recommendedProfessionalIds?.[0] ||
        rec.recommendedProfessionalId,
      initialRequirements: rec.suggestedRequirements,
      initialPinCode: rec.extractedPinCode || pinCode.trim() || undefined,
      initialArea: rec.extractedArea,
      initialCity: rec.extractedCity,
    });
  };

  const latestAssistantId = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant')?.id;

  return (
    <motion.aside
      role="dialog"
      aria-modal="false"
      aria-labelledby="ai-concierge-title"
      initial={{ opacity: 0, scale: 0.84, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.86, y: 16 }}
      transition={SPRING_MODAL}
      style={{ transformOrigin: 'bottom right' }}
      className={`fixed right-3 sm:right-5 z-50 ${
        elevatedMobile ? 'bottom-20 lg:bottom-5' : 'bottom-20 lg:bottom-5'
      } ${
        minimized
          ? 'w-[calc(100vw-24px)] sm:w-[330px]'
          : 'w-[calc(100vw-24px)] sm:w-[445px]'
      }`}
    >
      <div className="card-3d no-css-lift rounded-2xl overflow-hidden border border-[#0E2440]/20 dark:border-slate-700/80 shadow-[0_22px_50px_-12px_rgba(16,47,82,0.45)] dark:shadow-[0_24px_56px_-12px_rgba(0,0,0,0.85)] flex flex-col">
        {/* Docked Header */}
        <div className="bg-kaamify-cta border-b border-white/15 px-4 py-3 text-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#E06D22] flex items-center justify-center shrink-0 shadow-xs">
              <Sparkles className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2
                  id="ai-concierge-title"
                  className="text-sm font-bold text-white truncate"
                >
                  Kaamify AI
                </h2>
              </div>
              <p className="text-[11px] text-white/75 truncate">
                {minimized
                  ? `${messages.length} message${messages.length === 1 ? '' : 's'} · Tap to expand`
                  : 'Services & Local Specialists · EN / Hinglish'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {messages.length > 0 && !minimized && (
              <button
                type="button"
                onClick={handleClearChat}
                title="Start new conversation"
                aria-label="New conversation"
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setMinimized((m) => !m)}
              aria-label={minimized ? 'Expand Kaamify AI' : 'Minimize Kaamify AI'}
              aria-expanded={!minimized}
              className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
            >
              {minimized ? (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Kaamify AI"
              className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Expandable Chat Body */}
        {!minimized && (
          <div className="flex flex-col h-[min(68vh,510px)] bg-[#F6FAFD] dark:bg-[#0B1728]">
            {/* Scrollable Message Thread */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
              {messages.length === 0 ? (
                <div className="space-y-3.5">
                  <div className="rounded-2xl rounded-tl-sm bg-white dark:bg-[#13233B] border border-[#0E2440]/10 dark:border-slate-700/80 p-3.5 shadow-xs space-y-2">
                    <p className="text-xs sm:text-[13px] text-[#0E2440] dark:text-white font-semibold">
                      Hi! Tell me what you need in English or Hinglish.
                    </p>
                    <p className="text-xs text-[#202B38]/75 dark:text-slate-300 leading-relaxed">
                      I can match you with <strong>{SERVICES.length} services &amp; {PROFESSIONALS.length} Delhi NCR specialists</strong>, compare top 2 pros with transparent rates, or suggest the best expert from a problem photo.
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#202B38]/55 dark:text-slate-400 mb-1.5 px-0.5">
                      Try asking
                    </p>
                    <div className="grid grid-cols-1 gap-1.5">
                      {STARTER_PROMPTS.map((ex) => (
                        <button
                          key={ex}
                          type="button"
                          onClick={() => void sendPrompt(ex)}
                          className="btn-3d-chip text-left text-xs px-3 py-2 rounded-xl text-[#0E2440] dark:text-slate-100 flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="truncate">{ex}</span>
                          <ArrowRight className="w-3 h-3 text-[#0E76BD] dark:text-[#5BA8DF] shrink-0" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  if (msg.role === 'user') {
                    return (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0E2440] dark:bg-[#0E76BD] text-white px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-xs space-y-2">
                          {msg.imagePreviewUrl && (
                            <img
                              src={msg.imagePreviewUrl}
                              alt="Uploaded problem snapshot"
                              className="w-full max-w-[200px] h-28 object-cover rounded-lg border border-white/20"
                            />
                          )}
                          <p>{msg.text}</p>
                          {msg.pinCode && (
                            <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-white/80 font-mono">
                              <MapPin className="w-2.5 h-2.5" aria-hidden="true" />
                              PIN {msg.pinCode}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  }

                  const rec = msg.recommendation;
                  const matchedService = rec?.recommendedServiceSlug
                    ? SERVICES.find((s) => s.slug === rec.recommendedServiceSlug)
                    : undefined;
                  const proIds =
                    rec?.recommendedProfessionalIds &&
                    rec.recommendedProfessionalIds.length > 0
                      ? rec.recommendedProfessionalIds
                      : rec?.recommendedProfessionalId
                      ? [rec.recommendedProfessionalId]
                      : [];
                  const matchedPros = proIds
                    .map((id) => PROFESSIONALS.find((p) => p.id === id))
                    .filter((p): p is NonNullable<typeof p> => Boolean(p));
                  const matchedRentals = (rec?.recommendedRentalIds ?? [])
                    .map((id) => rentalItems.find((r) => r.id === id))
                    .filter((r): r is RentalItem => Boolean(r));
                  const isLatest = msg.id === latestAssistantId;

                  return (
                    <div key={msg.id} className="flex justify-start">
                      <div className="w-full max-w-[96%] rounded-2xl rounded-tl-sm bg-white dark:bg-[#13233B] border border-[#0E2440]/12 dark:border-slate-700/80 p-3.5 shadow-xs space-y-3">
                        {/* Conversational Answer */}
                        <p className="text-xs sm:text-[13px] text-[#202B38] dark:text-slate-100 leading-relaxed">
                          {msg.text}
                        </p>

                        {/* Meta pills */}
                        {rec && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {rec.detectedIssue && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-50 dark:bg-orange-500/20 border border-[#E06D22]/30 text-[10px] font-bold text-[#C85A17] dark:text-orange-200">
                                <Camera className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                                Detected: {rec.detectedIssue}
                              </span>
                            )}
                            {rec.estimatedBudgetRange && (
                              <span className="px-2 py-0.5 rounded-md bg-[#F6FAFD] dark:bg-[#0B1728] border border-[#0E76BD]/25 dark:border-slate-700 text-[10px] font-bold text-[#0E76BD] dark:text-[#5BA8DF]">
                                {rec.estimatedBudgetRange}
                              </span>
                            )}
                            {(rec.extractedArea || rec.extractedCity || rec.extractedPinCode) && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F6FAFD] dark:bg-[#0B1728] border border-[#0E2440]/10 dark:border-slate-700 text-[10px] font-medium text-[#0E2440] dark:text-slate-300">
                                <MapPin className="w-2.5 h-2.5 text-[#0D8A7E]" aria-hidden="true" />
                                {[rec.extractedArea, rec.extractedCity, rec.extractedPinCode]
                                  .filter(Boolean)
                                  .join(', ')}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Service + Top 2 Professionals Cards */}
                        {rec && matchedService && matchedPros.length > 0 && (
                          <div className="rounded-xl bg-[#F6FAFD] dark:bg-[#0B1728] border border-[#0E2440]/10 dark:border-slate-700/80 p-2.5 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#0E76BD] dark:text-[#5BA8DF] truncate">
                                <UserCheck className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span className="truncate">
                                  {matchedService.name}
                                  {rec.recommendedServiceOption
                                    ? ` · ${rec.recommendedServiceOption}`
                                    : ''}
                                </span>
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onNavigate({
                                    name: 'service-detail',
                                    slug: matchedService.slug,
                                  });
                                }}
                                className="text-[10px] font-semibold text-[#0E76BD] dark:text-[#5BA8DF] hover:underline shrink-0 cursor-pointer"
                              >
                                Full rates →
                              </button>
                            </div>

                            <div className="space-y-1.5">
                              {matchedPros.map((pro, idx) => (
                                <div
                                  key={pro.id}
                                  className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white dark:bg-[#13233B] border border-[#0E2440]/8 dark:border-slate-700/70"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <SafeImage
                                      src={pro.photo}
                                      alt={pro.photoAlt || pro.name}
                                      fallbackLabel={pro.initials}
                                      className="w-8 h-8 rounded-lg object-cover shrink-0"
                                    />
                                    <div className="min-w-0">
                                      <p className="text-xs font-bold text-[#0E2440] dark:text-white truncate flex items-center gap-1.5">
                                        <span className="truncate">
                                          {idx === 0 ? '★ ' : ''}
                                          {pro.name}
                                        </span>
                                        {rec.matchScores?.[pro.id] !== undefined && (
                                          <span className="text-[10px] font-bold text-[#0D8A7E] dark:text-[#4CC3B7] tabular-nums shrink-0">
                                            {rec.matchScores[pro.id]}%
                                          </span>
                                        )}
                                      </p>
                                      <p className="text-[10px] text-[#202B38]/70 dark:text-slate-300 truncate">
                                        {pro.cityZone} · <Star className="w-2.5 h-2.5 inline text-[#E06D22] -mt-0.5" aria-hidden="true" /> {pro.rating.toFixed(1)} · {formatINR(pro.startingPrice)}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onClose();
                                        onNavigate({
                                          name: 'professional-profile',
                                          id: pro.id,
                                        });
                                      }}
                                      className="btn-3d-surface px-2 py-1 rounded-md text-[10px] font-semibold text-[#0E2440] dark:text-slate-100 cursor-pointer"
                                    >
                                      Profile
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handlePrefillBooking(rec, pro.id)}
                                      className="btn-3d-amber px-2.5 py-1 rounded-md text-[10px] font-semibold text-white cursor-pointer"
                                    >
                                      Book
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Checklist */}
                        {rec && rec.checklistTips.length > 0 && (
                          <div className="pt-0.5">
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0E2440] dark:text-slate-200 mb-1">
                              <CheckCircle2 className="w-3 h-3 text-[#0D8A7E]" aria-hidden="true" />
                              Quick tips
                            </span>
                            <ul className="space-y-0.5 text-[11px] text-[#202B38]/75 dark:text-slate-300">
                              {rec.checklistTips.slice(0, 3).map((tip) => (
                                <li key={tip} className="flex items-start gap-1.5">
                                  <span className="text-[#0D8A7E] dark:text-[#5BA8DF] font-bold">•</span>
                                  <span>{tip}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Dynamic Follow-up Chips on latest turn */}
                        {isLatest &&
                          !loading &&
                          rec &&
                          rec.followUpSuggestions.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#0E2440]/8 dark:border-slate-700/70">
                              {rec.followUpSuggestions.slice(0, 3).map((chip) => (
                                <button
                                  key={chip}
                                  type="button"
                                  onClick={() => void sendPrompt(chip)}
                                  className="btn-3d-chip px-2.5 py-1 rounded-lg text-[10px] font-semibold text-[#0E76BD] dark:text-[#5BA8DF] cursor-pointer"
                                >
                                  {chip}
                                </button>
                              ))}
                            </div>
                          )}
                      </div>
                    </div>
                  );
                })
              )}

              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-tl-sm bg-white dark:bg-[#13233B] border border-[#0E2440]/10 dark:border-slate-700 px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#202B38]/75 dark:text-slate-300 shadow-xs">
                    <span className="inline-flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0E76BD] animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0D8A7E] animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E06D22] animate-bounce" />
                    </span>
                    <span>Checking NCR services &amp; specialists...</span>
                  </div>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/60 text-xs text-red-800 dark:text-red-200"
                >
                  {error}
                </div>
              )}

              <div ref={threadEndRef} />
            </div>

            {/* Bottom Composer Bar */}
            <form
              onSubmit={handleSubmit}
              className="p-3 bg-white dark:bg-[#0F1D32] border-t border-[#0E2440]/10 dark:border-slate-700/80 space-y-2 shrink-0"
            >
              {showPinInput && (
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="ai-concierge-pin"
                    className="text-[11px] font-semibold text-[#0E2440] dark:text-slate-300 shrink-0"
                  >
                    NCR PIN:
                  </label>
                  <input
                    id="ai-concierge-pin"
                    type="text"
                    maxLength={6}
                    inputMode="numeric"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    placeholder="e.g. 122002"
                    className="w-28 px-2.5 py-1 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs font-mono text-[#202B38] dark:text-slate-100 focus:outline-none focus:border-[#0E76BD]"
                  />
                  <span className="text-[10px] text-[#202B38]/60 dark:text-slate-400 truncate">
                    Matches nearby specialists
                  </span>
                </div>
              )}

              {attachedImage && (
                <div className="flex items-center justify-between gap-2 p-1.5 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E76BD]/25">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={attachedImage.dataUrl}
                      alt="Attached problem photo preview"
                      className="w-10 h-10 rounded-lg object-cover shrink-0"
                    />
                    <span className="text-[11px] font-medium text-[#0E2440] dark:text-slate-200 truncate">
                      Problem photo ready to match
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachedImage(null)}
                    aria-label="Remove attached photo"
                    className="p-1 rounded-lg text-[#202B38]/60 hover:text-[#0E2440] dark:text-slate-400 dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              <div className="flex items-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setCameraOpen(true)}
                  disabled={loading}
                  title="Take a photo of your problem to match the best professional"
                  aria-label="Open camera to snap a problem photo"
                  className="p-2 rounded-xl border border-[#E06D22]/40 bg-orange-50 dark:bg-orange-500/15 text-[#C85A17] dark:text-[#F2985A] hover:bg-orange-100 dark:hover:bg-orange-500/25 shrink-0 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Camera className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => uploadInputRef.current?.click()}
                  disabled={loading}
                  title="Upload a photo of your problem"
                  aria-label="Upload problem photo"
                  className="p-2 rounded-xl border border-[#0E2440]/15 dark:border-slate-700 text-[#202B38]/70 dark:text-slate-300 hover:bg-[#F6FAFD] dark:hover:bg-[#13233B] shrink-0 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <ImagePlus className="w-4 h-4" aria-hidden="true" />
                </button>

                <input
                  ref={uploadInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handlePhotoPicked(e)}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => setShowPinInput((s) => !s)}
                  title="Add Delhi NCR PIN code"
                  aria-label="Toggle NCR PIN code input"
                  aria-pressed={showPinInput}
                  className={`p-2 rounded-xl border text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                    showPinInput || pinCode
                      ? 'bg-[#0E76BD]/10 border-[#0E76BD]/40 text-[#0E76BD] dark:text-[#5BA8DF]'
                      : 'border-[#0E2440]/15 dark:border-slate-700 text-[#202B38]/70 dark:text-slate-300 hover:bg-[#F6FAFD] dark:hover:bg-[#13233B]'
                  }`}
                >
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                </button>

                {speechSupported && (
                  <button
                    type="button"
                    onClick={toggleVoiceInput}
                    title={listening ? 'Stop voice input' : 'Speak your request'}
                    aria-label={listening ? 'Stop voice input' : 'Start voice input'}
                    className={`p-2 rounded-xl border shrink-0 transition-colors cursor-pointer ${
                      listening
                        ? 'bg-red-500 border-red-500 text-white animate-pulse'
                        : 'border-[#0E2440]/15 dark:border-slate-700 text-[#202B38]/70 dark:text-slate-300 hover:bg-[#F6FAFD] dark:hover:bg-[#13233B]'
                    }`}
                  >
                    {listening ? (
                      <MicOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Mic className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                )}

                <textarea
                  id="ai-concierge-input"
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask or tap camera..."
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#0E2440]/20 dark:border-slate-700 bg-[#F6FAFD] dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100 placeholder:text-[#202B38]/45 dark:placeholder:text-slate-400 resize-none focus:outline-none focus:border-[#0E76BD] dark:focus:border-[#5BA8DF]"
                />

                <button
                  type="submit"
                  disabled={loading}
                  aria-label="Send message to Kaamify AI"
                  className="btn-3d-teal p-2.5 rounded-xl disabled:opacity-60 text-white shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      <CameraCaptureModal
        isOpen={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={handleCameraCaptured}
      />
    </motion.aside>
  );
};
