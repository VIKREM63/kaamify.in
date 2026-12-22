import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, Upload, X } from 'lucide-react';
import {
  CompressedImagePayload,
  compressImageToJpeg,
} from '../utils/smartMatchClient';

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (image: CompressedImagePayload) => void;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  isOpen,
  onClose,
  onCapture,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState('');
  const [starting, setStarting] = useState(false);
  const [capturing, setCapturing] = useState(false);

  const stopTracks = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopTracks();
      return;
    }

    let cancelled = false;
    async function startCamera() {
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setCameraError('Live camera preview is unavailable on this browser. Upload a photo instead.');
        return;
      }

      stopTracks();
      setStarting(true);
      setCameraError('');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facingMode } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (/Permission|NotAllowed|denied/i.test(msg)) {
          setCameraError('Camera access was blocked. Allow camera permission or upload a photo below.');
        } else {
          setCameraError('Could not start the camera. You can take or upload a photo using the picker below.');
        }
      } finally {
        if (!cancelled) setStarting(false);
      }
    }

    void startCamera();

    return () => {
      cancelled = true;
      stopTracks();
    };
  }, [isOpen, facingMode, stopTracks]);

  if (!isOpen) return null;

  const handleCapture = async () => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return;
    setCapturing(true);
    try {
      const payload = await compressImageToJpeg(video, 1024, 0.84);
      stopTracks();
      onCapture(payload);
      onClose();
    } catch (err) {
      setCameraError(err instanceof Error ? err.message : 'Failed to capture photo.');
    } finally {
      setCapturing(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCapturing(true);
    try {
      const payload = await compressImageToJpeg(file, 1024, 0.84);
      stopTracks();
      onCapture(payload);
      onClose();
    } catch (err) {
      setCameraError(err instanceof Error ? err.message : 'Could not read image.');
    } finally {
      setCapturing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Take a photo of your problem"
      className="fixed inset-0 z-[70] bg-[#091526]/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-2xl overflow-hidden bg-white dark:bg-[#0F1D32] border border-[#0E2440]/15 dark:border-slate-700 shadow-2xl">
        <div className="px-4 py-3 bg-[#0E2440] text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-[#F2985A]" aria-hidden="true" />
            <span className="text-sm font-bold">Snap Problem Photo</span>
          </div>
          <button
            type="button"
            onClick={() => {
              stopTracks();
              onClose();
            }}
            aria-label="Close camera"
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="relative bg-black aspect-[4/3] flex items-center justify-center overflow-hidden">
          {cameraError ? (
            <div className="p-6 text-center space-y-3 text-slate-100">
              <Camera className="w-8 h-8 mx-auto text-[#F2985A] opacity-80" aria-hidden="true" />
              <p className="text-xs sm:text-sm leading-relaxed">{cameraError}</p>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className="w-full h-full object-cover"
              />
              {starting && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-white text-xs font-medium">
                  Starting camera...
                </div>
              )}
            </>
          )}
        </div>

        <div className="p-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))}
            disabled={Boolean(cameraError)}
            title="Switch camera"
            className="btn-3d-surface px-3 py-2 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-100 inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Flip</span>
          </button>

          {!cameraError ? (
            <button
              type="button"
              disabled={starting || capturing}
              onClick={() => void handleCapture()}
              className="btn-3d-amber flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>{capturing ? 'Capturing...' : 'Capture Photo'}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={capturing}
              onClick={() => fileInputRef.current?.click()}
              className="btn-3d-primary flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>Choose / Take Photo</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Upload from gallery"
            aria-label="Upload photo from device"
            className="btn-3d-surface px-3 py-2 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Upload</span>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => void handleFileChange(e)}
          className="hidden"
        />
      </div>
    </div>
  );
};
