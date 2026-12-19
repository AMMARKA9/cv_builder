import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CV_COLOR_THEMES,
  CV_FIELD_HELP_TIPS,
  CV_FONT_FAMILIES,
  CV_LAYOUT_TEMPLATES,
  DEFAULT_COLOR_THEME_ID,
  DEFAULT_FONT_FAMILY_ID,
  DEFAULT_LAYOUT_TEMPLATE_ID,
  DEFAULT_PHOTO_SIZE,
  DEFAULT_SINGLE_ORDER,
  MAX_PHOTO_SIZE,
  MIN_PHOTO_SIZE,
  applyCVTheme,
  clampPhotoSize,
  computeCVPaperVars,
  computeCenterSquareCrop,
  createInitialCVState,
  createSampleCVState,
  filterCleanSkills,
  filterPopulatedItems,
  formatTelegramHandle,
  generateAndroidProjectFiles,
  getAutoMobileZoom,
  getCVColorTheme,
  getCVFieldHelpTip,
  getCVFontFamily,
  getNextCVColorThemeId,
  hexToRgba,
  isSingleColumnLayout,
  mergeSavedCVState,
  normalizeFontFamily,
  normalizeLayoutTemplate,
  normalizePhotoShape,
  reorderArray,
  sanitizeExportFilename,
} from './cvLogic';
import { buildStandaloneAndroidAssetHtml } from './androidProjectBundle';

test('hexToRgba converts 6-char and 3-char hex colors with clamped alpha', () => {
  assert.equal(hexToRgba('#04261f', 1), 'rgba(4, 38, 31, 1)');
  assert.equal(hexToRgba('#9c855c', 0.45), 'rgba(156, 133, 92, 0.45)');
  assert.equal(hexToRgba('#fff', 0.5), 'rgba(255, 255, 255, 0.5)');
  assert.equal(hexToRgba('#000000', 2), 'rgba(0, 0, 0, 1)');
});

test('formatTelegramHandle normalizes @ prefix safely', () => {
  assert.equal(formatTelegramHandle(''), '');
  assert.equal(formatTelegramHandle('   '), '');
  assert.equal(formatTelegramHandle('ahmed_dev'), '@ahmed_dev');
  assert.equal(formatTelegramHandle('@ahmed_dev'), '@ahmed_dev');
});

test('reorderArray swaps elements cleanly and respects bounds', () => {
  assert.deepEqual(reorderArray(['contact', 'edu', 'skills'], 0, 1), ['edu', 'contact', 'skills']);
  assert.deepEqual(reorderArray(['contact', 'edu', 'skills'], 2, 1), ['contact', 'edu', 'skills']);
  assert.deepEqual(reorderArray(['contact', 'edu', 'skills'], 0, -1), ['contact', 'edu', 'skills']);
  assert.deepEqual(reorderArray(['contact', 'edu', 'skills'], 2, -1), ['contact', 'skills', 'edu']);
});

test('filterPopulatedItems and filterCleanSkills discard empty rows', () => {
  const items = [
    { title: '', org: '', date: '' },
    { title: 'بكالوريوس', org: 'جامعة دمشق', date: '2022' },
    { title: '   ', org: '', date: '' },
  ];
  assert.equal(filterPopulatedItems(items).length, 1);
  assert.deepEqual(filterCleanSkills(['', '  React ', '  ']), ['React']);
});

test('sanitizeExportFilename uses fallback and underscores', () => {
  assert.equal(sanitizeExportFilename('', 'pdf'), 'CV_CV.pdf');
  assert.equal(sanitizeExportFilename('سارة أحمد', 'png'), 'سارة_أحمد_CV.png');
});

test('getAutoMobileZoom scales paper on narrow screens and stays 1 on desktop', () => {
  assert.equal(getAutoMobileZoom(1440, 900), 1);
  const mobileZoom = getAutoMobileZoom(390, 374);
  assert.ok(mobileZoom >= 0.36 && mobileZoom < 0.6);
});

test('computeCVPaperVars reflects heading fill, shadow, underline, and font sizes', () => {
  const state = createSampleCVState();
  state.headingFillEnabled = true;
  state.headingFillColor = '#04261f';
  state.headingFillOpacity = 0.8;
  state.headingShadowEnabled = true;
  state.fontSizes.name = 44;

  const vars = computeCVPaperVars(state);
  assert.equal(vars['--fs-name'], '44px');
  assert.equal(vars['--heading-fill-bg'], 'rgba(4, 38, 31, 0.8)');
  assert.equal(vars['--heading-border-bottom'], 'none');
  assert.ok(vars['--heading-shadow'].includes('rgba(156, 133, 92, 0.45)'));
});

test('default CV visual identity stays royal-green and supports preset color themes', () => {
  const initial = createInitialCVState();
  assert.equal(initial.colorTheme, DEFAULT_COLOR_THEME_ID);
  assert.equal(initial.colorTheme, 'royal-green');
  assert.equal(initial.underlineColor, '#04261f');

  const defaultVars = computeCVPaperVars(initial);
  assert.equal(defaultVars['--primary-green'], '#04261f');
  assert.equal(defaultVars['--accent-gold'], '#9c855c');
  assert.equal(defaultVars['--paper-bg'], '#f9f7f2');

  assert.deepEqual(
    CV_COLOR_THEMES.map((t) => t.id),
    ['royal-green', 'classic-blue', 'elegant-gray', 'modern-purple']
  );

  const blueState = applyCVTheme(createSampleCVState(), 'classic-blue');
  assert.equal(blueState.colorTheme, 'classic-blue');
  assert.equal(blueState.fullName, 'أحمد خالد المنصور');
  assert.equal(blueState.underlineColor, getCVColorTheme('classic-blue').primary);
  const blueVars = computeCVPaperVars(blueState);
  assert.equal(blueVars['--primary-green'], '#163a5f');
  assert.equal(blueVars['--text-dark'], '#102a43');
  assert.equal(blueVars['--heading-fill-color'], '#163a5f');

  assert.equal(getNextCVColorThemeId('royal-green'), 'classic-blue');
  assert.equal(getNextCVColorThemeId('classic-blue'), 'elegant-gray');
  assert.equal(getNextCVColorThemeId('elegant-gray'), 'modern-purple');
  assert.equal(getNextCVColorThemeId('modern-purple'), 'royal-green');
});

test('profile photo defaults are optional, clamp size, normalize shape, and center-crop squarely', () => {
  const initial = createInitialCVState();
  assert.equal(initial.photoUrl, '');
  assert.equal(initial.photoShape, 'circle');
  assert.equal(initial.photoSize, DEFAULT_PHOTO_SIZE);

  assert.equal(clampPhotoSize(undefined), DEFAULT_PHOTO_SIZE);
  assert.equal(clampPhotoSize(10), MIN_PHOTO_SIZE);
  assert.equal(clampPhotoSize(400), MAX_PHOTO_SIZE);
  assert.equal(clampPhotoSize(124.4), 124);

  assert.equal(normalizePhotoShape('square'), 'square');
  assert.equal(normalizePhotoShape('circle'), 'circle');
  assert.equal(normalizePhotoShape('hexagon'), 'circle');

  assert.deepEqual(computeCenterSquareCrop(800, 600), { sx: 100, sy: 0, sSize: 600 });
  assert.deepEqual(computeCenterSquareCrop(400, 700), { sx: 0, sy: 150, sSize: 400 });

  const styledState = createSampleCVState();
  styledState.photoShape = 'square';
  styledState.photoSize = 132;
  const vars = computeCVPaperVars(styledState);
  assert.equal(vars['--photo-size'], '132px');
  assert.equal(vars['--photo-radius'], '6px');
});

test('mergeSavedCVState recovers gracefully from malformed JSON and merges partial v7 saves', () => {
  const initial = createInitialCVState();
  assert.equal(initial.layoutTemplate, DEFAULT_LAYOUT_TEMPLATE_ID);
  assert.equal(initial.layoutTemplate, 'classic-two-col');
  assert.deepEqual(initial.singleOrder, DEFAULT_SINGLE_ORDER);

  assert.deepEqual(
    CV_LAYOUT_TEMPLATES.map((t) => t.id),
    ['classic-two-col', 'single-column', 'modern-sidebar', 'executive-banner']
  );

  assert.equal(normalizeLayoutTemplate(undefined), 'classic-two-col');
  assert.equal(normalizeLayoutTemplate('unknown'), 'classic-two-col');
  assert.equal(normalizeLayoutTemplate('single-column'), 'single-column');
  assert.equal(isSingleColumnLayout('classic-two-col'), false);
  assert.equal(isSingleColumnLayout('modern-sidebar'), false);
  assert.equal(isSingleColumnLayout('single-column'), true);
  assert.equal(isSingleColumnLayout('executive-banner'), true);

  const fallback = mergeSavedCVState('{bad-json');
  assert.equal(fallback.showFrame, true);
  assert.equal(fallback.colorTheme, 'royal-green');
  assert.equal(fallback.layoutTemplate, 'classic-two-col');
  assert.equal(fallback.photoUrl, '');
  assert.equal(fallback.photoShape, 'circle');

  const partial = mergeSavedCVState(
    JSON.stringify({
      fullName: 'ليلى حسن',
      fontSizes: { name: 42 },
      layoutTemplate: 'single-column',
      singleOrder: ['about', 'exp', 'edu', 'course', 'skills', 'contact'],
      colorTheme: 'modern-purple',
      photoUrl: 'data:image/jpeg;base64,abc',
      photoShape: 'square',
      photoSize: 136,
    })
  );
  assert.equal(partial.fullName, 'ليلى حسن');
  assert.equal(partial.layoutTemplate, 'single-column');
  assert.deepEqual(partial.singleOrder, ['about', 'exp', 'edu', 'course', 'skills', 'contact']);
  assert.equal(partial.colorTheme, 'modern-purple');
  assert.equal(partial.photoUrl, 'data:image/jpeg;base64,abc');
  assert.equal(partial.photoShape, 'square');
  assert.equal(partial.photoSize, 136);
  assert.equal(partial.fontSizes.name, 42);
  assert.equal(partial.fontSizes.headings, createInitialCVState().fontSizes.headings);

  const invalidTheme = mergeSavedCVState(
    JSON.stringify({
      colorTheme: 'unknown-theme',
      layoutTemplate: 'bad-layout',
      singleOrder: ['about'],
      photoShape: 'invalid',
      photoSize: 999,
    })
  );
  assert.equal(invalidTheme.colorTheme, 'royal-green');
  assert.equal(invalidTheme.layoutTemplate, 'classic-two-col');
  assert.deepEqual(invalidTheme.singleOrder, DEFAULT_SINGLE_ORDER);
  assert.equal(invalidTheme.photoShape, 'circle');
  assert.equal(invalidTheme.photoSize, MAX_PHOTO_SIZE);
});

test('generateAndroidProjectFiles and standalone APK HTML include bridge, photo picker, layouts, and color themes', () => {
  const files = generateAndroidProjectFiles('https://example.com');
  assert.ok(files.mainActivityKt.includes('AndroidBridge'));
  assert.ok(files.mainActivityKt.includes('onShowFileChooser'));
  assert.ok(files.mainActivityKt.includes('https://example.com'));
  assert.ok(files.androidManifestXml.includes('android:supportsRtl="true"'));
  assert.ok(files.androidManifestXml.includes('android.permission.CAMERA'));
  assert.ok(files.capacitorConfigJson.includes('com.royalcv.designer'));

  const html = buildStandaloneAndroidAssetHtml();
  assert.ok(html.includes('classic-blue'));
  assert.ok(html.includes('elegant-gray'));
  assert.ok(html.includes('modern-purple'));
  assert.ok(html.includes('single-column'));
  assert.ok(html.includes('modern-sidebar'));
  assert.ok(html.includes('executive-banner'));
  assert.ok(html.includes('selectLayoutTemplate'));
  assert.ok(html.includes('cycleColorTheme'));
  assert.ok(html.includes('handleAndroidPhotoFile'));
  assert.ok(html.includes('setPhotoShape'));
  assert.ok(html.includes('fontFamilySelect'));
  assert.ok(html.includes('selectFontFamily'));
});

test('CV font family selector defaults to cairo, updates --cv-font-family, and persists cleanly', () => {
  const initial = createInitialCVState();
  assert.equal(initial.fontFamily, DEFAULT_FONT_FAMILY_ID);
  assert.equal(initial.fontFamily, 'cairo');
  assert.deepEqual(
    CV_FONT_FAMILIES.map((f) => f.id),
    ['cairo', 'formal', 'modern', 'classic', 'kufi']
  );

  assert.equal(normalizeFontFamily(undefined), 'cairo');
  assert.equal(normalizeFontFamily('unknown-font'), 'cairo');
  assert.equal(normalizeFontFamily('classic'), 'classic');
  assert.ok(getCVFontFamily('formal').cssValue.includes('IBM Plex Sans Arabic'));
  assert.ok(getCVFontFamily('modern').cssValue.includes('Tajawal'));
  assert.ok(getCVFontFamily('classic').cssValue.includes('Amiri'));
  assert.ok(getCVFontFamily('kufi').cssValue.includes('Noto Kufi Arabic'));

  const classicState = { ...createSampleCVState(), fontFamily: 'classic' as const };
  const classicVars = computeCVPaperVars(classicState);
  assert.ok(classicVars['--cv-font-family'].includes('Amiri'));

  const formalState = { ...createSampleCVState(), fontFamily: 'formal' as const };
  const formalVars = computeCVPaperVars(formalState);
  assert.ok(formalVars['--cv-font-family'].includes('IBM Plex Sans Arabic'));

  const restored = mergeSavedCVState(JSON.stringify({ fontFamily: 'modern' }));
  assert.equal(restored.fontFamily, 'modern');

  const invalid = mergeSavedCVState(JSON.stringify({ fontFamily: 'comic-sans' }));
  assert.equal(invalid.fontFamily, 'cairo');
});

test('CV_FIELD_HELP_TIPS provides Arabic writing guidance for all sensitive fields and syncs to APK HTML', () => {
  const keys = ['fullName', 'about', 'contact', 'edu', 'exp', 'expDesc', 'course', 'skills'] as const;
  for (const key of keys) {
    const tip = getCVFieldHelpTip(key);
    assert.equal(tip.key, key);
    assert.ok(tip.titleAr.length > 5);
    assert.ok(tip.tipAr.length > 20);
    assert.equal(CV_FIELD_HELP_TIPS[key].tipAr, tip.tipAr);
  }

  const html = buildStandaloneAndroidAssetHtml();
  assert.ok(html.includes('toggleFieldTip'));
  assert.ok(html.includes('tip-about'));
  assert.ok(html.includes('escapeHtml'));
});
