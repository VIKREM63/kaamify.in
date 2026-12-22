import React, { useRef, useState } from 'react';
import { Loader2, Play, RotateCcw } from 'lucide-react';
import { SurveyVideoEntry } from '../types/marketplace';

interface SurveyVideoPlayerProps {
  entry: SurveyVideoEntry;
  compact?: boolean;
}

export const SurveyVideoPlayer: React.FC<SurveyVideoPlayerProps> = ({
  entry,
  compact = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [mutedFallbackNotice, setMutedFallbackNotice] = useState(false);
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  const handleStartPlayback = async () => {
    const el = videoRef.current;
    if (!el) return;
    setPlaybackError(null);
    setMutedFallbackNotice(false);
    setIsBuffering(true);

    try {
      await el.play();
      setHasStarted(true);
      setIsPlaying(true);
      setIsBuffering(false);
    } catch {
      try {
        el.muted = true;
        await el.play();
        setHasStarted(true);
        setIsPlaying(true);
        setIsBuffering(false);
        setMutedFallbackNotice(true);
      } catch {
        setIsBuffering(false);
        setPlaybackError(
          'Browser blocked inline playback or video stream timed out. Tap Retry below.'
        );
      }
    }
  };

  const handleRetryLoad = () => {
    const el = videoRef.current;
    if (!el) return;
    setPlaybackError(null);
    setIsBuffering(true);
    el.load();
    void handleStartPlayback();
  };

  return (
    <div className="bg-[#050C17] flex flex-col justify-center p-2.5 sm:p-3.5 h-full">
      <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black shadow-lg">
        <video
          ref={videoRef}
          src={entry.videoUrl}
          poster={entry.posterUrl}
          controls
          playsInline
          preload={compact ? 'metadata' : 'auto'}
          aria-label={entry.title}
          onPlay={() => {
            setHasStarted(true);
            setIsPlaying(true);
            setIsBuffering(false);
            setPlaybackError(null);
          }}
          onPause={() => {
            setIsPlaying(false);
            setIsBuffering(false);
          }}
          onPlaying={() => {
            setHasStarted(true);
            setIsPlaying(true);
            setIsBuffering(false);
          }}
          onWaiting={() => setIsBuffering(true)}
          onCanPlay={() => setIsBuffering(false)}
          onError={() => {
            setIsBuffering(false);
            setPlaybackError(
              'Unable to load video stream right now. Tap Retry below.'
            );
          }}
          className="w-full h-full object-contain bg-black"
        />

        {!hasStarted && !isPlaying && !playbackError && (
          <button
            type="button"
            onClick={() => void handleStartPlayback()}
            aria-label={`Play ${entry.title}`}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-black/35 hover:bg-black/25 transition-colors cursor-pointer group"
          >
            <span
              className={`${
                compact ? 'w-12 h-12' : 'w-16 h-16 sm:w-20 sm:h-20'
              } rounded-full bg-[#0D8A7E] group-hover:bg-[#12877C] text-white flex items-center justify-center shadow-xl ring-4 ring-white/25 transition-transform group-hover:scale-105`}
            >
              {isBuffering ? (
                <Loader2
                  className={`${compact ? 'w-5 h-5' : 'w-8 h-8'} animate-spin`}
                  aria-hidden="true"
                />
              ) : (
                <Play
                  className={`${compact ? 'w-5 h-5' : 'w-8 h-8'} fill-white ml-0.5`}
                  aria-hidden="true"
                />
              )}
            </span>
            <span className="px-3 py-1 rounded-full bg-black/75 text-white text-[11px] sm:text-xs font-semibold">
              {isBuffering ? 'Loading video...' : 'Tap to Play Survey Video'}
            </span>
          </button>
        )}

        {hasStarted && isBuffering && !playbackError && (
          <div className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-md bg-black/75 text-white text-[11px] font-medium inline-flex items-center gap-1.5">
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            Buffering...
          </div>
        )}
      </div>

      {mutedFallbackNotice && (
        <div className="mt-2 px-3 py-1.5 rounded-lg bg-[#0E76BD]/20 border border-[#5BA8DF]/30 text-[11px] text-sky-200 flex items-center justify-between gap-2">
          <span>Started muted due to browser policy — tap Unmute to hear audio.</span>
          <button
            type="button"
            onClick={() => {
              if (videoRef.current) {
                videoRef.current.muted = false;
              }
              setMutedFallbackNotice(false);
            }}
            className="px-2 py-0.5 rounded bg-white/15 hover:bg-white/25 text-white font-semibold shrink-0 cursor-pointer"
          >
            Unmute
          </button>
        </div>
      )}

      {playbackError && (
        <div
          role="alert"
          className="mt-2 px-3 py-2 rounded-lg bg-red-950/70 border border-red-500/40 text-xs text-red-200 flex flex-wrap items-center justify-between gap-2"
        >
          <span>{playbackError}</span>
          <button
            type="button"
            onClick={handleRetryLoad}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/15 hover:bg-white/25 text-white font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}
    </div>
  );
};
