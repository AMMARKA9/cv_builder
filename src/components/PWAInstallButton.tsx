import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div className="rounded-xl border border-[#9c855c]/40 bg-[#f9f7f2] px-4 py-3 text-sm font-semibold text-[#04261f]">
          التطبيق مثبت ويعمل بوضع التطبيق المستقل على جهازك.
        </div>
      );
    }
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className={
          variant === 'card'
            ? 'w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl bg-[#04261f] px-4 py-2.5 text-sm font-semibold text-[#f9f7f2] hover:bg-[#073a30] transition-colors whitespace-nowrap shrink-0'
            : 'min-h-[40px] flex items-center gap-2 rounded-lg border border-[#9c855c]/50 bg-[#f9f7f2] px-3 py-1.5 text-xs font-semibold text-[#04261f] hover:bg-[#efe9dc] transition-colors whitespace-nowrap shrink-0'
        }
      >
        {isInstallable ? (
          <Download className="w-4 h-4 text-[#9c855c]" aria-hidden="true" />
        ) : (
          <Smartphone className="w-4 h-4 text-[#9c855c]" aria-hidden="true" />
        )}
        <span>{isInstallable ? 'تثبيت على أندرويد' : 'تثبيت كتطبيق'}</span>
      </button>

      {showGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-guide-title"
          >
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[#e2ded5]">
              <div className="flex items-center justify-between mb-3">
                <h3 id="install-guide-title" className="text-lg font-bold text-[#04261f]">
                  {isIOS ? 'تثبيت التطبيق على iPhone / iPad' : 'تثبيت التطبيق على هاتف أندرويد'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="إغلاق نافذة التثبيت"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#52615d] hover:bg-[#f4f2ed]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {isIOS ? (
                <ol className="space-y-2 text-sm text-[#3d4f4b] list-decimal pr-5 leading-relaxed">
                  <li>افتح القائمة عبر زر المشاركة في متصفح Safari.</li>
                  <li>اختر <strong>إضافة إلى الشاشة الرئيسية</strong> (Add to Home Screen).</li>
                  <li>اضغط <strong>إضافة</strong> ليظهر التطبيق بأيقونته المستقلة.</li>
                </ol>
              ) : (
                <ol className="space-y-2 text-sm text-[#3d4f4b] list-decimal pr-5 leading-relaxed">
                  <li>افتح هذا الرابط في متصفح <strong>Google Chrome</strong> على هاتف أندرويد.</li>
                  <li>اضغط قائمة الخيارات (⋮) في أعلى المتصفح.</li>
                  <li>اختر <strong>تثبيت التطبيق</strong> أو <strong>الإضافة إلى الشاشة الرئيسية</strong>.</li>
                  <li>سيُثبّت التطبيق كتطبيق أندرويد (WebAPK) ويعمل بدون إنترنت.</li>
                </ol>
              )}
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[#04261f] text-white text-sm font-semibold hover:bg-[#073a30] transition-colors"
              >
                حسناً، فهمت
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 lg:bottom-4 left-4 z-40 rounded-lg bg-[#9c855c] px-3 py-2 text-xs font-semibold text-white shadow-md"
    >
      وضع عدم الاتصال — التعديلات تُحفظ محلياً
    </div>
  );
};
