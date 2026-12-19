export type FontSectionKey =
  | 'name'
  | 'headings'
  | 'about'
  | 'contact'
  | 'edu'
  | 'exp'
  | 'course'
  | 'skills';

export type RightSectionKey = 'contact' | 'edu' | 'skills';
export type LeftSectionKey = 'about' | 'exp' | 'course';
export type AnySectionKey = RightSectionKey | LeftSectionKey;

export interface CVItem {
  title: string;
  org: string;
  date: string;
  desc?: string;
}

export type FontSizesMap = Record<FontSectionKey, number>;

export type CVColorThemeId =
  | 'royal-green'
  | 'classic-blue'
  | 'elegant-gray'
  | 'modern-purple';

export interface CVColorTheme {
  id: CVColorThemeId;
  nameAr: string;
  primaryLabelAr: string;
  accentLabelAr: string;
  primary: string;
  accent: string;
  paperBg: string;
  textDark: string;
  textMuted: string;
  headingOnFill: string;
}

export type CVPhotoShape = 'circle' | 'square';

export type CVLayoutTemplateId =
  | 'classic-two-col'
  | 'single-column'
  | 'modern-sidebar'
  | 'executive-banner';

export interface CVLayoutTemplateMeta {
  id: CVLayoutTemplateId;
  nameAr: string;
  structureLabelAr: string;
  isSingleColumn: boolean;
}

export type CVFontFamilyId = 'cairo' | 'formal' | 'modern' | 'classic' | 'kufi';

export interface CVFontFamilyMeta {
  id: CVFontFamilyId;
  nameAr: string;
  cssValue: string;
}

export interface CVState {
  fullName: string;
  about: string;
  phone: string;
  email: string;
  telegram: string;
  location: string;
  photoUrl: string;
  photoShape: CVPhotoShape;
  photoSize: number;
  skillsList: string[];
  layoutTemplate: CVLayoutTemplateId;
  rightOrder: RightSectionKey[];
  leftOrder: LeftSectionKey[];
  singleOrder: AnySectionKey[];
  colorTheme: CVColorThemeId;
  fontFamily: CVFontFamilyId;
  showFrame: boolean;
  headingFillEnabled: boolean;
  headingFillColor: string;
  headingFillOpacity: number;
  headingTextColor: string;
  headingShadowEnabled: boolean;
  headingShadowColor: string;
  headingShadowOpacity: number;
  underlineColor: string;
  previewZoom: number;
  fontSizes: FontSizesMap;
  edu: CVItem[];
  exp: CVItem[];
  course: CVItem[];
}

export type MobileTab = 'data' | 'design' | 'preview' | 'android';
export type DesktopTab = 'data' | 'design' | 'android';

export type CVFieldHelpKey =
  | 'fullName'
  | 'about'
  | 'contact'
  | 'edu'
  | 'exp'
  | 'expDesc'
  | 'course'
  | 'skills';

export interface CVFieldHelpTip {
  key: CVFieldHelpKey;
  titleAr: string;
  tipAr: string;
}

