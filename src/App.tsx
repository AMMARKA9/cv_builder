import { useEffect, useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import {
  Eye,
  FileDown,
  FileText,
  ImageDown,
  Palette,
  Smartphone,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CVPreview } from './components/CVPreview';
import { ConfirmDialog } from './components/ConfirmDialog';
import {
  AndroidExportPanel,
  DataEditorPanel,
  DesignEditorPanel,
} from './components/EditorSections';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import type {
  CVColorThemeId,
  CVFontFamilyId,
  CVItem,
  CVLayoutTemplateId,
  CVState,
  DesktopTab,
  FontSectionKey,
  MobileTab,
} from './types/cv';
import {
  SECTION_LABELS_AR,
  STORAGE_KEY,
  applyCVTheme,
  createInitialCVState,
  createSampleCVState,
  getAutoMobileZoom,
  getCVColorTheme,
  getCVFontFamily,
  getCVLayoutTemplate,
  mergeSavedCVState,
  reorderArray,
  sanitizeExportFilename,
} from './utils/cvLogic';

declare global {
  interface Window {
    AndroidBridge?: {
      saveBase64File: (base64Data: string, fileName: string, mimeType: string) => void;
    };
  }
}

export default function App() {
  const [state, setState] = useState<CVState>(() => {
    if (typeof window === 'undefined') return createInitialCVState();
    return mergeSavedCVState(window.localStorage.getItem(STORAGE_KEY));
  });

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 1024px)').matches
      : true
  );
  const [desktopTab, setDesktopTab] = useState<DesktopTab>('data');
  const [mobileTab, setMobileTab] = useState<MobileTab>('data');
  const [selectedSection, setSelectedSection] = useState<FontSectionKey>('name');
  const [zoom, setZoom] = useState<number>(() => {
    if (typeof window === 'undefined') return 1;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = mergeSavedCVState(saved);
      if (window.innerWidth < 1024) {
        return getAutoMobileZoom(window.innerWidth, window.innerWidth - 24);
      }
      return parsed.previewZoom || 1;
    }
    return window.innerWidth < 1024
      ? getAutoMobileZoom(window.innerWidth, window.innerWidth - 24)
      : 1;
  });

  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const activeTab: DesktopTab | MobileTab = isDesktop ? desktopTab : mobileTab;

  const paperRef = useRef<HTMLDivElement | null>(null);
  const previewStageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, previewZoom: zoom }));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, zoom]);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(min-width: 1024px)');
    const handleChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mql.matches);
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (!feedbackMsg) return;
    const timer = window.setTimeout(() => setFeedbackMsg(null), 3000);
    return () => window.clearTimeout(timer);
  }, [feedbackMsg]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        const stageW = previewStageRef.current?.clientWidth || window.innerWidth - 24;
        setZoom(getAutoMobileZoom(window.innerWidth, stageW));
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const updateField = <K extends keyof CVState>(field: K, value: CVState[K]) => {
    setState((prev) => ({ ...prev, [field]: value }));
  };

  const updateFontSize = (section: FontSectionKey, size: number) => {
    setState((prev) => ({
      ...prev,
      fontSizes: {
        ...prev.fontSizes,
        [section]: size,
      },
    }));
  };

  const handleSelectSection = (section: FontSectionKey) => {
    setSelectedSection(section);
    setDesktopTab('design');
    setMobileTab('design');
    setFeedbackMsg(`تم تحديد قسم: ${SECTION_LABELS_AR[section]}`);
  };

  const selectColorTheme = (themeId: CVColorThemeId) => {
    const theme = getCVColorTheme(themeId);
    setState((prev) => applyCVTheme(prev, themeId));
    setFeedbackMsg(`تم تطبيق ثيم: ${theme.nameAr}`);
  };

  const selectLayoutTemplate = (layoutId: CVLayoutTemplateId) => {
    const tpl = getCVLayoutTemplate(layoutId);
    setState((prev) => ({ ...prev, layoutTemplate: tpl.id }));
    setFeedbackMsg(`تم تطبيق قالب: ${tpl.nameAr}`);
  };

  const selectFontFamily = (fontId: CVFontFamilyId) => {
    const fontMeta = getCVFontFamily(fontId);
    setState((prev) => ({ ...prev, fontFamily: fontMeta.id }));
    setFeedbackMsg(`تم تطبيق الخط: ${fontMeta.nameAr}`);
  };

  const handleSelectPhoto = () => {
    setDesktopTab('data');
    setMobileTab('data');
    window.setTimeout(() => {
      document
        .getElementById('profile-photo-section')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const addItem = (type: 'edu' | 'exp' | 'course') => {
    const blank: CVItem =
      type === 'exp'
        ? { title: '', org: '', date: '', desc: '' }
        : { title: '', org: '', date: '' };
    setState((prev) => ({
      ...prev,
      [type]: [...prev[type], blank],
    }));
  };

  const removeItem = (type: 'edu' | 'exp' | 'course', index: number) => {
    setState((prev) => ({
      ...prev,
      [type]: prev[type].filter((_, i) => i !== index),
    }));
  };

  const moveItem = (type: 'edu' | 'exp' | 'course', index: number, dir: -1 | 1) => {
    setState((prev) => ({
      ...prev,
      [type]: reorderArray(prev[type], index, dir),
    }));
  };

  const updateItem = (
    type: 'edu' | 'exp' | 'course',
    index: number,
    field: keyof CVItem,
    value: string
  ) => {
    setState((prev) => {
      const nextList = prev[type].map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      );
      return { ...prev, [type]: nextList };
    });
  };

  const addSkill = () => {
    setState((prev) => ({
      ...prev,
      skillsList: [...prev.skillsList, ''],
    }));
  };

  const removeSkill = (index: number) => {
    setState((prev) => ({
      ...prev,
      skillsList: prev.skillsList.filter((_, i) => i !== index),
    }));
  };

  const moveSkill = (index: number, dir: -1 | 1) => {
    setState((prev) => ({
      ...prev,
      skillsList: reorderArray(prev.skillsList, index, dir),
    }));
  };

  const updateSkill = (index: number, value: string) => {
    setState((prev) => ({
      ...prev,
      skillsList: prev.skillsList.map((s, idx) => (idx === index ? value : s)),
    }));
  };

  const moveSectionOrder = (colType: 'right' | 'left' | 'single', idx: number, dir: -1 | 1) => {
    setState((prev) => {
      if (colType === 'right') {
        return { ...prev, rightOrder: reorderArray(prev.rightOrder, idx, dir) };
      }
      if (colType === 'single') {
        return { ...prev, singleOrder: reorderArray(prev.singleOrder, idx, dir) };
      }
      return { ...prev, leftOrder: reorderArray(prev.leftOrder, idx, dir) };
    });
  };

  const handleFillSample = () => {
    setState((prev) => {
      const sample = applyCVTheme(createSampleCVState(), prev.colorTheme);
      return {
        ...sample,
        layoutTemplate: prev.layoutTemplate,
        fontFamily: prev.fontFamily,
        photoUrl: prev.photoUrl,
        photoShape: prev.photoShape,
        photoSize: prev.photoSize,
      };
    });
    setFeedbackMsg('تمت تعبئة نموذج سيرة ذاتية تجريبي');
  };

  const handleConfirmReset = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState(createInitialCVState());
    setShowResetDialog(false);
    setFeedbackMsg('تم مسح جميع البيانات');
  };

  const stepZoom = (delta: number) => {
    setZoom((prev) => Math.max(0.36, Math.min(1.26, Number((prev + delta).toFixed(2)))));
  };

  const renderPaperAtFullScale = async () => {
    const paper = paperRef.current;
    if (!paper) throw new Error('CV paper element not mounted');
    const prevTransform = paper.style.transform;
    paper.style.transform = 'scale(1)';
    try {
      const theme = getCVColorTheme(state.colorTheme);
      return await html2canvas(paper, {
        scale: 2.5,
        useCORS: true,
        backgroundColor: theme.paperBg,
      });
    } finally {
      paper.style.transform = prevTransform;
    }
  };

  const handleDownloadPng = async () => {
    setIsExportingPng(true);
    try {
      const canvas = await renderPaperAtFullScale();
      const dataUrl = canvas.toDataURL('image/png');
      const fileName = sanitizeExportFilename(state.fullName, 'png');
      if (window.AndroidBridge?.saveBase64File) {
        window.AndroidBridge.saveBase64File(dataUrl, fileName, 'image/png');
      } else {
        const link = document.createElement('a');
        link.download = fileName;
        link.href = dataUrl;
        link.click();
      }
      setFeedbackMsg(`تم تصدير الصورة: ${fileName}`);
    } catch {
      setFeedbackMsg('حدث خطأ أثناء تصدير الصورة');
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleDownloadPdf = async () => {
    setIsExportingPdf(true);
    try {
      const canvas = await renderPaperAtFullScale();
      const imgData = canvas.toDataURL('image/jpeg', 0.98);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      let heightLeft = pdfHeight;
      let position = 0;

      pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 1.5) {
        position -= pageHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
      }

      const fileName = sanitizeExportFilename(state.fullName, 'pdf');

      if (window.AndroidBridge?.saveBase64File) {
        const pdfBase64 = pdf.output('datauristring');
        window.AndroidBridge.saveBase64File(pdfBase64, fileName, 'application/pdf');
      } else {
        pdf.save(fileName);
      }
      setFeedbackMsg(`تم إنشاء ملف PDF: ${fileName}`);
    } catch {
      setFeedbackMsg('حدث خطأ أثناء إنشاء ملف PDF');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const switchMobileTab = (tab: MobileTab) => {
    setMobileTab(tab);
    if (tab === 'preview' && window.innerWidth < 1024) {
      setZoom(getAutoMobileZoom(window.innerWidth, window.innerWidth - 24));
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#f4f2ed] text-[#0f1f1c]">
      {/* Desktop Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="hidden lg:flex items-center justify-between gap-8 px-8 h-16 bg-white border-b border-[#e5e1d8] sticky top-0 z-30">
        <a
          href="#top"
          className="text-lg font-bold text-[#04261f] whitespace-nowrap shrink-0"
        >
          مصمم السيرة الذاتية
        </a>

        <nav aria-label="التنقل الرئيسي" className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => setDesktopTab('data')}
            className={`py-2 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors ${
              desktopTab === 'data'
                ? 'border-[#9c855c] text-[#04261f]'
                : 'border-transparent text-[#52615d] hover:text-[#04261f]'
            }`}
          >
            البيانات
          </button>
          <button
            type="button"
            onClick={() => setDesktopTab('design')}
            className={`py-2 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors ${
              desktopTab === 'design'
                ? 'border-[#9c855c] text-[#04261f]'
                : 'border-transparent text-[#52615d] hover:text-[#04261f]'
            }`}
          >
            التصميم والترتيب
          </button>
          <button
            type="button"
            onClick={() => setDesktopTab('android')}
            className={`py-2 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors ${
              desktopTab === 'android'
                ? 'border-[#9c855c] text-[#04261f]'
                : 'border-transparent text-[#52615d] hover:text-[#04261f]'
            }`}
          >
            تصدير وأندرويد
          </button>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            disabled={isExportingPdf}
            onClick={handleDownloadPdf}
            className="min-h-[40px] flex items-center gap-2 rounded-xl bg-[#04261f] px-4 py-2 text-xs font-bold text-white hover:bg-[#073a30] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <FileDown className="w-4 h-4 text-[#9c855c]" aria-hidden="true" />
            <span>{isExportingPdf ? 'جاري التصدير...' : 'حفظ كـ PDF'}</span>
          </button>
        </div>
      </header>

      {/* Mobile Android-Style Compact Sticky App Bar (<= 52px) */}
      <header className="lg:hidden sticky top-0 z-30 h-[52px] px-4 bg-[#04261f] text-[#f9f7f2] flex items-center justify-between gap-3 shadow-sm">
        <span className="text-base font-bold truncate">مصمم السيرة الذاتية</span>
        <button
          type="button"
          disabled={isExportingPdf}
          onClick={handleDownloadPdf}
          className="min-h-[40px] flex items-center gap-1.5 rounded-lg bg-[#9c855c] px-3 py-1.5 text-xs font-bold text-white whitespace-nowrap shrink-0"
        >
          <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isExportingPdf ? 'جاري...' : 'PDF'}</span>
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-3 py-4 lg:px-6 lg:py-6 pb-24 lg:pb-8">
        <div className="lg:grid lg:grid-cols-[440px_1fr] lg:gap-6 lg:items-start">
          {/* Editor Column */}
          <section
            aria-label="لوحة التحرير"
            className={`${
              mobileTab === 'preview' ? 'hidden lg:block' : 'block'
            } bg-white rounded-2xl border border-[#e5e1d8] p-4 sm:p-5 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-104px)] lg:overflow-y-auto shadow-xs`}
          >
            {/* Active panel (rendered once so element ids stay unique) */}
            {activeTab === 'data' && (
              <DataEditorPanel
                state={state}
                onUpdateField={updateField}
                onAddItem={addItem}
                onRemoveItem={removeItem}
                onMoveItem={moveItem}
                onUpdateItem={updateItem}
                onAddSkill={addSkill}
                onRemoveSkill={removeSkill}
                onMoveSkill={moveSkill}
                onUpdateSkill={updateSkill}
                onFillSample={handleFillSample}
                onRequestReset={() => setShowResetDialog(true)}
              />
            )}
            {activeTab === 'design' && (
              <DesignEditorPanel
                state={state}
                selectedSection={selectedSection}
                onSelectSection={setSelectedSection}
                onUpdateFontSize={updateFontSize}
                onUpdateField={updateField}
                onSelectLayout={selectLayoutTemplate}
                onSelectTheme={selectColorTheme}
                onSelectFontFamily={selectFontFamily}
                onMoveSectionOrder={moveSectionOrder}
              />
            )}
            {activeTab === 'android' && (
              <AndroidExportPanel
                isExportingPdf={isExportingPdf}
                isExportingPng={isExportingPng}
                onDownloadPdf={handleDownloadPdf}
                onDownloadPng={handleDownloadPng}
              />
            )}
          </section>

          {/* Live CV Preview Stage (Kept mounted off-screen on mobile non-preview tabs so PDF/PNG export always works) */}
          <section
            ref={previewStageRef}
            aria-label="معاينة السيرة الذاتية"
            className={
              mobileTab === 'preview'
                ? 'block space-y-3'
                : 'fixed -left-[9999px] top-0 pointer-events-none lg:static lg:pointer-events-auto lg:block lg:space-y-4'
            }
          >
            {/* Workspace Preview Toolbar */}
            <div className="bg-white rounded-2xl border border-[#e5e1d8] px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepZoom(-0.08)}
                  aria-label="تصغير المعاينة"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-[#d6d1c6] bg-[#f9f7f2] text-[#04261f] hover:bg-[#efe9dc]"
                >
                  <ZoomOut className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="text-xs font-bold text-[#04261f] min-w-[44px] text-center tabular-nums">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => stepZoom(0.08)}
                  aria-label="تكبير المعاينة"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-[#d6d1c6] bg-[#f9f7f2] text-[#04261f] hover:bg-[#efe9dc]"
                >
                  <ZoomIn className="w-4 h-4" aria-hidden="true" />
                </button>
                <input
                  type="range"
                  aria-label="نسبة تكبير المعاينة"
                  min={0.36}
                  max={1.26}
                  step={0.02}
                  value={zoom}
                  onChange={(e) => setZoom(Number.parseFloat(e.target.value))}
                  className="hidden sm:block w-28 accent-[#9c855c] cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-2">
                <PWAInstallButton variant="header" />
                <button
                  type="button"
                  disabled={isExportingPng}
                  onClick={handleDownloadPng}
                  className="min-h-[40px] flex items-center gap-1.5 rounded-lg bg-[#9c855c] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#87724d] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  <ImageDown className="w-4 h-4" aria-hidden="true" />
                  <span>{isExportingPng ? 'جاري التجهيز...' : 'حفظ PNG'}</span>
                </button>
              </div>
            </div>

            <CVPreview
              state={state}
              zoom={zoom}
              paperRef={paperRef}
              onSelectSection={handleSelectSection}
              onSelectPhoto={handleSelectPhoto}
            />
          </section>
        </div>
      </main>

      {/* Mobile Android-Style Fixed Bottom Navigation Bar */}
      <nav
        aria-label="التنقل السفلي"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#e5e1d8] pb-safe"
      >
        <div className="grid grid-cols-4 h-16">
          <button
            type="button"
            onClick={() => switchMobileTab('data')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-1 text-[11px] font-bold border-t-2 transition-colors ${
              mobileTab === 'data'
                ? 'border-[#9c855c] text-[#04261f] bg-[#f9f7f2]/60'
                : 'border-transparent text-[#52615d]'
            }`}
          >
            <FileText
              className={`w-5 h-5 ${mobileTab === 'data' ? 'text-[#9c855c]' : ''}`}
              aria-hidden="true"
            />
            <span>البيانات</span>
          </button>
          <button
            type="button"
            onClick={() => switchMobileTab('design')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-1 text-[11px] font-bold border-t-2 transition-colors ${
              mobileTab === 'design'
                ? 'border-[#9c855c] text-[#04261f] bg-[#f9f7f2]/60'
                : 'border-transparent text-[#52615d]'
            }`}
          >
            <Palette
              className={`w-5 h-5 ${mobileTab === 'design' ? 'text-[#9c855c]' : ''}`}
              aria-hidden="true"
            />
            <span>التصميم</span>
          </button>
          <button
            type="button"
            onClick={() => switchMobileTab('preview')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-1 text-[11px] font-bold border-t-2 transition-colors ${
              mobileTab === 'preview'
                ? 'border-[#9c855c] text-[#04261f] bg-[#f9f7f2]/60'
                : 'border-transparent text-[#52615d]'
            }`}
          >
            <Eye
              className={`w-5 h-5 ${mobileTab === 'preview' ? 'text-[#9c855c]' : ''}`}
              aria-hidden="true"
            />
            <span>المعاينة</span>
          </button>
          <button
            type="button"
            onClick={() => switchMobileTab('android')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-1 text-[11px] font-bold border-t-2 transition-colors ${
              mobileTab === 'android'
                ? 'border-[#9c855c] text-[#04261f] bg-[#f9f7f2]/60'
                : 'border-transparent text-[#52615d]'
            }`}
          >
            <Smartphone
              className={`w-5 h-5 ${mobileTab === 'android' ? 'text-[#9c855c]' : ''}`}
              aria-hidden="true"
            />
            <span>التطبيق</span>
          </button>
        </div>
      </nav>

      {/* Non-intrusive Feedback Toast */}
      {feedbackMsg && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-4 z-50 rounded-xl bg-[#04261f] px-4 py-2.5 text-xs font-bold text-[#f9f7f2] shadow-lg border border-[#9c855c]/50"
        >
          {feedbackMsg}
        </div>
      )}

      <OfflineIndicator />

      <ConfirmDialog
        open={showResetDialog}
        title="مسح جميع البيانات"
        message="هل أنت متأكد من مسح كافة بيانات السيرة الذاتية وإعادة الضبط؟ لا يمكن التراجع عن هذه الخطوة."
        confirmLabel="نعم، امسح الكل"
        cancelLabel="إلغاء"
        onConfirm={handleConfirmReset}
        onCancel={() => setShowResetDialog(false)}
      />
    </div>
  );
}
