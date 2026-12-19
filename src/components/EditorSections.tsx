import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  Check,
  Copy,
  Download,
  FileCode2,
  FileDown,
  FolderArchive,
  HelpCircle,
  ImageDown,
  ImagePlus,
  Lightbulb,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CVColorThemeId,
  CVFieldHelpKey,
  CVFontFamilyId,
  CVItem,
  CVLayoutTemplateId,
  CVState,
  FontSectionKey,
} from '../types/cv';
import {
  BLOCK_NAMES_AR,
  CV_COLOR_THEMES,
  CV_FIELD_HELP_TIPS,
  CV_FONT_FAMILIES,
  CV_LAYOUT_TEMPLATES,
  MAX_PHOTO_SIZE,
  MIN_PHOTO_SIZE,
  SECTION_LABELS_AR,
  clampPhotoSize,
  getCVColorTheme,
  getCVFontFamily,
  getNextCVColorThemeId,
  isSingleColumnLayout,
  normalizeLayoutTemplate,
  normalizePhotoShape,
} from '../utils/cvLogic';
import {
  buildAndroidStudioEntries,
  createAndroidProjectZip,
} from '../utils/androidProjectBundle';
import { processProfilePhotoFile } from '../utils/photoProcessor';
import { CameraCaptureModal } from './CameraCaptureModal';
import { PWAInstallButton } from './PWAInstallButton';

interface DataEditorPanelProps {
  state: CVState;
  onUpdateField: <K extends keyof CVState>(field: K, value: CVState[K]) => void;
  onAddItem: (type: 'edu' | 'exp' | 'course') => void;
  onRemoveItem: (type: 'edu' | 'exp' | 'course', index: number) => void;
  onMoveItem: (type: 'edu' | 'exp' | 'course', index: number, dir: -1 | 1) => void;
  onUpdateItem: (
    type: 'edu' | 'exp' | 'course',
    index: number,
    field: keyof CVItem,
    value: string
  ) => void;
  onAddSkill: () => void;
  onRemoveSkill: (index: number) => void;
  onMoveSkill: (index: number, dir: -1 | 1) => void;
  onUpdateSkill: (index: number, value: string) => void;
  onFillSample: () => void;
  onRequestReset: () => void;
}

interface HelpTriggerButtonProps {
  tipKey: CVFieldHelpKey;
  tipInstanceId?: string;
  activeTipId: string | null;
  onToggleTip: (id: string) => void;
}

const HelpTriggerButton: React.FC<HelpTriggerButtonProps> = ({
  tipKey,
  tipInstanceId,
  activeTipId,
  onToggleTip,
}) => {
  const id = tipInstanceId || tipKey;
  const meta = CV_FIELD_HELP_TIPS[tipKey];
  const isOpen = activeTipId === id;

  return (
    <button
      type="button"
      onClick={() => onToggleTip(id)}
      aria-expanded={isOpen}
      aria-controls={`help-tip-${id}`}
      aria-label={meta.titleAr}
      title={meta.titleAr}
      className={`inline-flex items-center justify-center w-6 h-6 rounded-full border transition-colors shrink-0 ${
        isOpen
          ? 'border-[#04261f] bg-[#04261f] text-[#f9f7f2]'
          : 'border-[#9c855c]/55 bg-[#f9f7f2] text-[#7a643d] hover:bg-[#efe9dc] hover:text-[#04261f]'
      }`}
    >
      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
    </button>
  );
};

const HelpTipCard: React.FC<{
  tipKey: CVFieldHelpKey;
  tipInstanceId?: string;
  activeTipId: string | null;
  onClose: () => void;
}> = ({ tipKey, tipInstanceId, activeTipId, onClose }) => {
  const id = tipInstanceId || tipKey;
  if (activeTipId !== id) return null;
  const meta = CV_FIELD_HELP_TIPS[tipKey];

  return (
    <div
      id={`help-tip-${id}`}
      role="note"
      className="rounded-xl border border-[#9c855c]/50 border-r-4 border-r-[#9c855c] bg-[#f9f7f2] px-3 py-2.5 text-xs text-[#04261f] shadow-xs"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          <Lightbulb className="w-4 h-4 text-[#9c855c] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-0.5 min-w-0">
            <p className="font-bold text-[#04261f]">{meta.titleAr}</p>
            <p className="text-[#3d4f4b] leading-relaxed">{meta.tipAr}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={`إغلاق ${meta.titleAr}`}
          className="inline-flex items-center justify-center w-6 h-6 rounded-md text-[#52615d] hover:bg-[#e9e3d5] hover:text-[#04261f] shrink-0"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export const DataEditorPanel: React.FC<DataEditorPanelProps> = ({
  state,
  onUpdateField,
  onAddItem,
  onRemoveItem,
  onMoveItem,
  onUpdateItem,
  onAddSkill,
  onRemoveSkill,
  onMoveSkill,
  onUpdateSkill,
  onFillSample,
  onRequestReset,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [activeHelpTip, setActiveHelpTip] = useState<string | null>(null);

  const toggleHelpTip = (tipId: string) => {
    setActiveHelpTip((prev) => (prev === tipId ? null : tipId));
  };

  const handlePhotoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoError(null);
    try {
      const dataUrl = await processProfilePhotoFile(file);
      onUpdateField('photoUrl', dataUrl);
    } catch {
      setPhotoError('تعذر تحميل الصورة. يرجى اختيار ملف صورة صالح.');
    }
  };

  const photoSize = clampPhotoSize(state.photoSize);
  const photoShape = normalizePhotoShape(state.photoShape);

  const itemMeta = {
    edu: {
      heading: 'التعليم',
      addLabel: '+ إضافة مؤهل علمي',
      itemLabel: 'المؤهل',
      placeholders: {
        title: 'التخصص / الدرجة العلمية',
        org: 'الجامعة / المؤسسة',
        date: 'سنة التخرج',
      },
    },
    exp: {
      heading: 'الخبرات العملية',
      addLabel: '+ إضافة خبرة عملية',
      itemLabel: 'الخبرة',
      placeholders: {
        title: 'المسمى الوظيفي',
        org: 'اسم الجهة / الشركة',
        date: 'الفترة الزمنية',
      },
    },
    course: {
      heading: 'الدورات التدريبية',
      addLabel: '+ إضافة دورة تدريبية',
      itemLabel: 'الدورة',
      placeholders: {
        title: 'اسم الدورة التدريبية',
        org: 'الجهة المانحة',
        date: 'تاريخ الدورة',
      },
    },
  } as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#e5e1d8]">
        <h2 className="text-base font-bold text-[#04261f]">بيانات السيرة الذاتية</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onFillSample}
            className="min-h-[40px] flex items-center gap-1.5 rounded-lg border border-[#9c855c]/50 bg-[#f9f7f2] px-3 py-1.5 text-xs font-semibold text-[#04261f] hover:bg-[#efe9dc] transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#9c855c]" aria-hidden="true" />
            <span>نموذج جاهز</span>
          </button>
          <button
            type="button"
            onClick={onRequestReset}
            className="min-h-[40px] flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/70 px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>مسح الكل</span>
          </button>
        </div>
      </div>

      {/* الاسم والنبذة */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-[#04261f]">الاسم ونبذة عني</h3>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="fullName" className="text-xs font-semibold text-[#3d4f4b]">
              الاسم الكامل
            </label>
            <HelpTriggerButton
              tipKey="fullName"
              activeTipId={activeHelpTip}
              onToggleTip={toggleHelpTip}
            />
          </div>
          <HelpTipCard
            tipKey="fullName"
            activeTipId={activeHelpTip}
            onClose={() => setActiveHelpTip(null)}
          />
          <input
            id="fullName"
            type="text"
            value={state.fullName}
            placeholder="أحمد خالد المحمد"
            onChange={(e) => onUpdateField('fullName', e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[#d6d1c6] bg-white px-3 py-2 text-sm text-[#04261f] placeholder:text-[#8c9794]"
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="about" className="text-xs font-semibold text-[#3d4f4b]">
              نبذة عني
            </label>
            <HelpTriggerButton
              tipKey="about"
              activeTipId={activeHelpTip}
              onToggleTip={toggleHelpTip}
            />
          </div>
          <HelpTipCard
            tipKey="about"
            activeTipId={activeHelpTip}
            onClose={() => setActiveHelpTip(null)}
          />
          <textarea
            id="about"
            rows={4}
            value={state.about}
            placeholder="اكتب نبذة مختصرة عن خبراتك ومهاراتك..."
            onChange={(e) => onUpdateField('about', e.target.value)}
            className="w-full rounded-xl border border-[#d6d1c6] bg-white px-3 py-2.5 text-sm text-[#04261f] placeholder:text-[#8c9794] leading-relaxed"
          />
        </div>
      </section>

      {/* الصورة الشخصية (اختياري) */}
      <section
        id="profile-photo-section"
        aria-label="الصورة الشخصية اختياري"
        className="pt-5 border-t border-[#e5e1d8] space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#04261f]">الصورة الشخصية</h3>
          <span className="text-xs text-[#52615d]">اختياري</span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          aria-label="رفع ملف صورة شخصية"
          onChange={handlePhotoFileChange}
          className="sr-only"
        />

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl border border-[#9c855c] bg-[#f9f7f2] px-3 py-2 text-xs font-bold text-[#04261f] hover:bg-[#efe9dc] transition-colors whitespace-nowrap"
          >
            <ImagePlus className="w-4 h-4 text-[#9c855c]" aria-hidden="true" />
            <span>{state.photoUrl ? 'تغيير الصورة' : 'رفع صورة'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPhotoError(null);
              setCameraModalOpen(true);
            }}
            className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl border border-[#04261f] bg-[#04261f] px-3 py-2 text-xs font-bold text-white hover:bg-[#073a30] transition-colors whitespace-nowrap"
          >
            <Camera className="w-4 h-4 text-[#9c855c]" aria-hidden="true" />
            <span>التقاط بالكاميرا</span>
          </button>
        </div>

        {photoError && (
          <p role="alert" className="text-xs font-semibold text-red-700">
            {photoError}
          </p>
        )}

        {state.photoUrl && (
          <div className="rounded-xl border border-[#dedad0] bg-[#fcfbf8] p-3 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={state.photoUrl}
                  alt="معاينة الصورة الشخصية"
                  referrerPolicy="no-referrer"
                  className={`w-12 h-12 object-cover border-2 border-[#9c855c] shrink-0 ${
                    photoShape === 'square' ? 'rounded-md' : 'rounded-full'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#04261f]">تمت إضافة الصورة</p>
                  <p className="text-[11px] text-[#52615d] tabular-nums">
                    {photoShape === 'square' ? 'مربع' : 'دائري'} · {photoSize}px
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onUpdateField('photoUrl', '')}
                aria-label="حذف الصورة الشخصية"
                className="min-h-[40px] flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>حذف</span>
              </button>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#e5e1d8]">
              <span className="block text-xs font-semibold text-[#3d4f4b]">شكل الصورة</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={photoShape === 'circle'}
                  onClick={() => onUpdateField('photoShape', 'circle')}
                  className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                    photoShape === 'circle'
                      ? 'border-[#04261f] bg-[#04261f] text-white'
                      : 'border-[#d6d1c6] bg-white text-[#04261f] hover:bg-[#f4f2ed]'
                  }`}
                >
                  دائري
                </button>
                <button
                  type="button"
                  aria-pressed={photoShape === 'square'}
                  onClick={() => onUpdateField('photoShape', 'square')}
                  className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                    photoShape === 'square'
                      ? 'border-[#04261f] bg-[#04261f] text-white'
                      : 'border-[#d6d1c6] bg-white text-[#04261f] hover:bg-[#f4f2ed]'
                  }`}
                >
                  مربع
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="dataPhotoSizeSlider" className="text-xs font-semibold text-[#3d4f4b]">
                  حجم الصورة في المعاينة
                </label>
                <span className="text-xs font-bold text-[#04261f] tabular-nums">{photoSize}px</span>
              </div>
              <input
                id="dataPhotoSizeSlider"
                type="range"
                min={MIN_PHOTO_SIZE}
                max={MAX_PHOTO_SIZE}
                step={2}
                value={photoSize}
                onChange={(e) => onUpdateField('photoSize', Number.parseInt(e.target.value, 10))}
                className="w-full accent-[#9c855c] h-2 cursor-pointer"
              />
            </div>
          </div>
        )}

        <CameraCaptureModal
          open={cameraModalOpen}
          onCapture={(dataUrl) => {
            onUpdateField('photoUrl', dataUrl);
            setCameraModalOpen(false);
          }}
          onFallbackUpload={() => fileInputRef.current?.click()}
          onClose={() => setCameraModalOpen(false)}
        />
      </section>

      {/* معلومات التواصل */}
      <section className="pt-5 border-t border-[#e5e1d8] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#04261f]">معلومات التواصل والموقع</h3>
          <HelpTriggerButton
            tipKey="contact"
            activeTipId={activeHelpTip}
            onToggleTip={toggleHelpTip}
          />
        </div>
        <HelpTipCard
          tipKey="contact"
          activeTipId={activeHelpTip}
          onClose={() => setActiveHelpTip(null)}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
          <div>
            <label htmlFor="phone" className="block text-xs font-semibold text-[#3d4f4b] mb-1">
              رقم الهاتف
            </label>
            <input
              id="phone"
              type="tel"
              dir="ltr"
              value={state.phone}
              placeholder="+963 900 000 000"
              onChange={(e) => onUpdateField('phone', e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#d6d1c6] bg-white px-3 py-2 text-sm text-right text-[#04261f] placeholder:text-[#8c9794]"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-[#3d4f4b] mb-1">
              البريد الإلكتروني
            </label>
            <input
              id="email"
              type="email"
              dir="ltr"
              value={state.email}
              placeholder="ahmed@example.com"
              onChange={(e) => onUpdateField('email', e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#d6d1c6] bg-white px-3 py-2 text-sm text-right text-[#04261f] placeholder:text-[#8c9794]"
            />
          </div>
          <div>
            <label htmlFor="telegram" className="block text-xs font-semibold text-[#3d4f4b] mb-1">
              اسم مستخدم تلغرام (Telegram)
            </label>
            <input
              id="telegram"
              type="text"
              dir="ltr"
              value={state.telegram}
              placeholder="@username"
              onChange={(e) => onUpdateField('telegram', e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#d6d1c6] bg-white px-3 py-2 text-sm text-right text-[#04261f] placeholder:text-[#8c9794]"
            />
          </div>
          <div>
            <label htmlFor="location" className="block text-xs font-semibold text-[#3d4f4b] mb-1">
              الموقع / المدينة
            </label>
            <input
              id="location"
              type="text"
              value={state.location}
              placeholder="دمشق، سوريا"
              onChange={(e) => onUpdateField('location', e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#d6d1c6] bg-white px-3 py-2 text-sm text-[#04261f] placeholder:text-[#8c9794]"
            />
          </div>
        </div>
      </section>

      {/* التعليم والخبرات والدورات */}
      {(['edu', 'exp', 'course'] as const).map((type) => {
        const meta = itemMeta[type];
        const items = state[type];
        return (
          <section key={type} className="pt-5 border-t border-[#e5e1d8] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[#04261f]">{meta.heading}</h3>
                <HelpTriggerButton
                  tipKey={type}
                  activeTipId={activeHelpTip}
                  onToggleTip={toggleHelpTip}
                />
              </div>
              <span className="text-xs text-[#52615d] tabular-nums">{items.length}</span>
            </div>
            <HelpTipCard
              tipKey={type}
              activeTipId={activeHelpTip}
              onClose={() => setActiveHelpTip(null)}
            />

            <div className="space-y-3">
              {items.map((item, idx) => (
                <div
                  key={`${type}-${idx}`}
                  className="rounded-xl border border-[#dedad0] bg-[#fcfbf8] p-3 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#52615d]">
                      {meta.itemLabel} {idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onMoveItem(type, idx, -1)}
                        disabled={idx === 0}
                        aria-label={`تحريك ${meta.itemLabel} ${idx + 1} لأعلى`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-[#d6d1c6] bg-white text-[#04261f] hover:bg-[#f4f2ed] disabled:opacity-40"
                      >
                        <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveItem(type, idx, 1)}
                        disabled={idx === items.length - 1}
                        aria-label={`تحريك ${meta.itemLabel} ${idx + 1} لأسفل`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-[#d6d1c6] bg-white text-[#04261f] hover:bg-[#f4f2ed] disabled:opacity-40"
                      >
                        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(type, idx)}
                        aria-label={`حذف ${meta.itemLabel} ${idx + 1}`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg bg-red-50 text-red-700 hover:bg-red-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    aria-label={`${meta.placeholders.title} ${idx + 1}`}
                    placeholder={meta.placeholders.title}
                    value={item.title}
                    onChange={(e) => onUpdateItem(type, idx, 'title', e.target.value)}
                    className="w-full min-h-[42px] rounded-lg border border-[#d6d1c6] bg-white px-3 py-2 text-sm text-[#04261f]"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      aria-label={`${meta.placeholders.org} ${idx + 1}`}
                      placeholder={meta.placeholders.org}
                      value={item.org}
                      onChange={(e) => onUpdateItem(type, idx, 'org', e.target.value)}
                      className="w-full min-h-[42px] rounded-lg border border-[#d6d1c6] bg-white px-3 py-2 text-sm text-[#04261f]"
                    />
                    <input
                      type="text"
                      aria-label={`${meta.placeholders.date} ${idx + 1}`}
                      placeholder={meta.placeholders.date}
                      value={item.date}
                      onChange={(e) => onUpdateItem(type, idx, 'date', e.target.value)}
                      className="w-full min-h-[42px] rounded-lg border border-[#d6d1c6] bg-white px-3 py-2 text-sm text-[#04261f]"
                    />
                  </div>
                  {type === 'exp' && (
                    <div className="space-y-1.5 pt-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={`exp-desc-${idx}`}
                          className="text-xs font-semibold text-[#3d4f4b]"
                        >
                          الوصف الوظيفي والإنجازات
                        </label>
                        <HelpTriggerButton
                          tipKey="expDesc"
                          tipInstanceId={`expDesc-${idx}`}
                          activeTipId={activeHelpTip}
                          onToggleTip={toggleHelpTip}
                        />
                      </div>
                      <HelpTipCard
                        tipKey="expDesc"
                        tipInstanceId={`expDesc-${idx}`}
                        activeTipId={activeHelpTip}
                        onClose={() => setActiveHelpTip(null)}
                      />
                      <textarea
                        id={`exp-desc-${idx}`}
                        rows={2}
                        aria-label={`وصف مهام الخبرة ${idx + 1}`}
                        placeholder="وصف مختصر للمهام..."
                        value={item.desc || ''}
                        onChange={(e) => onUpdateItem('exp', idx, 'desc', e.target.value)}
                        className="w-full rounded-lg border border-[#d6d1c6] bg-white px-3 py-2 text-sm text-[#04261f]"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onAddItem(type)}
              className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-[#9c855c] bg-[#f9f7f2] px-4 py-2 text-xs font-bold text-[#04261f] hover:bg-[#efe9dc] transition-colors"
            >
              <Plus className="w-4 h-4 text-[#9c855c]" aria-hidden="true" />
              <span>{meta.addLabel.replace('+ ', '')}</span>
            </button>
          </section>
        );
      })}

      {/* المهارات */}
      <section className="pt-5 border-t border-[#e5e1d8] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-[#04261f]">المهارات</h3>
            <HelpTriggerButton
              tipKey="skills"
              activeTipId={activeHelpTip}
              onToggleTip={toggleHelpTip}
            />
          </div>
          <span className="text-xs text-[#52615d] tabular-nums">{state.skillsList.length}</span>
        </div>
        <HelpTipCard
          tipKey="skills"
          activeTipId={activeHelpTip}
          onClose={() => setActiveHelpTip(null)}
        />

        <div className="space-y-2">
          {state.skillsList.map((skill, idx) => (
            <div key={`skill-${idx}`} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onMoveSkill(idx, -1)}
                disabled={idx === 0}
                aria-label={`تحريك المهارة ${idx + 1} لأعلى`}
                className="min-w-[38px] min-h-[42px] flex items-center justify-center rounded-lg border border-[#d6d1c6] bg-white text-[#04261f] hover:bg-[#f4f2ed] disabled:opacity-40 shrink-0"
              >
                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onMoveSkill(idx, 1)}
                disabled={idx === state.skillsList.length - 1}
                aria-label={`تحريك المهارة ${idx + 1} لأسفل`}
                className="min-w-[38px] min-h-[42px] flex items-center justify-center rounded-lg border border-[#d6d1c6] bg-white text-[#04261f] hover:bg-[#f4f2ed] disabled:opacity-40 shrink-0"
              >
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <input
                type="text"
                aria-label={`المهارة ${idx + 1}`}
                placeholder="اسم المهارة..."
                value={skill}
                onChange={(e) => onUpdateSkill(idx, e.target.value)}
                className="flex-1 min-w-0 min-h-[42px] rounded-lg border border-[#d6d1c6] bg-white px-3 py-2 text-sm text-[#04261f]"
              />
              <button
                type="button"
                onClick={() => onRemoveSkill(idx)}
                aria-label={`حذف المهارة ${idx + 1}`}
                className="min-w-[38px] min-h-[42px] flex items-center justify-center rounded-lg bg-red-50 text-red-700 hover:bg-red-100 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onAddSkill}
          className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-[#9c855c] bg-[#f9f7f2] px-4 py-2 text-xs font-bold text-[#04261f] hover:bg-[#efe9dc] transition-colors"
        >
          <Plus className="w-4 h-4 text-[#9c855c]" aria-hidden="true" />
          <span>إضافة مهارة</span>
        </button>
      </section>
    </div>
  );
};

interface DesignEditorPanelProps {
  state: CVState;
  selectedSection: FontSectionKey;
  onSelectSection: (section: FontSectionKey) => void;
  onUpdateFontSize: (section: FontSectionKey, size: number) => void;
  onUpdateField: <K extends keyof CVState>(field: K, value: CVState[K]) => void;
  onSelectLayout: (layoutId: CVLayoutTemplateId) => void;
  onSelectTheme: (themeId: CVColorThemeId) => void;
  onSelectFontFamily: (fontId: CVFontFamilyId) => void;
  onMoveSectionOrder: (colType: 'right' | 'left' | 'single', idx: number, dir: -1 | 1) => void;
}

const LayoutTemplateThumb: React.FC<{
  templateId: CVLayoutTemplateId;
  primary: string;
  accent: string;
}> = ({ templateId, primary, accent }) => {
  if (templateId === 'single-column') {
    return (
      <div
        aria-hidden="true"
        className="w-10 h-12 rounded border border-[#d6d1c6] bg-[#fcfbf8] p-1 flex flex-col gap-1 shrink-0"
      >
        <div className="h-2 rounded-xs" style={{ backgroundColor: primary }} />
        <div className="h-0.5" style={{ backgroundColor: accent }} />
        <div className="h-1.5 w-3/4 rounded-xs bg-[#d6d1c6]" />
        <div className="h-2.5 rounded-xs bg-[#e5e1d8]" />
        <div className="h-2 rounded-xs bg-[#e5e1d8]" />
      </div>
    );
  }

  if (templateId === 'modern-sidebar') {
    return (
      <div
        aria-hidden="true"
        className="w-10 h-12 rounded border border-[#d6d1c6] bg-[#fcfbf8] overflow-hidden grid grid-cols-[12px_1fr] shrink-0"
      >
        <div className="p-0.5 flex flex-col gap-1" style={{ backgroundColor: primary }}>
          <div className="w-2 h-2 rounded-full mx-auto" style={{ backgroundColor: accent }} />
          <div className="h-1 rounded-xs bg-white/50" />
          <div className="h-1 rounded-xs bg-white/50" />
        </div>
        <div className="p-1 flex flex-col gap-1">
          <div className="h-1.5 rounded-xs" style={{ backgroundColor: primary }} />
          <div className="h-0.5" style={{ backgroundColor: accent }} />
          <div className="h-2 rounded-xs bg-[#e5e1d8]" />
          <div className="h-2 rounded-xs bg-[#e5e1d8]" />
        </div>
      </div>
    );
  }

  if (templateId === 'executive-banner') {
    return (
      <div
        aria-hidden="true"
        className="w-10 h-12 rounded border border-[#d6d1c6] bg-[#fcfbf8] overflow-hidden flex flex-col shrink-0"
      >
        <div className="h-4 p-1 flex items-center justify-between" style={{ backgroundColor: primary }}>
          <div className="h-1.5 w-4 rounded-xs bg-white/85" />
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
        </div>
        <div className="h-0.5" style={{ backgroundColor: accent }} />
        <div className="p-1 flex flex-col gap-1">
          <div className="h-1.5 rounded-xs bg-[#e5e1d8]" />
          <div className="h-2 rounded-xs bg-[#e5e1d8]" />
          <div className="h-1.5 rounded-xs bg-[#e5e1d8]" />
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="w-10 h-12 rounded border border-[#d6d1c6] bg-[#fcfbf8] p-1 flex flex-col gap-1 shrink-0"
    >
      <div className="h-2 rounded-xs" style={{ backgroundColor: primary }} />
      <div className="h-0.5" style={{ backgroundColor: accent }} />
      <div className="flex-1 grid grid-cols-[11px_1fr] gap-1">
        <div className="rounded-xs bg-[#e5e1d8]" />
        <div className="rounded-xs bg-[#e5e1d8]" />
      </div>
    </div>
  );
};

export const DesignEditorPanel: React.FC<DesignEditorPanelProps> = ({
  state,
  selectedSection,
  onSelectSection,
  onUpdateFontSize,
  onUpdateField,
  onSelectLayout,
  onSelectTheme,
  onSelectFontFamily,
  onMoveSectionOrder,
}) => {
  const activeFontSize = state.fontSizes[selectedSection] || 14;
  const activeTheme = getCVColorTheme(state.colorTheme);
  const nextThemeId = getNextCVColorThemeId(activeTheme.id);
  const activeLayout = normalizeLayoutTemplate(state.layoutTemplate);
  const isSingleCol = isSingleColumnLayout(activeLayout);
  const activeFontMeta = getCVFontFamily(state.fontFamily);

  return (
    <div className="space-y-6">
      <div className="pb-3 border-b border-[#e5e1d8]">
        <h2 className="text-base font-bold text-[#04261f]">التصميم وحجم الخط وترتيب الأقسام</h2>
      </div>

      {/* قوالب وهيكل السيرة الذاتية */}
      <section className="space-y-3" aria-label="قوالب السيرة الذاتية">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#04261f]">هيكل وقالب السيرة الذاتية</h3>
          <span className="text-[11px] font-semibold text-[#52615d]">
            {isSingleCol ? 'عمود واحد' : 'عمودان'}
          </span>
        </div>
        <p className="text-xs text-[#52615d] leading-relaxed">
          اختر بين هيكل العمودين الكلاسيكي (الافتراضي) أو العمود الواحد أو التصاميم العصرية.
        </p>

        <div className="grid grid-cols-2 gap-2">
          {CV_LAYOUT_TEMPLATES.map((tpl) => {
            const isSelected = activeLayout === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectLayout(tpl.id)}
                className={`min-h-[64px] flex items-center gap-2.5 rounded-xl border p-2 text-right transition-colors ${
                  isSelected
                    ? 'border-[#04261f] bg-[#f9f7f2] text-[#04261f] ring-1 ring-[#04261f]'
                    : 'border-[#d6d1c6] bg-white text-[#04261f] hover:bg-[#f4f2ed]'
                }`}
              >
                <LayoutTemplateThumb
                  templateId={tpl.id}
                  primary={activeTheme.primary}
                  accent={activeTheme.accent}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold leading-snug truncate">
                    {tpl.nameAr}
                  </span>
                  <span className="block text-[10px] text-[#52615d] mt-0.5 truncate">
                    {tpl.structureLabelAr}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ثيمات الألوان الجاهزة */}
      <section className="pt-5 border-t border-[#e5e1d8] space-y-3" aria-label="ثيمات الألوان الجاهزة">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#04261f]">ثيمات الألوان الجاهزة</h3>
          <button
            type="button"
            onClick={() => onSelectTheme(nextThemeId)}
            aria-label="تبديل الثيم اللوني للسيرة"
            className="min-h-[38px] flex items-center gap-1.5 rounded-lg border border-[#9c855c]/60 bg-[#f9f7f2] px-3 py-1.5 text-xs font-bold text-[#04261f] hover:bg-[#efe9dc] transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#9c855c]" aria-hidden="true" />
            <span>تبديل الثيم</span>
          </button>
        </div>
        <p className="text-xs text-[#52615d] leading-relaxed">
          اختر ثيماً لتحديث ألوان الخطوط والعناوين والإطار تلقائياً مع بقاء الهوية الملكية افتراضية.
        </p>

        <div className="grid grid-cols-2 gap-2">
          {CV_COLOR_THEMES.map((theme) => {
            const isSelected = activeTheme.id === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectTheme(theme.id)}
                className={`min-h-[48px] flex items-center justify-between gap-2 rounded-xl border px-2.5 sm:px-3 py-2.5 text-right transition-colors ${
                  isSelected
                    ? 'border-[#04261f] bg-[#f9f7f2] text-[#04261f] ring-1 ring-[#04261f]'
                    : 'border-[#d6d1c6] bg-white text-[#04261f] hover:bg-[#f4f2ed]'
                }`}
              >
                <span className="text-[11px] sm:text-xs font-bold leading-snug whitespace-nowrap truncate">
                  {theme.nameAr}
                </span>
                <span className="flex items-center gap-1 shrink-0" aria-hidden="true">
                  <span
                    className="w-3.5 h-3.5 rounded-sm border border-black/15"
                    style={{ backgroundColor: theme.primary }}
                  />
                  <span
                    className="w-3.5 h-3.5 rounded-sm border border-black/15"
                    style={{ backgroundColor: theme.accent }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* عائلة الخط وأحجام الخطوط */}
      <section className="pt-5 border-t border-[#e5e1d8] space-y-3" aria-label="نوع الخط وأحجام الخطوط">
        <h3 className="text-sm font-bold text-[#04261f]">نوع الخط وأحجام الخطوط</h3>
        <div>
          <label htmlFor="cvFontFamilySelect" className="block text-xs font-semibold text-[#3d4f4b] mb-1">
            نوع خط السيرة الذاتية
          </label>
          <select
            id="cvFontFamilySelect"
            value={activeFontMeta.id}
            onChange={(e) => onSelectFontFamily(e.target.value as CVFontFamilyId)}
            className="w-full min-h-[44px] rounded-xl border border-[#d6d1c6] bg-white px-3 py-2 text-sm text-[#04261f]"
          >
            {CV_FONT_FAMILIES.map((font) => (
              <option key={font.id} value={font.id}>
                {font.nameAr}
              </option>
            ))}
          </select>
          <p
            className="mt-1.5 rounded-lg border border-[#e5e1d8] bg-[#f9f7f2] px-3 py-1.5 text-xs text-[#3d4f4b]"
            style={{ fontFamily: activeFontMeta.cssValue }}
          >
            معاينة الخط: السيرة الذاتية الاحترافية
          </p>
        </div>
        <div>
          <label htmlFor="targetSection" className="block text-xs font-semibold text-[#3d4f4b] mb-1">
            اختر القسم لتعديل حجم خطه (أو اضغط عليه بالمعاينة)
          </label>
          <select
            id="targetSection"
            value={selectedSection}
            onChange={(e) => onSelectSection(e.target.value as FontSectionKey)}
            className="w-full min-h-[44px] rounded-xl border border-[#d6d1c6] bg-white px-3 py-2 text-sm text-[#04261f]"
          >
            {(Object.keys(SECTION_LABELS_AR) as FontSectionKey[]).map((key) => (
              <option key={key} value={key}>
                {SECTION_LABELS_AR[key]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="sectionFontSlider" className="text-xs font-semibold text-[#3d4f4b]">
              حجم الخط
            </label>
            <span className="text-xs font-bold text-[#04261f] tabular-nums">{activeFontSize}px</span>
          </div>
          <input
            id="sectionFontSlider"
            type="range"
            min={10}
            max={56}
            step={0.5}
            value={activeFontSize}
            onChange={(e) => onUpdateFontSize(selectedSection, Number.parseFloat(e.target.value))}
            className="w-full accent-[#9c855c] h-2 cursor-pointer"
          />
        </div>
      </section>

      {state.photoUrl && (
        <section className="pt-5 border-t border-[#e5e1d8] space-y-3">
          <h3 className="text-sm font-bold text-[#04261f]">تنسيق الصورة الشخصية</h3>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={normalizePhotoShape(state.photoShape) === 'circle'}
              onClick={() => onUpdateField('photoShape', 'circle')}
              className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                normalizePhotoShape(state.photoShape) === 'circle'
                  ? 'border-[#04261f] bg-[#04261f] text-white'
                  : 'border-[#d6d1c6] bg-white text-[#04261f] hover:bg-[#f4f2ed]'
              }`}
            >
              دائري
            </button>
            <button
              type="button"
              aria-pressed={normalizePhotoShape(state.photoShape) === 'square'}
              onClick={() => onUpdateField('photoShape', 'square')}
              className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                normalizePhotoShape(state.photoShape) === 'square'
                  ? 'border-[#04261f] bg-[#04261f] text-white'
                  : 'border-[#d6d1c6] bg-white text-[#04261f] hover:bg-[#f4f2ed]'
              }`}
            >
              مربع
            </button>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="designPhotoSizeSlider" className="text-xs font-semibold text-[#3d4f4b]">
                حجم الصورة
              </label>
              <span className="text-xs font-bold text-[#04261f] tabular-nums">
                {clampPhotoSize(state.photoSize)}px
              </span>
            </div>
            <input
              id="designPhotoSizeSlider"
              type="range"
              min={MIN_PHOTO_SIZE}
              max={MAX_PHOTO_SIZE}
              step={2}
              value={clampPhotoSize(state.photoSize)}
              onChange={(e) => onUpdateField('photoSize', Number.parseInt(e.target.value, 10))}
              className="w-full accent-[#9c855c] h-2 cursor-pointer"
            />
          </div>
        </section>
      )}

      {/* الإطار وتنسيق العناوين */}
      <section className="pt-5 border-t border-[#e5e1d8] space-y-4">
        <h3 className="text-sm font-bold text-[#04261f]">الإطار وتنسيق العناوين</h3>

        <label className="flex items-center justify-between gap-3 min-h-[44px] cursor-pointer">
          <span className="text-sm font-semibold text-[#04261f]">إظهار الإطار الداخلي للسيرة</span>
          <input
            type="checkbox"
            checked={state.showFrame}
            onChange={(e) => onUpdateField('showFrame', e.target.checked)}
            className="w-5 h-5 accent-[#04261f] cursor-pointer"
          />
        </label>

        {/* تعبئة العناوين */}
        <div className="space-y-3 pt-2 border-t border-dashed border-[#d6d1c6]">
          <label className="flex items-center justify-between gap-3 min-h-[44px] cursor-pointer">
            <span className="text-sm font-semibold text-[#04261f]">تعبئة العناوين بلون (مستطيل حاد)</span>
            <input
              type="checkbox"
              checked={state.headingFillEnabled}
              onChange={(e) => onUpdateField('headingFillEnabled', e.target.checked)}
              className="w-5 h-5 accent-[#04261f] cursor-pointer"
            />
          </label>

          {state.headingFillEnabled && (
            <div className="rounded-xl bg-[#f9f7f2] p-3 space-y-3 border border-[#e5e1d8]">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="headingFillColorPicker" className="block text-xs font-semibold text-[#3d4f4b] mb-1">
                    لون التعبئة
                  </label>
                  <input
                    id="headingFillColorPicker"
                    type="color"
                    value={state.headingFillColor}
                    onChange={(e) => onUpdateField('headingFillColor', e.target.value)}
                    className="w-full h-10 rounded-lg border border-[#d6d1c6] bg-white p-1 cursor-pointer"
                  />
                </div>
                <div>
                  <label htmlFor="headingTextColorPicker" className="block text-xs font-semibold text-[#3d4f4b] mb-1">
                    لون نص العنوان
                  </label>
                  <input
                    id="headingTextColorPicker"
                    type="color"
                    value={state.headingTextColor}
                    onChange={(e) => onUpdateField('headingTextColor', e.target.value)}
                    className="w-full h-10 rounded-lg border border-[#d6d1c6] bg-white p-1 cursor-pointer"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="headingFillOpacitySlider" className="text-xs font-semibold text-[#3d4f4b]">
                    شفافية التعبئة
                  </label>
                  <span className="text-xs font-bold text-[#04261f] tabular-nums">
                    {Math.round(state.headingFillOpacity * 100)}%
                  </span>
                </div>
                <input
                  id="headingFillOpacitySlider"
                  type="range"
                  min={0.05}
                  max={1}
                  step={0.05}
                  value={state.headingFillOpacity}
                  onChange={(e) =>
                    onUpdateField('headingFillOpacity', Number.parseFloat(e.target.value))
                  }
                  className="w-full accent-[#9c855c] h-2 cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>

        {/* ظل العناوين */}
        <div className="space-y-3 pt-2 border-t border-dashed border-[#d6d1c6]">
          <label className="flex items-center justify-between gap-3 min-h-[44px] cursor-pointer">
            <span className="text-sm font-semibold text-[#04261f]">إضافة ظل للعناوين</span>
            <input
              type="checkbox"
              checked={state.headingShadowEnabled}
              onChange={(e) => onUpdateField('headingShadowEnabled', e.target.checked)}
              className="w-5 h-5 accent-[#04261f] cursor-pointer"
            />
          </label>

          {state.headingShadowEnabled && (
            <div className="rounded-xl bg-[#f9f7f2] p-3 space-y-3 border border-[#e5e1d8]">
              <div>
                <label htmlFor="shadowColorPicker" className="block text-xs font-semibold text-[#3d4f4b] mb-1">
                  لون الظل
                </label>
                <input
                  id="shadowColorPicker"
                  type="color"
                  value={state.headingShadowColor}
                  onChange={(e) => onUpdateField('headingShadowColor', e.target.value)}
                  className="w-full h-10 rounded-lg border border-[#d6d1c6] bg-white p-1 cursor-pointer"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="shadowOpacitySlider" className="text-xs font-semibold text-[#3d4f4b]">
                    شفافية الظل
                  </label>
                  <span className="text-xs font-bold text-[#04261f] tabular-nums">
                    {Math.round(state.headingShadowOpacity * 100)}%
                  </span>
                </div>
                <input
                  id="shadowOpacitySlider"
                  type="range"
                  min={0.05}
                  max={1}
                  step={0.05}
                  value={state.headingShadowOpacity}
                  onChange={(e) =>
                    onUpdateField('headingShadowOpacity', Number.parseFloat(e.target.value))
                  }
                  className="w-full accent-[#9c855c] h-2 cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>

        {/* لون الخط تحت العناوين */}
        <div className="pt-2 border-t border-dashed border-[#d6d1c6]">
          <span className="block text-xs font-semibold text-[#3d4f4b] mb-2">
            لون الخط الغامق تحت العناوين
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onUpdateField('underlineColor', activeTheme.primary)}
              style={
                state.underlineColor === activeTheme.primary
                  ? { backgroundColor: activeTheme.primary, borderColor: activeTheme.primary }
                  : undefined
              }
              className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                state.underlineColor === activeTheme.primary
                  ? 'text-white'
                  : 'border-[#d6d1c6] bg-white text-[#04261f] hover:bg-[#f4f2ed]'
              }`}
            >
              {activeTheme.primaryLabelAr}
            </button>
            <button
              type="button"
              onClick={() => onUpdateField('underlineColor', activeTheme.accent)}
              style={
                state.underlineColor === activeTheme.accent
                  ? { backgroundColor: activeTheme.accent, borderColor: activeTheme.accent }
                  : undefined
              }
              className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                state.underlineColor === activeTheme.accent
                  ? 'text-white'
                  : 'border-[#d6d1c6] bg-white text-[#04261f] hover:bg-[#f4f2ed]'
              }`}
            >
              {activeTheme.accentLabelAr}
            </button>
          </div>
        </div>
      </section>

      {/* ترتيب الأقسام */}
      <section className="pt-5 border-t border-[#e5e1d8] space-y-4">
        {isSingleCol ? (
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h3 className="text-sm font-bold text-[#04261f]">ترتيب الأقسام (عمود واحد)</h3>
              {activeLayout === 'executive-banner' && (
                <span className="text-[11px] text-[#52615d]">التواصل ثابت بالترويسة</span>
              )}
            </div>
            <div className="space-y-2">
              {(() => {
                const visibleItems = state.singleOrder
                  .map((secKey, rawIdx) => ({ secKey, rawIdx }))
                  .filter(
                    (entry) => !(activeLayout === 'executive-banner' && entry.secKey === 'contact')
                  );
                return visibleItems.map(({ secKey, rawIdx }, vIdx) => {
                  const moveVisible = (dir: -1 | 1) => {
                    const targetEntry = visibleItems[vIdx + dir];
                    if (!targetEntry) return;
                    if (Math.abs(targetEntry.rawIdx - rawIdx) === 1) {
                      onMoveSectionOrder('single', rawIdx, dir);
                      return;
                    }
                    const nextOrder = [...state.singleOrder];
                    const temp = nextOrder[rawIdx];
                    nextOrder[rawIdx] = nextOrder[targetEntry.rawIdx];
                    nextOrder[targetEntry.rawIdx] = temp;
                    onUpdateField('singleOrder', nextOrder);
                  };
                  return (
                    <div
                      key={`single-${secKey}`}
                      className="flex items-center justify-between rounded-xl border border-[#dedad0] bg-white px-3 py-2"
                    >
                      <span className="text-xs font-bold text-[#04261f]">{BLOCK_NAMES_AR[secKey]}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveVisible(-1)}
                          disabled={vIdx === 0}
                          aria-label={`رفع قسم ${BLOCK_NAMES_AR[secKey]} لأعلى`}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-[#d6d1c6] bg-[#f9f7f2] text-[#04261f] disabled:opacity-40"
                        >
                          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveVisible(1)}
                          disabled={vIdx === visibleItems.length - 1}
                          aria-label={`إنزال قسم ${BLOCK_NAMES_AR[secKey]} لأسفل`}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-[#d6d1c6] bg-[#f9f7f2] text-[#04261f] disabled:opacity-40"
                        >
                          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        ) : (
          <>
            <div>
              <h3 className="text-sm font-bold text-[#04261f] mb-2">ترتيب الأقسام في العمود الأيمن</h3>
              <div className="space-y-2">
                {state.rightOrder.map((secKey, idx) => (
                  <div
                    key={`right-${secKey}`}
                    className="flex items-center justify-between rounded-xl border border-[#dedad0] bg-white px-3 py-2"
                  >
                    <span className="text-xs font-bold text-[#04261f]">{BLOCK_NAMES_AR[secKey]}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onMoveSectionOrder('right', idx, -1)}
                        disabled={idx === 0}
                        aria-label={`رفع قسم ${BLOCK_NAMES_AR[secKey]} لأعلى`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-[#d6d1c6] bg-[#f9f7f2] text-[#04261f] disabled:opacity-40"
                      >
                        <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveSectionOrder('right', idx, 1)}
                        disabled={idx === state.rightOrder.length - 1}
                        aria-label={`إنزال قسم ${BLOCK_NAMES_AR[secKey]} لأسفل`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-[#d6d1c6] bg-[#f9f7f2] text-[#04261f] disabled:opacity-40"
                      >
                        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#04261f] mb-2">ترتيب الأقسام في العمود الأيسر</h3>
              <div className="space-y-2">
                {state.leftOrder.map((secKey, idx) => (
                  <div
                    key={`left-${secKey}`}
                    className="flex items-center justify-between rounded-xl border border-[#dedad0] bg-white px-3 py-2"
                  >
                    <span className="text-xs font-bold text-[#04261f]">{BLOCK_NAMES_AR[secKey]}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onMoveSectionOrder('left', idx, -1)}
                        disabled={idx === 0}
                        aria-label={`رفع قسم ${BLOCK_NAMES_AR[secKey]} لأعلى`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-[#d6d1c6] bg-[#f9f7f2] text-[#04261f] disabled:opacity-40"
                      >
                        <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveSectionOrder('left', idx, 1)}
                        disabled={idx === state.leftOrder.length - 1}
                        aria-label={`إنزال قسم ${BLOCK_NAMES_AR[secKey]} لأسفل`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-[#d6d1c6] bg-[#f9f7f2] text-[#04261f] disabled:opacity-40"
                      >
                        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

interface AndroidExportPanelProps {
  isExportingPdf: boolean;
  isExportingPng: boolean;
  onDownloadPdf: () => void;
  onDownloadPng: () => void;
}

export const AndroidExportPanel: React.FC<AndroidExportPanelProps> = ({
  isExportingPdf,
  isExportingPng,
  onDownloadPdf,
  onDownloadPng,
}) => {
  const [selectedFile, setSelectedFile] = useState<'kt' | 'manifest' | 'gradle' | 'workflow'>('kt');
  const [copied, setCopied] = useState(false);
  const [zipDownloaded, setZipDownloaded] = useState(false);
  const [isDownloadingWebZip, setIsDownloadingWebZip] = useState(false);
  const [webZipDownloaded, setWebZipDownloaded] = useState(false);

  const currentUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${import.meta.env.BASE_URL}`
      : '';
  const entries = useMemo(() => buildAndroidStudioEntries(currentUrl), [currentUrl]);

  const findEntry = (path: string) =>
    (entries.find((e) => e.path === path)?.content as string) || '';

  const fileContents = {
    kt: {
      filename: 'MainActivity.kt',
      content: findEntry('app/src/main/java/com/royalcv/designer/MainActivity.kt'),
    },
    manifest: {
      filename: 'AndroidManifest.xml',
      content: findEntry('app/src/main/AndroidManifest.xml'),
    },
    gradle: {
      filename: 'build.gradle.kts',
      content: findEntry('app/build.gradle.kts'),
    },
    workflow: {
      filename: 'build-apk.yml',
      content: findEntry('.github/workflows/build-apk.yml'),
    },
  }[selectedFile];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fileContents.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadAndroidZip = () => {
    const zipBytes = createAndroidProjectZip(currentUrl);
    const buffer = zipBytes.buffer.slice(
      zipBytes.byteOffset,
      zipBytes.byteOffset + zipBytes.byteLength
    ) as ArrayBuffer;
    const blob = new Blob([buffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'RoyalCV_Android_Project.zip';
    link.click();
    URL.revokeObjectURL(url);
    setZipDownloaded(true);
    window.setTimeout(() => setZipDownloaded(false), 2500);
  };

  const handleDownloadWebZip = async () => {
    setIsDownloadingWebZip(true);
    try {
      const { createWebProjectZip } = await import('../utils/webProjectBundle');
      const zipBytes = await createWebProjectZip();
      const buffer = zipBytes.buffer.slice(
        zipBytes.byteOffset,
        zipBytes.byteOffset + zipBytes.byteLength
      ) as ArrayBuffer;
      const blob = new Blob([buffer], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'RoyalCV_Web_Project.zip';
      link.click();
      URL.revokeObjectURL(url);
      setWebZipDownloaded(true);
      window.setTimeout(() => setWebZipDownloaded(false), 2500);
    } finally {
      setIsDownloadingWebZip(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-3 border-b border-[#e5e1d8]">
        <h2 className="text-base font-bold text-[#04261f]">التصدير وبناء APK لأندرويد</h2>
      </div>

      {/* تنزيل حزمة مشروع أندرويد APK */}
      <section className="space-y-3 rounded-2xl bg-[#f9f7f2] border border-[#9c855c]/45 p-4">
        <div className="flex items-center gap-3">
          <img
            src={`${import.meta.env.BASE_URL}icon.svg`}
            alt="أيقونة التطبيق على شكل CV"
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-2xl border border-[#9c855c]/60 shadow-xs shrink-0 bg-[#04261f]"
          />
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-[#04261f]">حزمة مشروع APK مع أيقونة CV</h3>
            <p className="text-xs text-[#52615d] mt-0.5">
              تتضمن الحزمة أيقونة التطبيق على شكل CV لملف APK وتطبيق الهاتف.
            </p>
          </div>
        </div>
        <p className="text-xs text-[#3d4f4b] leading-relaxed">
          لأن التجميع الفعلي لملف <span className="font-code">.apk</span> يتطلب Android SDK غير
          متوفر داخل المتصفح، جهزنا لك حزمة أندرويد كاملة تحتوي على كود التطبيق مدمجاً للعمل دون
          إنترنت مع <span className="font-code">MainActivity.kt</span> وأيقونات{' '}
          <span className="font-code">ic_launcher</span> وملفات Gradle وملف بناء سحابي تلقائي لـ
          GitHub Actions.
        </p>

        <button
          type="button"
          onClick={handleDownloadAndroidZip}
          className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#04261f] px-4 py-3 text-sm font-bold text-white hover:bg-[#073a30] transition-colors"
        >
          <FolderArchive className="w-4 h-4 text-[#9c855c]" aria-hidden="true" />
          <span>
            {zipDownloaded
              ? 'تم تنزيل RoyalCV_Android_Project.zip'
              : 'تنزيل مشروع أندرويد APK الكامل (.zip)'}
          </span>
        </button>

        <ol className="text-xs text-[#52615d] space-y-1.5 list-decimal pr-4 leading-relaxed pt-1">
          <li>
            <strong>بدون تثبيت برامج:</strong> ارفع ملفات الـ ZIP إلى مستودع GitHub وشغّل{' '}
            <span className="font-code">Build Android APK</span> من تبويب Actions لتنزيل{' '}
            <span className="font-code">app-debug.apk</span> جاهزاً.
          </li>
          <li>
            <strong>أو عبر Android Studio:</strong> افتح المجلد ثم اختر{' '}
            <span className="font-code">Build &gt; Build APK(s)</span>.
          </li>
        </ol>
      </section>

      {/* تنزيل كود مشروع الويب الكامل ZIP */}
      <section className="pt-5 border-t border-[#e5e1d8] space-y-3" aria-label="تنزيل كود مشروع الويب">
        <h3 className="text-sm font-bold text-[#04261f]">كود مشروع الويب الكامل (.zip)</h3>
        <p className="text-xs text-[#52615d] leading-relaxed">
          نزّل جميع ملفات المشروع المصدري (React + Vite + Tailwind + PWA) لتشغيله محلياً أو استضافته على Vercel أو Netlify أو GitHub Pages.
        </p>
        <button
          type="button"
          disabled={isDownloadingWebZip}
          onClick={handleDownloadWebZip}
          className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl border border-[#9c855c] bg-[#f9f7f2] px-4 py-2.5 text-sm font-bold text-[#04261f] hover:bg-[#efe9dc] disabled:opacity-60 transition-colors"
        >
          <FolderArchive className="w-4 h-4 text-[#9c855c]" aria-hidden="true" />
          <span>
            {isDownloadingWebZip
              ? 'جاري تجهيز ملف ZIP...'
              : webZipDownloaded
              ? 'تم تنزيل RoyalCV_Web_Project.zip'
              : 'تنزيل مشروع الويب الكامل (.zip)'}
          </span>
        </button>
      </section>

      {/* تثبيت مباشر على أندرويد (PWA) */}
      <section className="pt-5 border-t border-[#e5e1d8] space-y-3">
        <h3 className="text-sm font-bold text-[#04261f]">تثبيت مباشر على هاتفك الآن (WebAPK)</h3>
        <p className="text-xs text-[#52615d] leading-relaxed">
          يمكنك أيضاً تثبيت التطبيق فوراً على هاتف أندرويد من متصفح Chrome أو استخدام رابط التطبيق
          المنشور في موقع <span className="font-code">pwabuilder.com</span> لاستخراج APK موقّع.
        </p>
        <PWAInstallButton variant="card" />
      </section>

      {/* تصدير السيرة */}
      <section className="pt-5 border-t border-[#e5e1d8] space-y-3">
        <h3 className="text-sm font-bold text-[#04261f]">تصدير السيرة الذاتية</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            disabled={isExportingPdf}
            onClick={onDownloadPdf}
            className="min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#04261f] px-4 py-3 text-sm font-bold text-white hover:bg-[#073a30] disabled:opacity-60 transition-colors"
          >
            <FileDown className="w-4 h-4 text-[#9c855c]" aria-hidden="true" />
            <span>{isExportingPdf ? 'جاري إنشاء PDF...' : 'حفظ كـ PDF'}</span>
          </button>
          <button
            type="button"
            disabled={isExportingPng}
            onClick={onDownloadPng}
            className="min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#9c855c] px-4 py-3 text-sm font-bold text-white hover:bg-[#87724d] disabled:opacity-60 transition-colors"
          >
            <ImageDown className="w-4 h-4 text-white" aria-hidden="true" />
            <span>{isExportingPng ? 'جاري تجهيز الصورة...' : 'حفظ كصورة PNG'}</span>
          </button>
        </div>
      </section>

      {/* استعراض ملفات مشروع Android Studio */}
      <section className="pt-5 border-t border-[#e5e1d8] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#04261f]">معاينة ملفات مشروع أندرويد</h3>
          <FileCode2 className="w-4 h-4 text-[#9c855c]" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-xl bg-[#ece8df]">
          <button
            type="button"
            onClick={() => setSelectedFile('kt')}
            className={`min-h-[38px] rounded-lg px-2 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
              selectedFile === 'kt'
                ? 'bg-white text-[#04261f] shadow-xs'
                : 'text-[#52615d] hover:text-[#04261f]'
            }`}
          >
            MainActivity.kt
          </button>
          <button
            type="button"
            onClick={() => setSelectedFile('manifest')}
            className={`min-h-[38px] rounded-lg px-2 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
              selectedFile === 'manifest'
                ? 'bg-white text-[#04261f] shadow-xs'
                : 'text-[#52615d] hover:text-[#04261f]'
            }`}
          >
            Manifest.xml
          </button>
          <button
            type="button"
            onClick={() => setSelectedFile('gradle')}
            className={`min-h-[38px] rounded-lg px-2 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
              selectedFile === 'gradle'
                ? 'bg-white text-[#04261f] shadow-xs'
                : 'text-[#52615d] hover:text-[#04261f]'
            }`}
          >
            build.gradle
          </button>
          <button
            type="button"
            onClick={() => setSelectedFile('workflow')}
            className={`min-h-[38px] rounded-lg px-2 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
              selectedFile === 'workflow'
                ? 'bg-white text-[#04261f] shadow-xs'
                : 'text-[#52615d] hover:text-[#04261f]'
            }`}
          >
            GitHub APK
          </button>
        </div>

        <div className="rounded-xl border border-[#d6d1c6] bg-[#16221f] text-[#f9f7f2] overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 border-b border-white/10">
            <span className="font-code text-xs text-[#d7c6a3]">{fileContents.filename}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[32px] flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/20"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadFile(fileContents.filename, fileContents.content)}
                className="min-h-[32px] flex items-center gap-1 rounded-md bg-[#9c855c] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#87724d]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تنزيل</span>
              </button>
            </div>
          </div>
          <pre
            dir="ltr"
            className="font-code text-[11px] leading-relaxed p-3 max-h-52 overflow-auto text-left text-[#e6e2d8]"
          >
            <code>{fileContents.content}</code>
          </pre>
        </div>
      </section>
    </div>
  );
};
