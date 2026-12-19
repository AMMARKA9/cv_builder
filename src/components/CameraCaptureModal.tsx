import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Camera, ImagePlus, X } from 'lucide-react';
import { processImageElementToSquareDataUrl } from '../utils/photoProcessor';

interface CameraCaptureModalProps {
  open: boolean;
  onCapture: (dataUrl: string) => void;
  onFallbackUpload: () => void;
  onClose: () => void;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  open,
  onCapture,
  onFallbackUpload,
  onClose,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraState, setCameraState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (!open) {
      stopStream();
      return;
    }

    let cancelled = false;
    setCameraState('loading');
    setErrorMessage('');

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setCameraState('error');
      setErrorMessage('الكاميرا المباشرة غير مدعومة في هذا المتصفح، يمكنك اختيار صورة من جهازك.');
      return;
    }

    navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 720 } },
        audio: false,
      })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        setCameraState('ready');
      })
      .catch(() => {
        if (cancelled) return;
        setCameraState('error');
        setErrorMessage(
          'تعذر الوصول إلى الكاميرا (تحقق من صلاحية الكاميرا أو توصيلها)، يمكنك رفع صورة من الجهاز.'
        );
      });

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  const handleSnap = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    try {
      const dataUrl = processImageElementToSquareDataUrl(
        video,
        video.videoWidth,
        video.videoHeight
      );
      stopStream();
      onCapture(dataUrl);
    } catch {
      setCameraState('error');
      setErrorMessage('حدث خطأ أثناء التقاط الصورة، حاول مرة أخرى.');
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="camera-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl border border-[#e2ded5] space-y-4">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#e5e1d8]">
          <h3 id="camera-modal-title" className="text-base font-bold text-[#04261f]">
            التقاط صورة شخصية
          </h3>
          <button
            type="button"
            onClick={() => {
              stopStream();
              onClose();
            }}
            aria-label="إغلاق نافذة الكاميرا"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-[#d6d1c6] bg-white text-[#04261f] hover:bg-[#f4f2ed]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="relative aspect-square w-full max-w-[280px] mx-auto overflow-hidden rounded-2xl border border-[#d6d1c6] bg-[#101c19] flex items-center justify-center">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`w-full h-full object-cover scale-x-[-1] ${
              cameraState === 'ready' ? 'block' : 'hidden'
            }`}
          />

          {cameraState === 'loading' && (
            <p className="text-xs font-semibold text-[#f9f7f2] px-4 text-center">
              جاري تشغيل الكاميرا...
            </p>
          )}

          {cameraState === 'error' && (
            <div className="p-4 text-center space-y-3">
              <Camera className="w-8 h-8 text-[#9c855c] mx-auto" aria-hidden="true" />
              <p className="text-xs text-[#f9f7f2] leading-relaxed">{errorMessage}</p>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          {cameraState === 'ready' ? (
            <button
              type="button"
              onClick={handleSnap}
              className="flex-1 min-h-[46px] flex items-center justify-center gap-2 rounded-xl bg-[#04261f] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#073a30] transition-colors"
            >
              <Camera className="w-4 h-4 text-[#9c855c]" aria-hidden="true" />
              <span>التقاط الصورة</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                stopStream();
                onClose();
                onFallbackUpload();
              }}
              className="flex-1 min-h-[46px] flex items-center justify-center gap-2 rounded-xl bg-[#04261f] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#073a30] transition-colors"
            >
              <ImagePlus className="w-4 h-4 text-[#9c855c]" aria-hidden="true" />
              <span>اختيار صورة من الجهاز</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              stopStream();
              onClose();
            }}
            className="min-h-[46px] rounded-xl border border-[#d6d1c6] bg-white px-4 py-2.5 text-sm font-semibold text-[#04261f] hover:bg-[#f4f2ed] transition-colors"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
