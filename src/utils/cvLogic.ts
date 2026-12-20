import type {
  AnySectionKey,
  CVColorTheme,
  CVColorThemeId,
  CVFieldHelpKey,
  CVFieldHelpTip,
  CVFontFamilyId,
  CVFontFamilyMeta,
  CVItem,
  CVLayoutTemplateId,
  CVLayoutTemplateMeta,
  CVPhotoShape,
  CVState,
  FontSectionKey,
  FontSizesMap,
  LeftSectionKey,
  RightSectionKey,
} from '../types/cv';

export const STORAGE_KEY = 'royal_cv_v7';
export const DEFAULT_PHOTO_SIZE = 104;
export const MIN_PHOTO_SIZE = 72;
export const MAX_PHOTO_SIZE = 152;

export const DEFAULT_COLOR_THEME_ID: CVColorThemeId = 'royal-green';
export const DEFAULT_LAYOUT_TEMPLATE_ID: CVLayoutTemplateId = 'classic-two-col';
export const DEFAULT_FONT_FAMILY_ID: CVFontFamilyId = 'cairo';

export const CV_FONT_FAMILIES: CVFontFamilyMeta[] = [
  {
    id: 'cairo',
    nameAr: 'خط كايرو القياسي (افتراضي)',
    cssValue: "'Cairo', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
  {
    id: 'formal',
    nameAr: 'خط رسمي احترافي (IBM Plex)',
    cssValue: "'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, sans-serif",
  },
  {
    id: 'modern',
    nameAr: 'خط عصري أنيق (Tajawal)',
    cssValue: "'Tajawal', 'Segoe UI', Tahoma, sans-serif",
  },
  {
    id: 'classic',
    nameAr: 'خط كلاسيكي فاخر (Amiri)',
    cssValue: "'Amiri', 'Traditional Arabic', Georgia, serif",
  },
  {
    id: 'kufi',
    nameAr: 'خط كوفي هندسي (Noto Kufi)',
    cssValue: "'Noto Kufi Arabic', 'Cairo', sans-serif",
  },
];

export function getCVFontFamily(fontId?: string | null): CVFontFamilyMeta {
  return CV_FONT_FAMILIES.find((f) => f.id === fontId) || CV_FONT_FAMILIES[0];
}

export function normalizeFontFamily(fontId?: string | null): CVFontFamilyId {
  return getCVFontFamily(fontId).id;
}

export const CV_LAYOUT_TEMPLATES: CVLayoutTemplateMeta[] = [
  {
    id: 'classic-two-col',
    nameAr: 'عمودان ملكي',
    structureLabelAr: 'افتراضي · عمودان',
    isSingleColumn: false,
  },
  {
    id: 'single-column',
    nameAr: 'عمود واحد',
    structureLabelAr: 'عمود واحد',
    isSingleColumn: true,
  },
  {
    id: 'modern-sidebar',
    nameAr: 'شريط جانبي',
    structureLabelAr: 'عمودان ملون',
    isSingleColumn: false,
  },
  {
    id: 'executive-banner',
    nameAr: 'ترويسة تنفيذية',
    structureLabelAr: 'عمود واحد',
    isSingleColumn: true,
  },
];

export function getCVLayoutTemplate(templateId?: string | null): CVLayoutTemplateMeta {
  return (
    CV_LAYOUT_TEMPLATES.find((tpl) => tpl.id === templateId) || CV_LAYOUT_TEMPLATES[0]
  );
}

export function normalizeLayoutTemplate(templateId?: string | null): CVLayoutTemplateId {
  return getCVLayoutTemplate(templateId).id;
}

export function isSingleColumnLayout(templateId?: string | null): boolean {
  return getCVLayoutTemplate(templateId).isSingleColumn;
}

export const CV_COLOR_THEMES: CVColorTheme[] = [
  {
    id: 'royal-green',
    nameAr: 'الهوية الملكية',
    primaryLabelAr: 'أخضر داكن',
    accentLabelAr: 'ذهبي مطفي',
    primary: '#04261f',
    accent: '#9c855c',
    paperBg: '#f9f7f2',
    textDark: '#04261f',
    textMuted: '#3d4f4b',
    headingOnFill: '#f9f7f2',
  },
  {
    id: 'classic-blue',
    nameAr: 'الأزرق الكلاسيكي',
    primaryLabelAr: 'أزرق كحلي',
    accentLabelAr: 'أزرق سماوي هادئ',
    primary: '#163a5f',
    accent: '#3b76a8',
    paperBg: '#f8fafc',
    textDark: '#102a43',
    textMuted: '#486581',
    headingOnFill: '#ffffff',
  },
  {
    id: 'elegant-gray',
    nameAr: 'الرمادي الأنيق',
    primaryLabelAr: 'رمادي فحمي',
    accentLabelAr: 'رمادي فضي',
    primary: '#272b30',
    accent: '#6b7280',
    paperBg: '#fafafa',
    textDark: '#1f2937',
    textMuted: '#4b5563',
    headingOnFill: '#ffffff',
  },
  {
    id: 'modern-purple',
    nameAr: 'البنفسجي العصري',
    primaryLabelAr: 'بنفسجي ملكي',
    accentLabelAr: 'أرجواني هادئ',
    primary: '#3f225f',
    accent: '#7c55a8',
    paperBg: '#faf8fc',
    textDark: '#26143b',
    textMuted: '#5b4b70',
    headingOnFill: '#ffffff',
  },
];

export function getCVColorTheme(themeId?: string | null): CVColorTheme {
  return (
    CV_COLOR_THEMES.find((theme) => theme.id === themeId) || CV_COLOR_THEMES[0]
  );
}

export function getNextCVColorThemeId(currentId?: string | null): CVColorThemeId {
  const idx = CV_COLOR_THEMES.findIndex((theme) => theme.id === currentId);
  const nextIndex = idx === -1 ? 1 : (idx + 1) % CV_COLOR_THEMES.length;
  return CV_COLOR_THEMES[nextIndex].id;
}

export function applyCVTheme(state: CVState, themeId: CVColorThemeId): CVState {
  const theme = getCVColorTheme(themeId);
  return {
    ...state,
    colorTheme: theme.id,
    headingFillColor: theme.primary,
    headingTextColor: theme.headingOnFill,
    headingShadowColor: theme.accent,
    underlineColor: theme.primary,
  };
}

export const DEFAULT_FONT_SIZES: FontSizesMap = {
  name: 38,
  headings: 17,
  about: 14,
  contact: 13,
  edu: 13.5,
  exp: 13.5,
  course: 14,
  skills: 13,
};

export const SECTION_LABELS_AR: Record<FontSectionKey, string> = {
  name: 'الاسم',
  headings: 'عناوين الأقسام الرئيسية',
  about: 'نبذة عني',
  contact: 'معلومات التواصل',
  edu: 'التعليم',
  exp: 'الخبرات العملية',
  course: 'الدورات التدريبية',
  skills: 'المهارات',
};

export const BLOCK_NAMES_AR: Record<RightSectionKey | LeftSectionKey, string> = {
  contact: 'معلومات التواصل',
  edu: 'التعليم',
  skills: 'المهارات',
  about: 'نبذة عني',
  exp: 'الخبرات العملية',
  course: 'الدورات التدريبية',
};

export const CV_FIELD_HELP_TIPS: Record<CVFieldHelpKey, CVFieldHelpTip> = {
  fullName: {
    key: 'fullName',
    titleAr: 'نصيحة كتابة الاسم',
    tipAr:
      'اكتب اسمك الثنائي أو الثلاثي بوضوح دون ألقاب رسمية طويلة، ويمكنك إضافة مسماك التخصصي بعده مثل: «أحمد المنصور — مطور برمجيات».',
  },
  about: {
    key: 'about',
    titleAr: 'كيف تكتب نبذة احترافية؟',
    tipAr:
      'لخّص مسيرتك في 2–3 أسطر: التخصص + سنوات الخبرة + أبرز مجال تتقنه + القيمة التي تضيفها للفريق (مثال: مهندس برمجيات بخبرة 6 سنوات في تطوير تطبيقات الويب عالية الأداء).',
  },
  contact: {
    key: 'contact',
    titleAr: 'نصائح معلومات التواصل',
    tipAr:
      'استخدم بريداً إلكترونياً مهنياً باسمك، وأضف رمز الدولة أمام رقم الهاتف (مثل +966)، واكتفِ بكتابة المدينة والدولة في حقل الموقع.',
  },
  edu: {
    key: 'edu',
    titleAr: 'تنسيق المؤهلات العلمية',
    tipAr:
      'ابدأ بأعلى درجة علمية حصلت عليها، واكتب اسم التخصص كاملاً والجامعة وسنة التخرج (أو سنة التخرج المتوقعة).',
  },
  exp: {
    key: 'exp',
    titleAr: 'ترتيب الخبرات العملية',
    tipAr:
      'رتّب خبراتك من الأحدث إلى الأقدم، واذكر المسمى الوظيفي الدقيق واسم الجهة والفترة الزمنية بوضوح.',
  },
  expDesc: {
    key: 'expDesc',
    titleAr: 'سرّ كتابة الوصف الوظيفي الجذاب',
    tipAr:
      'بدلاً من سرد المهام الروتينية، ابدأ بأفعال إنجاز قوية (طوّرت، قدت، حسّنت، أنجزت) مع ذكر أرقام أو نسب مئوية مثل: «قيادة فريق من 4 مطورين ورفع سرعة النظام بنسبة 40%».',
  },
  course: {
    key: 'course',
    titleAr: 'اختيار الدورات التدريبية',
    tipAr:
      'ركّز على الدورات والشهادات المعتمدة المرتبطة مباشرةً بالوظيفة المطلوبة مع ذكر الجهة المانحة وسنة الحصول عليها.',
  },
  skills: {
    key: 'skills',
    titleAr: 'عرض المهارات باحترافية',
    tipAr:
      'اجمع بين المهارات التقنية (الأدوات واللغات والبرامج) والمهارات القيادية، واجعل كل مهارة مختصرة في 2–4 كلمات لسهولة المسح السريع.',
  },
};

export function getCVFieldHelpTip(key: CVFieldHelpKey): CVFieldHelpTip {
  return CV_FIELD_HELP_TIPS[key];
}

export const DEFAULT_RIGHT_ORDER: RightSectionKey[] = ['contact', 'edu', 'skills'];
export const DEFAULT_LEFT_ORDER: LeftSectionKey[] = ['about', 'exp', 'course'];
export const DEFAULT_SINGLE_ORDER: AnySectionKey[] = [
  'contact',
  'about',
  'exp',
  'edu',
  'course',
  'skills',
];

export function clampPhotoSize(size?: number | null): number {
  if (typeof size !== 'number' || !Number.isFinite(size)) {
    return DEFAULT_PHOTO_SIZE;
  }
  return Math.max(MIN_PHOTO_SIZE, Math.min(MAX_PHOTO_SIZE, Math.round(size)));
}

export function normalizePhotoShape(shape?: string | null): CVPhotoShape {
  return shape === 'square' ? 'square' : 'circle';
}

export function computeCenterSquareCrop(
  width: number,
  height: number
): { sx: number; sy: number; sSize: number } {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const sSize = Math.min(safeW, safeH);
  const sx = Math.floor((safeW - sSize) / 2);
  const sy = Math.floor((safeH - sSize) / 2);
  return { sx, sy, sSize };
}

export function createInitialCVState(): CVState {
  const defaultTheme = getCVColorTheme(DEFAULT_COLOR_THEME_ID);
  return {
    fullName: '',
    about: '',
    phone: '',
    email: '',
    telegram: '',
    location: '',
    photoUrl: '',
    photoShape: 'circle',
    photoSize: DEFAULT_PHOTO_SIZE,
    skillsList: [''],
    layoutTemplate: DEFAULT_LAYOUT_TEMPLATE_ID,
    rightOrder: [...DEFAULT_RIGHT_ORDER],
    leftOrder: [...DEFAULT_LEFT_ORDER],
    singleOrder: [...DEFAULT_SINGLE_ORDER],
    colorTheme: defaultTheme.id,
    fontFamily: DEFAULT_FONT_FAMILY_ID,
    showFrame: true,
    headingFillEnabled: false,
    headingFillColor: defaultTheme.primary,
    headingFillOpacity: 1,
    headingTextColor: defaultTheme.headingOnFill,
    headingShadowEnabled: false,
    headingShadowColor: defaultTheme.accent,
    headingShadowOpacity: 0.45,
    underlineColor: defaultTheme.primary,
    previewZoom: 1,
    fontSizes: { ...DEFAULT_FONT_SIZES },
    edu: [{ title: '', org: '', date: '' }],
    exp: [{ title: '', org: '', date: '', desc: '' }],
    course: [{ title: '', org: '', date: '' }],
  };
}

export function createSampleCVState(): CVState {
  return {
    ...createInitialCVState(),
    fullName: 'أحمد خالد المنصور',
    about:
      'مهندس برمجيات ومطور تطبيقات محمول بخبرة تتجاوز 6 سنوات في بناء الحلول الرقمية الحديثة وتجربة المستخدم العربية المتكاملة. شغوف بتحويل الأفكار إلى منتجات سريعة وعالية الموثوقية.',
    phone: '+966 50 123 4567',
    email: 'ahmed.mansour@example.com',
    telegram: '@ahmed_dev',
    location: 'الرياض، المملكة العربية السعودية',
    edu: [
      {
        title: 'بكالوريوس هندسة البرمجيات',
        org: 'جامعة الملك سعود',
        date: '2016 - 2020',
      },
    ],
    exp: [
      {
        title: 'مطور تطبيقات رئيسي',
        org: 'شركة آفاق التقنية',
        date: '2022 - الآن',
        desc: 'قيادة فريق تطوير الواجهات وتطبيقات الويب التقدمية وتحسين الأداء بنسبة 40%.',
      },
      {
        title: 'مهندس واجهات أمامية',
        org: 'استوديو بناء الرقمي',
        date: '2020 - 2022',
        desc: 'تصميم وبرمجة أنظمة إدارية ولوحات تحكم متجاوبة تدعم اللغة العربية بالكامل.',
      },
    ],
    course: [
      {
        title: 'إدارة المشاريع التقنية الاحترافية',
        org: 'أكاديمية التميز',
        date: '2024',
      },
      {
        title: 'بناء تطبيقات أندرويد الحديثة',
        org: 'مبادرة مطوري المستقبل',
        date: '2023',
      },
    ],
    skillsList: [
      'تطوير تطبيقات الويب التقدمية (PWA)',
      'هندسة واجهات المستخدم RTL',
      'إدارة الفرق التقنية والتخطيط',
      'TypeScript و React و Android WebView',
    ],
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = (hex || '#9c855c').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const r = Number.parseInt(full.slice(0, 2), 16) || 0;
  const g = Number.parseInt(full.slice(2, 4), 16) || 0;
  const b = Number.parseInt(full.slice(4, 6), 16) || 0;
  const clampedAlpha = Math.max(0, Math.min(1, Number.isFinite(alpha) ? alpha : 1));
  return `rgba(${r}, ${g}, ${b}, ${clampedAlpha})`;
}

export function formatTelegramHandle(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
}

export function reorderArray<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (index < 0 || index >= items.length || target < 0 || target >= items.length) {
    return [...items];
  }
  const next = [...items];
  const temp = next[index];
  next[index] = next[target];
  next[target] = temp;
  return next;
}

export function filterPopulatedItems(items: CVItem[]): CVItem[] {
  return (items || []).filter(
    (item) =>
      Boolean(item.title?.trim()) ||
      Boolean(item.org?.trim()) ||
      Boolean(item.date?.trim()) ||
      Boolean(item.desc?.trim())
  );
}

export function filterCleanSkills(skills: string[]): string[] {
  return (skills || []).map((s) => s.trim()).filter(Boolean);
}

export function sanitizeExportFilename(fullName: string, ext: 'pdf' | 'png'): string {
  const base = (fullName || '').trim().replace(/\s+/g, '_') || 'CV';
  return `${base}_CV.${ext}`;
}

export function getAutoMobileZoom(viewportWidth: number, stageWidth: number): number {
  const paperPxWidth = 794;
  if (viewportWidth < 1024 && stageWidth > 16) {
    const available = stageWidth - 16;
    return Math.max(0.36, Math.min(1, Number((available / paperPxWidth).toFixed(2))));
  }
  return 1;
}

export function computeCVPaperVars(state: CVState): Record<string, string> {
  const theme = getCVColorTheme(state.colorTheme);
  const fontMeta = getCVFontFamily(state.fontFamily);
  const fillBg = state.headingFillEnabled
    ? hexToRgba(state.headingFillColor || theme.primary, state.headingFillOpacity)
    : 'transparent';
  const fillColor = state.headingFillEnabled
    ? state.headingTextColor || theme.headingOnFill
    : theme.primary;
  const fillPadding = state.headingFillEnabled ? '7px 12px' : '0 0 6px 0';
  const underlineColor = state.underlineColor || theme.primary;
  const borderBottom = state.headingFillEnabled
    ? 'none'
    : `2.5px solid ${underlineColor}`;
  const shadow = state.headingShadowEnabled
    ? `0 2px 6px ${hexToRgba(state.headingShadowColor || theme.accent, state.headingShadowOpacity)}`
    : 'none';
  const photoSizePx = clampPhotoSize(state.photoSize);
  const photoRadius = normalizePhotoShape(state.photoShape) === 'square' ? '6px' : '50%';

  return {
    '--cv-font-family': fontMeta.cssValue,
    '--primary-green': theme.primary,
    '--accent-gold': theme.accent,
    '--paper-bg': theme.paperBg,
    '--text-dark': theme.textDark,
    '--text-muted': theme.textMuted,
    '--heading-on-fill': theme.headingOnFill,
    '--sidebar-soft-bg': hexToRgba(theme.primary, 0.05),
    '--sidebar-muted-text': hexToRgba(theme.headingOnFill, 0.85),
    '--sidebar-border-soft': hexToRgba(theme.accent, 0.4),
    '--divider-color': hexToRgba(theme.accent, 0.45),
    '--entry-border-color': hexToRgba(theme.accent, 0.35),
    '--paper-shadow': `0 12px 32px ${hexToRgba(theme.primary, 0.12)}`,
    '--underline-color': underlineColor,
    '--heading-shadow': shadow,
    '--heading-fill-bg': fillBg,
    '--heading-fill-color': fillColor,
    '--heading-fill-padding': fillPadding,
    '--heading-border-bottom': borderBottom,
    '--photo-size': `${photoSizePx}px`,
    '--photo-radius': photoRadius,
    '--fs-name': `${state.fontSizes.name}px`,
    '--fs-headings': `${state.fontSizes.headings}px`,
    '--fs-about': `${state.fontSizes.about}px`,
    '--fs-contact': `${state.fontSizes.contact}px`,
    '--fs-edu': `${state.fontSizes.edu}px`,
    '--fs-exp': `${state.fontSizes.exp}px`,
    '--fs-course': `${state.fontSizes.course}px`,
    '--fs-skills': `${state.fontSizes.skills}px`,
  };
}

export function mergeSavedCVState(rawJson: string | null): CVState {
  const base = createInitialCVState();
  if (!rawJson) return base;
  try {
    const parsed = JSON.parse(rawJson) as Partial<CVState>;
    const validTheme = getCVColorTheme(parsed.colorTheme).id;
    const validLayout = normalizeLayoutTemplate(parsed.layoutTemplate);
    const validFont = normalizeFontFamily(parsed.fontFamily);
    const validSingleOrder =
      Array.isArray(parsed.singleOrder) &&
      parsed.singleOrder.length === DEFAULT_SINGLE_ORDER.length &&
      DEFAULT_SINGLE_ORDER.every((key) => parsed.singleOrder?.includes(key))
        ? (parsed.singleOrder as AnySectionKey[])
        : base.singleOrder;
    return {
      ...base,
      ...parsed,
      layoutTemplate: validLayout,
      colorTheme: validTheme,
      fontFamily: validFont,
      photoUrl: typeof parsed.photoUrl === 'string' ? parsed.photoUrl : base.photoUrl,
      photoShape: normalizePhotoShape(parsed.photoShape),
      photoSize: clampPhotoSize(parsed.photoSize),
      fontSizes: {
        ...base.fontSizes,
        ...(parsed.fontSizes || {}),
      },
      rightOrder:
        Array.isArray(parsed.rightOrder) && parsed.rightOrder.length === 3
          ? parsed.rightOrder
          : base.rightOrder,
      leftOrder:
        Array.isArray(parsed.leftOrder) && parsed.leftOrder.length === 3
          ? parsed.leftOrder
          : base.leftOrder,
      singleOrder: validSingleOrder,
      skillsList: Array.isArray(parsed.skillsList) ? parsed.skillsList : base.skillsList,
      edu: Array.isArray(parsed.edu) ? parsed.edu : base.edu,
      exp: Array.isArray(parsed.exp) ? parsed.exp : base.exp,
      course: Array.isArray(parsed.course) ? parsed.course : base.course,
    };
  } catch {
    return base;
  }
}

export interface AndroidProjectFiles {
  mainActivityKt: string;
  androidManifestXml: string;
  capacitorConfigJson: string;
}

export function generateAndroidProjectFiles(appUrl?: string): AndroidProjectFiles {
  const safeUrl = appUrl || 'file:///android_asset/www/index.html';
  return {
    mainActivityKt: `package com.royalcv.designer

import android.Manifest
import android.annotation.SuppressLint
import android.content.ContentValues
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import java.io.File
import java.io.FileOutputStream

class MainActivity : AppCompatActivity() {
    private lateinit var webView: WebView
    private var filePathCallback: ValueCallback<Array<Uri>>? = null

    private val fileChooserLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val callback = filePathCallback ?: return@registerForActivityResult
        val uris = WebChromeClient.FileChooserParams.parseResult(result.resultCode, result.data)
        callback.onReceiveValue(uris)
        filePathCallback = null
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        webView = WebView(this)
        setContentView(webView)

        // Android 9 and older need a runtime permission to save into Downloads
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.WRITE_EXTERNAL_STORAGE)
                != PackageManager.PERMISSION_GRANTED
        ) {
            ActivityCompat.requestPermissions(
                this,
                arrayOf(Manifest.permission.WRITE_EXTERNAL_STORAGE),
                1001
            )
        }

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = true
            mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            useWideViewPort = true
            loadWithOverviewMode = true
        }

        webView.addJavascriptInterface(AndroidBridge(), "AndroidBridge")
        webView.webViewClient = WebViewClient()
        webView.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                webView: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                this@MainActivity.filePathCallback?.onReceiveValue(null)
                this@MainActivity.filePathCallback = filePathCallback
                return try {
                    val intent = fileChooserParams?.createIntent() ?: Intent(Intent.ACTION_GET_CONTENT).apply {
                        addCategory(Intent.CATEGORY_OPENABLE)
                        type = "image/*"
                    }
                    fileChooserLauncher.launch(intent)
                    true
                } catch (_: Exception) {
                    this@MainActivity.filePathCallback = null
                    false
                }
            }
        }
        webView.loadUrl("${safeUrl}")
    }

    inner class AndroidBridge {
        @JavascriptInterface
        fun saveBase64File(base64Data: String, fileName: String, mimeType: String) {
            try {
                val cleanBase64 = base64Data.substringAfter(",")
                val bytes = Base64.decode(cleanBase64, Base64.DEFAULT)

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    val values = ContentValues().apply {
                        put(MediaStore.Downloads.DISPLAY_NAME, fileName)
                        put(MediaStore.Downloads.MIME_TYPE, mimeType)
                        put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                    }
                    val uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                    uri?.let {
                        contentResolver.openOutputStream(it)?.use { out -> out.write(bytes) }
                    }
                } else {
                    val dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
                    val file = File(dir, fileName)
                    FileOutputStream(file).use { it.write(bytes) }
                }

                runOnUiThread {
                    Toast.makeText(this@MainActivity, "تم الحفظ في مجلد التنزيلات: $fileName", Toast.LENGTH_LONG).show()
                }
            } catch (e: Exception) {
                runOnUiThread {
                    Toast.makeText(this@MainActivity, "تعذر حفظ الملف: \${e.message}", Toast.LENGTH_LONG).show()
                }
            }
        }
    }

    override fun onBackPressed() {
        if (webView.canGoBack()) webView.goBack() else super.onBackPressed()
    }
}
`,
    androidManifestXml: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.royalcv.designer">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE"
        android:maxSdkVersion="28" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:label="مصمم السيرة الذاتية"
        android:supportsRtl="true"
        android:theme="@style/Theme.AppCompat.Light.NoActionBar">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:windowSoftInputMode="adjustResize"
            android:configChanges="orientation|screenSize|keyboardHidden">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
    capacitorConfigJson: `{
  "appId": "com.royalcv.designer",
  "appName": "مصمم السيرة الذاتية",
  "webDir": "dist",
  "server": {
    "androidScheme": "https"
  }
}
`,
  };
}
