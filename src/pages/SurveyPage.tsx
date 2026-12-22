import React from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Film,
  MapPin,
  PlusCircle,
  User,
  Video,
} from 'lucide-react';
import { SurveyVideoPlayer } from '../components/SurveyVideoPlayer';
import { SURVEY_VIDEOS } from '../data/surveys';
import { PageRoute } from '../types/marketplace';

interface SurveyPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const SurveyPage: React.FC<SurveyPageProps> = ({ onNavigate }) => {
  return (
    <div className="bg-[#F6FAFD] dark:bg-[#091526] min-h-screen transition-colors">
      {/* Compact Header Banner */}
      <section className="bg-[#0E2440] dark:bg-[#081526] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'home' })}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/75 hover:text-white mb-4 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Home
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0D8A7E]">
                <Video className="w-3.5 h-3.5" aria-hidden="true" />
                Kaamify Field Research
              </div>
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
                Website &amp; Community Field Survey
              </h1>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                On-ground interviews and feedback sessions conducted across Delhi NCR to validate Kaamify&apos;s skilled service workflows and customer booking experience.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-xs">
                <span className="text-white/65 block">Published Episodes</span>
                <span className="font-bold text-white text-sm">
                  {SURVEY_VIDEOS.length} Field Video{SURVEY_VIDEOS.length === 1 ? '' : 's'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Video Survey Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
        {SURVEY_VIDEOS.map((entry, idx) => (
          <article
            key={entry.id}
            className="card-3d rounded-2xl bg-white dark:bg-[#0D1A2D] border border-[#0E2440]/12 dark:border-slate-700/80 overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <SurveyVideoPlayer entry={entry} />
              </div>

              {/* Interview Metadata & Findings Column */}
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold uppercase tracking-wider text-[#0E76BD] dark:text-[#5BA8DF]">
                      Episode {String(idx + 1).padStart(2, '0')} · {entry.recordedDateLabel}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-[#F1F5F9] dark:bg-slate-800/80 text-[#0D8A7E] dark:text-[#5BA8DF] font-semibold border border-[#0D8A7E]/20">
                      {entry.topicTag}
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-bold text-[#0E2440] dark:text-white leading-snug">
                    {entry.title}
                  </h2>

                  <div className="space-y-1.5 text-xs text-[#202B38]/80 dark:text-slate-300 bg-[#F6FAFD] dark:bg-[#13233B] p-3.5 rounded-xl border border-[#0E2440]/8 dark:border-slate-700/70">
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-[#0E76BD] dark:text-[#5BA8DF] shrink-0" aria-hidden="true" />
                      <span>
                        <strong className="text-[#0E2440] dark:text-white">Conducted by:</strong>{' '}
                        {entry.presenter}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#E06D22] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        <strong className="text-[#0E2440] dark:text-white">Location:</strong>{' '}
                        {entry.location}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-[#202B38]/80 dark:text-slate-300 leading-relaxed">
                    {entry.summary}
                  </p>

                  <div className="space-y-2 pt-1">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0E2440] dark:text-slate-200">
                      Key Field Takeaways
                    </h3>
                    <ul className="space-y-2">
                      {entry.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs sm:text-sm text-[#202B38]/80 dark:text-slate-300"
                        >
                          <CheckCircle2
                            className="w-4 h-4 text-[#0D8A7E] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#0E2440]/10 dark:border-slate-700/70 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'services' })}
                    className="btn-3d-primary px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                  >
                    Explore Services
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}

        {/* Extensible Future Videos Card */}
        <div className="rounded-2xl border border-dashed border-[#0E2440]/25 dark:border-slate-700 bg-white/80 dark:bg-[#0D1A2D]/70 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E76BD]/25 flex items-center justify-center shrink-0">
              <Film className="w-5 h-5 text-[#0E76BD] dark:text-[#5BA8DF]" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#0E2440] dark:text-white flex items-center gap-2">
                Upcoming Survey Episodes
              </h3>
              <p className="text-xs sm:text-sm text-[#202B38]/75 dark:text-slate-300 max-w-2xl leading-relaxed">
                This survey archive is structured to host upcoming site interviews with Delhi NCR customers, local mechanics, contractors, and equipment owners as additional field videos are added.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ name: 'contact' })}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E2440] dark:bg-[#0E76BD] text-white text-xs font-semibold hover:opacity-95 transition-opacity shrink-0 cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
            Share Field Feedback
          </button>
        </div>
      </section>
    </div>
  );
};
