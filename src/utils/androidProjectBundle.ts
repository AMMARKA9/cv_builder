import { generateCVIconPng } from './cvIconGenerator';
import { generateAndroidProjectFiles } from './cvLogic';
import { createZipArchive, type ZipEntryInput } from './zipBuilder';

export function buildStandaloneAndroidAssetHtml(): string {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes">
  <title>تصميم السيرة الذاتية</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;600;700&family=IBM+Plex+Sans+Arabic:wght@400;600;700&family=Noto+Kufi+Arabic:wght@400;600;700&family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet">
  <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
  <style>
    :root {
      --primary-green: #04261f;
      --accent-gold: #9c855c;
      --paper-bg: #f9f7f2;
      --text-dark: #04261f;
      --text-muted: #3d4f4b;
      --heading-on-fill: #f9f7f2;
      --sidebar-muted-text: rgba(249, 247, 242, 0.85);
      --divider-color: rgba(156, 133, 92, 0.45);
      --entry-border-color: rgba(156, 133, 92, 0.35);
      --underline-color: #04261f;
      --heading-shadow: none;
      --heading-fill-bg: transparent;
      --heading-fill-color: var(--primary-green);
      --heading-fill-padding: 0 0 6px 0;
      --heading-border-bottom: 2.5px solid var(--underline-color);
      --font-family: 'Cairo', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      --fs-name: 38px;
      --fs-headings: 17px;
      --fs-about: 14px;
      --fs-contact: 13px;
      --fs-edu: 13.5px;
      --fs-exp: 13.5px;
      --fs-course: 14px;
      --fs-skills: 13px;
    }
    * { box-sizing: border-box; }
    body {
      font-family: var(--font-family);
      margin: 0;
      padding: 12px;
      background-color: #f4f2ed;
      display: grid;
      grid-template-columns: 430px 1fr;
      gap: 20px;
      overflow-x: auto;
    }
    .editor-panel {
      background: #ffffff;
      padding: 16px;
      border-radius: 14px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.06);
      height: fit-content;
      border-top: 4px solid var(--accent-gold);
    }
    .editor-panel h2 {
      margin-top: 0;
      font-size: 18px;
      color: var(--primary-green);
      border-bottom: 2px solid var(--accent-gold);
      padding-bottom: 10px;
      margin-bottom: 14px;
    }
    .section-box {
      border: 1px solid #e2ded5;
      border-radius: 10px;
      padding: 12px;
      margin-bottom: 12px;
      background: #fcfbf8;
    }
    .section-box h3 { margin: 0 0 8px 0; font-size: 14px; color: var(--primary-green); }
    label { display: block; font-weight: 600; font-size: 12px; margin-bottom: 4px; color: #334155; }
    select, input[type="text"], input[type="email"], textarea {
      width: 100%;
      padding: 10px;
      border: 1px solid #d6d1c6;
      border-radius: 8px;
      font-family: inherit;
      font-size: 14px;
      margin-bottom: 8px;
      background: #ffffff;
    }
    input[type="color"] {
      width: 100%;
      height: 36px;
      padding: 2px;
      border: 1px solid #d6d1c6;
      border-radius: 8px;
      background: #ffffff;
      margin-bottom: 8px;
    }
    input[type="range"] { width: 100%; accent-color: var(--accent-gold); }
    .zoom-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
    .zoom-btn {
      background: #e9e4d8;
      color: var(--primary-green);
      border: 1px solid #d6d1c6;
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 13px;
      font-weight: bold;
    }
    .toggle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 13px;
      font-weight: 600;
      color: #334155;
      margin-bottom: 8px;
    }
    .toggle-row input[type="checkbox"] { width: 20px; height: 20px; accent-color: var(--primary-green); }
    .sub-controls { margin-top: 6px; margin-bottom: 8px; padding-top: 8px; border-top: 1px dashed #cbd5e1; }
    .color-switch { display: flex; gap: 8px; }
    .color-btn { flex: 1; padding: 8px; border: 1px solid #d6d1c6; border-radius: 8px; font-size: 12px; font-weight: 600; background: #fff; }
    .color-btn.active { outline: 2px solid var(--primary-green); background: #f3efe6; }
    .sec-order-row, .dynamic-item, .skill-row-editor {
      background: #ffffff;
      border: 1px solid #d6d1c6;
      padding: 8px;
      border-radius: 8px;
      margin-bottom: 8px;
    }
    .sec-order-row, .item-controls, .skill-row-editor { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
    .skill-row-editor input { margin-bottom: 0; flex: 1; }
    .order-btns { display: flex; gap: 4px; }
    .btn-mini { background: #e9e4d8; color: #04261f; border: none; border-radius: 6px; padding: 6px 9px; font-size: 11px; font-weight: bold; }
    .btn-del { background: #fee2e2; color: #991b1b; border: none; border-radius: 6px; padding: 6px 10px; font-size: 11px; font-weight: 600; }
    .label-help-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 4px; }
    .label-help-row label { margin-bottom: 0; }
    .help-icon-btn { width: 22px; height: 22px; border-radius: 50%; border: 1px solid rgba(156,133,92,0.6); background: #f9f7f2; color: #7a643d; font-size: 12px; font-weight: bold; line-height: 1; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
    .help-tip-box { display: none; background: #f9f7f2; border: 1px solid rgba(156,133,92,0.5); border-right: 4px solid #9c855c; border-radius: 8px; padding: 8px 10px; font-size: 11px; color: #04261f; line-height: 1.55; margin-bottom: 8px; }
    .help-tip-box.open { display: block; }
    .btn { padding: 11px 12px; border: none; border-radius: 8px; font-weight: 700; font-size: 13px; }
    .btn-add { background: #f3efe6; color: var(--primary-green); border: 1px solid var(--accent-gold); width: 100%; font-size: 12px; }
    .export-group { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 12px; }
    .btn-pdf { background: var(--primary-green); color: #ffffff; }
    .btn-img { background: var(--accent-gold); color: #ffffff; }
    .btn-reset { background: #e2e8f0; color: #334155; width: 100%; margin-top: 8px; }
    .preview-stage { display: flex; justify-content: flex-start; align-items: flex-start; overflow-x: auto; padding-bottom: 16px; }
    .preview-panel {
      font-family: var(--font-family);
      background-color: var(--paper-bg);
      width: 210mm;
      min-height: 297mm;
      margin: 0 auto;
      padding: 35px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.12);
      display: flex;
      flex-direction: column;
      transform-origin: top right;
      flex-shrink: 0;
    }
    .inner-frame { border: 1.5px solid var(--accent-gold); padding: 35px; flex-grow: 1; display: flex; flex-direction: column; }
    .inner-frame.no-border { border: none; padding: 15px; }
    .cv-header-row { display: flex; align-items: center; justify-content: space-between; gap: 24px; margin: 5px 0 18px 0; }
    .cv-name { font-size: var(--fs-name); font-weight: bold; color: var(--primary-green); text-align: right; margin: 0; flex: 1; }
    .cv-photo-wrap { width: var(--photo-size, 104px); height: var(--photo-size, 104px); border-radius: var(--photo-radius, 50%); border: 2.5px solid var(--accent-gold); padding: 3px; background: var(--paper-bg); overflow: hidden; flex-shrink: 0; display: none; }
    .cv-photo-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; border-radius: var(--photo-radius, 50%); }
    .gold-double-line { height: 5px; border-top: 2px solid var(--accent-gold); border-bottom: 1px solid var(--accent-gold); margin-bottom: 28px; }
    .cv-columns { display: grid; grid-template-columns: 235px 1px 1fr; gap: 30px; flex-grow: 1; }
    .right-column, .left-column { display: flex; flex-direction: column; }
    .vertical-divider { background-color: var(--divider-color); width: 1px; height: 100%; }
    .section-title {
      font-size: var(--fs-headings);
      font-weight: bold;
      color: var(--heading-fill-color);
      background-color: var(--heading-fill-bg);
      padding: var(--heading-fill-padding);
      margin: 0 0 14px 0;
      border-bottom: var(--heading-border-bottom);
      text-shadow: var(--heading-shadow);
    }
    .section-block { margin-bottom: 24px; }
    .contact-list { display: flex; flex-direction: column; gap: 12px; font-size: var(--fs-contact); }
    .contact-item { display: flex; align-items: center; gap: 10px; color: var(--text-dark); word-break: break-word; }
    .contact-item svg { width: 16px; height: 16px; fill: var(--accent-gold); flex-shrink: 0; }
    #pEdu { font-size: var(--fs-edu); }
    .edu-item { margin-bottom: 13px; }
    .edu-title { font-size: 1em; font-weight: bold; color: var(--primary-green); }
    .edu-inst { font-size: 0.92em; color: var(--accent-gold); font-weight: 600; margin-top: 2px; }
    .edu-date { font-size: 0.88em; color: var(--text-muted); margin-top: 2px; }
    .skills-list { list-style: none; padding: 0; margin: 0; font-size: var(--fs-skills); }
    .skills-list li { position: relative; padding-right: 16px; color: var(--text-dark); margin-bottom: 8px; }
    .skills-list li::before { content: "•"; position: absolute; right: 0; color: var(--accent-gold); font-size: 1.3em; line-height: 1; }
    .about-text { font-size: var(--fs-about); line-height: 1.75; color: var(--text-dark); white-space: pre-line; text-align: justify; }
    #pExp { font-size: var(--fs-exp); }
    #pCourse { font-size: var(--fs-course); }
    .list-entry { padding-bottom: 11px; margin-bottom: 11px; border-bottom: 1px solid var(--entry-border-color); }
    .list-entry:last-child { border-bottom: none; padding-bottom: 0; margin-bottom: 0; }
    .entry-title { font-size: 1em; font-weight: bold; color: var(--primary-green); }
    .entry-sub { font-size: 0.9em; color: var(--text-muted); margin-top: 3px; }
    .entry-desc { font-size: 0.92em; color: var(--text-dark); margin-top: 4px; line-height: 1.5; white-space: pre-line; }
    .theme-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 10px; }
    .theme-btn { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 8px 10px; border: 1px solid #d6d1c6; border-radius: 8px; background: #fff; font-size: 11px; font-weight: 700; color: #04261f; }
    .theme-btn.active { border-color: #04261f; background: #f3efe6; }
    .theme-swatches { display: flex; gap: 3px; }
    .theme-swatch { width: 10px; height: 10px; border-radius: 2px; border: 1px solid rgba(0,0,0,0.15); }
    .preview-panel[data-layout="single-column"] .cv-columns { grid-template-columns: 1fr; gap: 0; }
    .preview-panel[data-layout="single-column"] .vertical-divider { display: none; }
    .preview-panel[data-layout="single-column"] .left-column { display: none; }
    .preview-panel[data-layout="single-column"] .contact-list { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 24px; }
    .preview-panel[data-layout="single-column"] .skills-list,
    .preview-panel[data-layout="executive-banner"] .skills-list { display: grid; grid-template-columns: 1fr 1fr; column-gap: 24px; }
    .preview-panel[data-layout="modern-sidebar"] .inner-frame { padding: 0; }
    .preview-panel[data-layout="modern-sidebar"] .cv-header-row { display: none; }
    .preview-panel[data-layout="modern-sidebar"] .gold-double-line { display: none; }
    .preview-panel[data-layout="modern-sidebar"] .cv-columns { grid-template-columns: 255px 1fr; gap: 0; }
    .preview-panel[data-layout="modern-sidebar"] .vertical-divider { display: none; }
    .preview-panel[data-layout="modern-sidebar"] .right-column { background: var(--primary-green); color: var(--heading-on-fill); padding: 30px 22px; }
    .preview-panel[data-layout="modern-sidebar"] .right-column .section-title { color: var(--heading-on-fill); background: transparent; padding: 0 0 6px 0; border-bottom: 2px solid var(--accent-gold); text-shadow: none; }
    .preview-panel[data-layout="modern-sidebar"] .right-column .contact-item,
    .preview-panel[data-layout="modern-sidebar"] .right-column .edu-title,
    .preview-panel[data-layout="modern-sidebar"] .right-column .skills-list li { color: var(--heading-on-fill); }
    .preview-panel[data-layout="modern-sidebar"] .right-column .edu-date { color: var(--sidebar-muted-text); }
    .preview-panel[data-layout="modern-sidebar"] .left-column { padding: 30px 28px; }
    .preview-panel[data-layout="modern-sidebar"] .left-column .cv-name { flex: 0 0 auto; margin-bottom: 14px; }
    .preview-panel[data-layout="executive-banner"] .inner-frame { padding: 0; }
    .preview-panel[data-layout="executive-banner"] .cv-header-row { background: var(--primary-green); color: var(--heading-on-fill); padding: 28px 34px 22px; margin: 0 0 24px 0; border-bottom: 4px solid var(--accent-gold); }
    .preview-panel[data-layout="executive-banner"] .cv-name { color: var(--heading-on-fill); }
    .preview-panel[data-layout="executive-banner"] .gold-double-line { display: none; }
    .preview-panel[data-layout="executive-banner"] .cv-columns { grid-template-columns: 1fr; gap: 0; padding: 0 34px 28px; }
    .preview-panel[data-layout="executive-banner"] .vertical-divider { display: none; }
    .preview-panel[data-layout="executive-banner"] .left-column { display: none; }
    .preview-panel[data-layout="executive-banner"] .contact-list { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 24px; }
    @media (max-width: 1100px) {
      body { grid-template-columns: 1fr; padding: 10px; gap: 14px; }
      .editor-panel { width: 100%; padding: 14px; }
      .preview-stage { width: 100%; }
    }
    /* ===== Bottom tabs layout (Data / Settings / Preview) ===== */
    body { display: block; padding: 10px 10px 84px 10px; overflow-x: hidden; }
    .editor-panel { max-width: 760px; margin: 0 auto 14px; width: 100%; }
    .preview-stage { max-width: 100%; margin: 0 auto; }
    body[data-tab="data"] [data-pane]:not([data-pane~="data"]),
    body[data-tab="settings"] [data-pane]:not([data-pane~="settings"]),
    body[data-tab="preview"] [data-pane]:not([data-pane~="preview"]) { display: none !important; }
    .bottom-tabs {
      position: fixed; left: 0; right: 0; bottom: 0; z-index: 100;
      display: flex; background: #ffffff;
      border-top: 2px solid var(--accent-gold);
      box-shadow: 0 -4px 14px rgba(0,0,0,0.08);
      padding-bottom: env(safe-area-inset-bottom, 0px);
    }
    .tab-btn {
      flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
      min-height: 60px; border: none; background: transparent; color: #6b7a76;
      font-family: inherit; font-size: 12px; font-weight: 700; position: relative;
      -webkit-tap-highlight-color: transparent;
    }
    .tab-btn svg { width: 24px; height: 24px; fill: currentColor; }
    .tab-btn.active { color: var(--primary-green); background: #f3efe6; }
    .tab-btn.active svg { fill: var(--accent-gold); }
    .tab-btn.active::before {
      content: ""; position: absolute; top: 0; left: 22%; right: 22%; height: 3px;
      background: var(--accent-gold); border-radius: 0 0 4px 4px;
    }
  </style>
</head>
<body data-tab="data">
  <div class="editor-panel">
    <h2 data-pane="data settings">إعدادات وتعديل السيرة الذاتية</h2>
    <div class="section-box" data-pane="preview">
      <h3>تكبير وتصغير المعاينة</h3>
      <div class="zoom-bar">
        <button type="button" class="zoom-btn" onclick="stepPreviewZoom(-0.08)">تصغير (-)</button>
        <span id="previewZoomLabel" style="font-weight:bold;color:#04261f;">100%</span>
        <button type="button" class="zoom-btn" onclick="stepPreviewZoom(0.08)">تكبير (+)</button>
      </div>
      <input type="range" id="previewZoomSlider" min="0.35" max="1.2" step="0.02" value="1" oninput="setPreviewZoom(this.value)">
    </div>
    <div class="section-box" data-pane="settings">
      <h3>التصميم وحجم الخط</h3>
      <label style="margin-bottom:6px;">هيكل وقالب السيرة الذاتية</label>
      <div class="theme-grid" id="layoutButtonsGrid"></div>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <label style="margin:0;">ثيم الألوان الجاهز</label>
        <button type="button" class="btn-mini" onclick="cycleColorTheme()">تبديل الثيم</button>
      </div>
      <div class="theme-grid" id="themeButtonsGrid"></div>
      <label for="fontFamilySelect">نوع خط السيرة الذاتية</label>
      <select id="fontFamilySelect" onchange="selectFontFamily(this.value)">
        <option value="cairo">خط كايرو القياسي (افتراضي)</option>
        <option value="formal">خط رسمي احترافي (IBM Plex)</option>
        <option value="modern">خط عصري أنيق (Tajawal)</option>
        <option value="classic">خط كلاسيكي فاخر (Amiri)</option>
        <option value="kufi">خط كوفي هندسي (Noto Kufi)</option>
      </select>
      <label>اختر القسم لتعديل حجم خطه (أو اضغط عليه بالمعاينة)</label>
      <select id="targetSection" onchange="onTargetChange()">
        <option value="name">الاسم</option>
        <option value="headings">عناوين الأقسام الرئيسية</option>
        <option value="about">نبذة عني</option>
        <option value="contact">معلومات التواصل</option>
        <option value="edu">التعليم</option>
        <option value="exp">الخبرات العملية</option>
        <option value="course">الدورات التدريبية</option>
        <option value="skills">المهارات</option>
      </select>
      <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
        <label style="margin:0;">حجم الخط</label>
        <span id="sectionFontVal" style="font-weight:bold; color:var(--primary-green); font-size:12px;">38px</span>
      </div>
      <input type="range" id="sectionFontSlider" min="10" max="56" step="1" value="38" oninput="updateSectionFont(this.value)">
      <div class="toggle-row" style="margin-top:8px;">
        <span>إظهار الإطار الذهبي الداخلي</span>
        <input type="checkbox" id="toggleFrame" checked onchange="toggleFrameBorder()">
      </div>
      <div class="toggle-row">
        <span>تعبئة العناوين بلون (مستطيل حاد)</span>
        <input type="checkbox" id="toggleHeadingFill" onchange="updateHeadingFill()">
      </div>
      <div class="sub-controls" id="headingFillControlsBox" style="display:none;">
        <label>لون التعبئة:</label>
        <input type="color" id="headingFillColorPicker" value="#04261f" oninput="updateHeadingFill()">
        <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
          <label style="margin:0;">شفافية التعبئة</label>
          <span id="headingFillOpacityVal" style="font-weight:bold; color:var(--primary-green); font-size:12px;">100%</span>
        </div>
        <input type="range" id="headingFillOpacitySlider" min="0.05" max="1" step="0.05" value="1" oninput="updateHeadingFill()">
        <label style="margin-top:6px;">لون نص العنوان:</label>
        <input type="color" id="headingTextColorPicker" value="#f9f7f2" oninput="updateHeadingFill()">
      </div>
      <div class="toggle-row">
        <span>إضافة ظل للعناوين</span>
        <input type="checkbox" id="toggleHeadingShadow" onchange="updateHeadingShadow()">
      </div>
      <div class="sub-controls" id="shadowControlsBox" style="display:none;">
        <label>لون الظل:</label>
        <input type="color" id="shadowColorPicker" value="#9c855c" oninput="updateHeadingShadow()">
        <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
          <label style="margin:0;">شفافية الظل</label>
          <span id="shadowOpacityVal" style="font-weight:bold; color:var(--primary-green); font-size:12px;">45%</span>
        </div>
        <input type="range" id="shadowOpacitySlider" min="0.05" max="1" step="0.05" value="0.45" oninput="updateHeadingShadow()">
      </div>
      <label style="margin-top:8px;">لون الخط الغامق تحت العناوين:</label>
      <div class="color-switch">
        <button type="button" class="color-btn active" id="btnLineGreen" onclick="setUnderlineColor(null, 'green')">أخضر داكن</button>
        <button type="button" class="color-btn" id="btnLineGold" onclick="setUnderlineColor(null, 'gold')">ذهبي مطفي</button>
      </div>
    </div>
    <div class="section-box" data-pane="settings">
      <h3>ترتيب الأقسام في العمود الأيمن</h3>
      <div id="rightOrderList"></div>
      <h3 style="margin-top:10px;">ترتيب الأقسام في العمود الأيسر</h3>
      <div id="leftOrderList"></div>
    </div>
    <div class="section-box" data-pane="data">
      <h3>الاسم ونبذة عني</h3>
      <label>الاسم الكامل</label>
      <input type="text" id="fullName" placeholder="أحمد خالد المحمد" oninput="updateCV()">
      <div class="label-help-row">
        <label for="about">نبذة عني</label>
        <button type="button" class="help-icon-btn" aria-label="نصائح كتابة النبذة التعريفية" onclick="toggleFieldTip('tip-about')">؟</button>
      </div>
      <div class="help-tip-box" id="tip-about">لخّص مسيرتك في 2–3 أسطر: التخصص + سنوات الخبرة + أبرز مجال تتقنه + القيمة التي تضيفها للفريق.</div>
      <textarea id="about" rows="3" placeholder="اكتب نبذة مختصرة عن خبراتك ومهاراتك..." oninput="updateCV()"></textarea>
    </div>
    <div class="section-box" data-pane="data">
      <h3>الصورة الشخصية (اختياري)</h3>
      <input type="file" id="photoUploadInput" accept="image/*" style="display:none" onchange="handleAndroidPhotoFile(this)">
      <input type="file" id="photoCameraInput" accept="image/*" capture="user" style="display:none" onchange="handleAndroidPhotoFile(this)">
      <div class="color-switch" style="margin-bottom:8px;">
        <button type="button" class="color-btn" onclick="document.getElementById('photoUploadInput').click()">رفع صورة</button>
        <button type="button" class="color-btn" onclick="document.getElementById('photoCameraInput').click()">التقاط بالكاميرا</button>
      </div>
      <div id="photoControlsBox" style="display:none;">
        <div class="color-switch" style="margin-bottom:8px;">
          <button type="button" class="color-btn active" id="btnShapeCircle" onclick="setPhotoShape('circle')">دائري</button>
          <button type="button" class="color-btn" id="btnShapeSquare" onclick="setPhotoShape('square')">مربع</button>
          <button type="button" class="btn-del" onclick="clearProfilePhoto()">حذف</button>
        </div>
        <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
          <label style="margin:0;">حجم الصورة</label>
          <span id="photoSizeVal" style="font-weight:bold; color:var(--primary-green); font-size:12px;">104px</span>
        </div>
        <input type="range" id="photoSizeSlider" min="72" max="152" step="2" value="104" oninput="setPhotoSize(this.value)">
      </div>
    </div>
    <div class="section-box" data-pane="data">
      <h3>معلومات التواصل والموقع</h3>
      <label>رقم الهاتف</label>
      <input type="text" id="phone" placeholder="+963 900 000 000" oninput="updateCV()">
      <label>البريد الإلكتروني</label>
      <input type="email" id="email" placeholder="ahmed@example.com" oninput="updateCV()">
      <label>اسم مستخدم تلغرام (Telegram)</label>
      <input type="text" id="telegram" placeholder="@username" oninput="updateCV()">
      <label>الموقع / المدينة</label>
      <input type="text" id="location" placeholder="دمشق، سوريا" oninput="updateCV()">
    </div>
    <div class="section-box" data-pane="data">
      <h3>التعليم</h3>
      <div id="eduList"></div>
      <button type="button" class="btn btn-add" onclick="addItem('edu')">+ إضافة مؤهل علمي</button>
    </div>
    <div class="section-box" data-pane="data">
      <h3>الخبرات العملية</h3>
      <div id="expList"></div>
      <button type="button" class="btn btn-add" onclick="addItem('exp')">+ إضافة خبرة عملية</button>
    </div>
    <div class="section-box" data-pane="data">
      <h3>الدورات التدريبية</h3>
      <div id="courseList"></div>
      <button type="button" class="btn btn-add" onclick="addItem('course')">+ إضافة دورة تدريبية</button>
    </div>
    <div class="section-box" data-pane="data">
      <h3>المهارات</h3>
      <div id="skillsListEditor"></div>
      <button type="button" class="btn btn-add" onclick="addSkill()">+ إضافة مهارة</button>
    </div>
    <div class="export-group" data-pane="preview">
      <button type="button" class="btn btn-pdf" id="btnPdf" onclick="downloadPDF()">حفظ كـ PDF</button>
      <button type="button" class="btn btn-img" id="btnImg" onclick="downloadImage()">حفظ كصورة PNG</button>
    </div>
    <button type="button" class="btn btn-reset" data-pane="settings" onclick="resetAll()">مسح البيانات</button>
  </div>
  <div class="preview-stage" id="previewStage" data-pane="preview">
    <div class="preview-panel" id="cvPaper">
      <div class="inner-frame" id="innerFrame">
        <div class="cv-header-row">
          <div class="cv-name" id="pName" onclick="selectSection('name')">الاسم</div>
          <div class="cv-photo-wrap" id="pPhotoWrap"><img id="pPhotoImg" alt="الصورة الشخصية"></div>
        </div>
        <div class="gold-double-line"></div>
        <div class="cv-columns">
          <div class="right-column" id="rightColPreview">
            <div class="section-block" id="block-contact" onclick="selectSection('contact')">
              <h3 class="section-title" onclick="event.stopPropagation(); selectSection('headings')">معلومات التواصل</h3>
              <div class="contact-list">
                <div class="contact-item" id="cPhone" style="display:none;">
                  <svg viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
                  <span id="pPhone"></span>
                </div>
                <div class="contact-item" id="cEmail" style="display:none;">
                  <svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
                  <span id="pEmail"></span>
                </div>
                <div class="contact-item" id="cTelegram" style="display:none;">
                  <svg viewBox="0 0 24 24"><path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z"/></svg>
                  <span id="pTelegram"></span>
                </div>
                <div class="contact-item" id="cLocation" style="display:none;">
                  <svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
                  <span id="pLocation"></span>
                </div>
              </div>
            </div>
            <div class="section-block" id="block-edu" onclick="selectSection('edu')">
              <h3 class="section-title" onclick="event.stopPropagation(); selectSection('headings')">التعليم</h3>
              <div id="pEdu"></div>
            </div>
            <div class="section-block" id="block-skills" onclick="selectSection('skills')">
              <h3 class="section-title" onclick="event.stopPropagation(); selectSection('headings')">المهارات</h3>
              <ul class="skills-list" id="pSkills"></ul>
            </div>
          </div>
          <div class="vertical-divider"></div>
          <div class="left-column" id="leftColPreview">
            <div class="section-block" id="block-about" onclick="selectSection('about')">
              <h3 class="section-title" onclick="event.stopPropagation(); selectSection('headings')">نبذة عني</h3>
              <div class="about-text" id="pAbout">اكتب نبذة مختصرة عنك هنا...</div>
            </div>
            <div class="section-block" id="block-exp" onclick="selectSection('exp')">
              <h3 class="section-title" onclick="event.stopPropagation(); selectSection('headings')">الخبرات العملية</h3>
              <div id="pExp"></div>
            </div>
            <div class="section-block" id="block-course" onclick="selectSection('course')">
              <h3 class="section-title" onclick="event.stopPropagation(); selectSection('headings')">الدورات التدريبية</h3>
              <div id="pCourse"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <nav class="bottom-tabs" id="bottomTabs" role="tablist" aria-label="التنقل">
    <button type="button" class="tab-btn active" data-tab="data" role="tab" onclick="switchTab('data')">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-3.3 0-8 1.7-8 5v1h16v-1c0-3.3-4.7-5-8-5z"/></svg>
      <span>البيانات</span>
    </button>
    <button type="button" class="tab-btn" data-tab="settings" role="tab" onclick="switchTab('settings')">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z"/></svg>
      <span>الإعدادات</span>
    </button>
    <button type="button" class="tab-btn" data-tab="preview" role="tab" onclick="switchTab('preview')">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5C7 5 2.7 8.1 1 12c1.7 3.9 6 7 11 7s9.3-3.1 11-7c-1.7-3.9-6-7-11-7zm0 11.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9zm0-7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"/></svg>
      <span>المعاينة</span>
    </button>
  </nav>
  <script>
    const cssVarMap = { name: '--fs-name', headings: '--fs-headings', about: '--fs-about', contact: '--fs-contact', edu: '--fs-edu', exp: '--fs-exp', course: '--fs-course', skills: '--fs-skills' };
    const secNamesAr = { contact: 'معلومات التواصل', edu: 'التعليم', skills: 'المهارات', about: 'نبذة عني', exp: 'الخبرات العملية', course: 'الدورات التدريبية' };
    const colorThemes = {
      'royal-green': { id: 'royal-green', nameAr: 'الهوية الملكية', primaryLabel: 'أخضر داكن', accentLabel: 'ذهبي مطفي', primary: '#04261f', accent: '#9c855c', paperBg: '#f9f7f2', textDark: '#04261f', textMuted: '#3d4f4b', headingOnFill: '#f9f7f2' },
      'classic-blue': { id: 'classic-blue', nameAr: 'الأزرق الكلاسيكي', primaryLabel: 'أزرق كحلي', accentLabel: 'أزرق هادئ', primary: '#163a5f', accent: '#3b76a8', paperBg: '#f8fafc', textDark: '#102a43', textMuted: '#486581', headingOnFill: '#ffffff' },
      'elegant-gray': { id: 'elegant-gray', nameAr: 'الرمادي الأنيق', primaryLabel: 'رمادي فحمي', accentLabel: 'رمادي فضي', primary: '#272b30', accent: '#6b7280', paperBg: '#fafafa', textDark: '#1f2937', textMuted: '#4b5563', headingOnFill: '#ffffff' },
      'modern-purple': { id: 'modern-purple', nameAr: 'البنفسجي العصري', primaryLabel: 'بنفسجي ملكي', accentLabel: 'أرجواني هادئ', primary: '#3f225f', accent: '#7c55a8', paperBg: '#faf8fc', textDark: '#26143b', textMuted: '#5b4b70', headingOnFill: '#ffffff' }
    };
    const themeOrder = ['royal-green', 'classic-blue', 'elegant-gray', 'modern-purple'];
    const layoutTemplates = [
      { id: 'classic-two-col', nameAr: 'عمودان ملكي' },
      { id: 'single-column', nameAr: 'عمود واحد' },
      { id: 'modern-sidebar', nameAr: 'شريط جانبي' },
      { id: 'executive-banner', nameAr: 'ترويسة تنفيذية' }
    ];
    const fontFamilies = {
      cairo: "'Cairo', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      formal: "'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, sans-serif",
      modern: "'Tajawal', 'Segoe UI', Tahoma, sans-serif",
      classic: "'Amiri', 'Traditional Arabic', Georgia, serif",
      kufi: "'Noto Kufi Arabic', 'Cairo', sans-serif"
    };
    let state = {
      fullName: '', about: '', phone: '', email: '', telegram: '', location: '', skillsList: [],
      photoUrl: '', photoShape: 'circle', photoSize: 104,
      layoutTemplate: 'classic-two-col',
      fontFamily: 'cairo',
      rightOrder: ['contact', 'edu', 'skills'], leftOrder: ['about', 'exp', 'course'],
      singleOrder: ['contact', 'about', 'exp', 'edu', 'course', 'skills'],
      colorTheme: 'royal-green',
      showFrame: true, headingFillEnabled: false, headingFillColor: '#04261f', headingFillOpacity: 1,
      headingTextColor: '#f9f7f2', headingShadowEnabled: false, headingShadowColor: '#9c855c',
      headingShadowOpacity: 0.45, underlineColor: '#04261f', previewZoom: 1,
      fontSizes: { name: 38, headings: 17, about: 14, contact: 13, edu: 13.5, exp: 13.5, course: 14, skills: 13 },
      edu: [], exp: [], course: []
    };
    function applyFontFamilyUI() {
      const id = fontFamilies[state.fontFamily] ? state.fontFamily : 'cairo';
      state.fontFamily = id;
      document.documentElement.style.setProperty('--font-family', fontFamilies[id]);
      const sel = document.getElementById('fontFamilySelect');
      if (sel) sel.value = id;
    }
    function selectFontFamily(fontId) {
      state.fontFamily = fontFamilies[fontId] ? fontId : 'cairo';
      applyFontFamilyUI();
      saveState();
    }
    function renderLayoutButtons() {
      const grid = document.getElementById('layoutButtonsGrid');
      if (!grid) return;
      grid.innerHTML = '';
      layoutTemplates.forEach(tpl => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'theme-btn' + (state.layoutTemplate === tpl.id ? ' active' : '');
        btn.textContent = tpl.nameAr;
        btn.onclick = () => selectLayoutTemplate(tpl.id);
        grid.appendChild(btn);
      });
    }
    function selectLayoutTemplate(tplId) {
      state.layoutTemplate = layoutTemplates.some(t => t.id === tplId) ? tplId : 'classic-two-col';
      applyLayoutTemplateUI();
      saveState();
    }
    function applyLayoutTemplateUI() {
      const paper = document.getElementById('cvPaper');
      if (paper) paper.setAttribute('data-layout', state.layoutTemplate || 'classic-two-col');
      const header = paper ? paper.querySelector('.cv-header-row') : null;
      const pName = document.getElementById('pName');
      const pPhoto = document.getElementById('pPhotoWrap');
      const rc = document.getElementById('rightColPreview');
      const lc = document.getElementById('leftColPreview');
      if (state.layoutTemplate === 'modern-sidebar') {
        if (rc && pPhoto) rc.prepend(pPhoto);
        if (lc && pName) lc.prepend(pName);
      } else {
        if (header && pName) header.appendChild(pName);
        if (header && pPhoto) header.appendChild(pPhoto);
      }
      renderLayoutButtons();
      applySectionOrderToPreview();
    }
    function applyPhotoUI() {
      const wrap = document.getElementById('pPhotoWrap');
      const img = document.getElementById('pPhotoImg');
      const box = document.getElementById('photoControlsBox');
      const size = Math.max(72, Math.min(152, parseInt(state.photoSize, 10) || 104));
      const radius = state.photoShape === 'square' ? '6px' : '50%';
      document.documentElement.style.setProperty('--photo-size', size + 'px');
      document.documentElement.style.setProperty('--photo-radius', radius);
      document.getElementById('photoSizeSlider').value = size;
      document.getElementById('photoSizeVal').textContent = size + 'px';
      document.getElementById('btnShapeCircle').classList.toggle('active', state.photoShape !== 'square');
      document.getElementById('btnShapeSquare').classList.toggle('active', state.photoShape === 'square');
      if (state.photoUrl) {
        img.src = state.photoUrl;
        wrap.style.display = 'block';
        box.style.display = 'block';
      } else {
        img.removeAttribute('src');
        wrap.style.display = 'none';
        box.style.display = 'none';
      }
    }
    function handleAndroidPhotoFile(input) {
      const file = input.files && input.files[0];
      input.value = '';
      if (!file) return;
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        const s = Math.min(image.width, image.height);
        const sx = Math.floor((image.width - s) / 2);
        const sy = Math.floor((image.height - s) / 2);
        const c = document.createElement('canvas');
        c.width = 420; c.height = 420;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 420, 420);
        ctx.drawImage(image, sx, sy, s, s, 0, 0, 420, 420);
        URL.revokeObjectURL(url);
        state.photoUrl = c.toDataURL('image/jpeg', 0.9);
        applyPhotoUI();
        saveState();
      };
      image.src = url;
    }
    function setPhotoShape(shape) { state.photoShape = shape === 'square' ? 'square' : 'circle'; applyPhotoUI(); saveState(); }
    function setPhotoSize(val) { state.photoSize = Math.max(72, Math.min(152, parseInt(val, 10) || 104)); applyPhotoUI(); saveState(); }
    function clearProfilePhoto() { state.photoUrl = ''; applyPhotoUI(); saveState(); }
    function applyThemeCssVars(themeId) {
      const t = colorThemes[themeId] || colorThemes['royal-green'];
      const root = document.documentElement.style;
      root.setProperty('--primary-green', t.primary);
      root.setProperty('--accent-gold', t.accent);
      root.setProperty('--paper-bg', t.paperBg);
      root.setProperty('--text-dark', t.textDark);
      root.setProperty('--text-muted', t.textMuted);
      root.setProperty('--heading-on-fill', t.headingOnFill);
      root.setProperty('--sidebar-muted-text', hexToRgba(t.headingOnFill, 0.85));
      root.setProperty('--divider-color', hexToRgba(t.accent, 0.45));
      root.setProperty('--entry-border-color', hexToRgba(t.accent, 0.35));
      document.getElementById('btnLineGreen').textContent = t.primaryLabel;
      document.getElementById('btnLineGold').textContent = t.accentLabel;
      renderThemeButtons();
    }
    function renderThemeButtons() {
      const grid = document.getElementById('themeButtonsGrid');
      if (!grid) return;
      grid.innerHTML = '';
      themeOrder.forEach(id => {
        const t = colorThemes[id];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'theme-btn' + (state.colorTheme === id ? ' active' : '');
        btn.innerHTML = '<span>' + t.nameAr + '</span><span class="theme-swatches"><span class="theme-swatch" style="background:' + t.primary + '"></span><span class="theme-swatch" style="background:' + t.accent + '"></span></span>';
        btn.onclick = () => selectColorTheme(id);
        grid.appendChild(btn);
      });
    }
    function selectColorTheme(themeId) {
      const t = colorThemes[themeId] || colorThemes['royal-green'];
      state.colorTheme = t.id;
      state.headingFillColor = t.primary;
      state.headingTextColor = t.headingOnFill;
      state.headingShadowColor = t.accent;
      state.underlineColor = t.primary;
      document.getElementById('headingFillColorPicker').value = state.headingFillColor;
      document.getElementById('headingTextColorPicker').value = state.headingTextColor;
      document.getElementById('shadowColorPicker').value = state.headingShadowColor;
      applyThemeCssVars(t.id);
      setUnderlineColor(t.primary, 'green');
      updateHeadingFill();
      updateHeadingShadow();
      saveState();
    }
    function cycleColorTheme() {
      const idx = themeOrder.indexOf(state.colorTheme);
      const nextId = themeOrder[(idx + 1) % themeOrder.length];
      selectColorTheme(nextId);
    }
    function hexToRgba(hex, alpha) {
      const clean = (hex || '#9c855c').replace('#', '');
      const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
      return 'rgba(' + (parseInt(full.slice(0, 2), 16) || 0) + ',' + (parseInt(full.slice(2, 4), 16) || 0) + ',' + (parseInt(full.slice(4, 6), 16) || 0) + ',' + alpha + ')';
    }
    function updateHeadingFill() {
      state.headingFillEnabled = document.getElementById('toggleHeadingFill').checked;
      state.headingFillColor = document.getElementById('headingFillColorPicker').value;
      state.headingFillOpacity = parseFloat(document.getElementById('headingFillOpacitySlider').value);
      state.headingTextColor = document.getElementById('headingTextColorPicker').value;
      document.getElementById('headingFillControlsBox').style.display = state.headingFillEnabled ? 'block' : 'none';
      document.getElementById('headingFillOpacityVal').textContent = Math.round(state.headingFillOpacity * 100) + '%';
      const root = document.documentElement.style;
      if (state.headingFillEnabled) {
        root.setProperty('--heading-fill-bg', hexToRgba(state.headingFillColor, state.headingFillOpacity));
        root.setProperty('--heading-fill-color', state.headingTextColor || '#f9f7f2');
        root.setProperty('--heading-fill-padding', '7px 12px');
        root.setProperty('--heading-border-bottom', 'none');
      } else {
        root.setProperty('--heading-fill-bg', 'transparent');
        root.setProperty('--heading-fill-color', 'var(--primary-green)');
        root.setProperty('--heading-fill-padding', '0 0 6px 0');
        root.setProperty('--heading-border-bottom', '2.5px solid var(--underline-color)');
      }
      saveState();
    }
    function updateHeadingShadow() {
      state.headingShadowEnabled = document.getElementById('toggleHeadingShadow').checked;
      state.headingShadowColor = document.getElementById('shadowColorPicker').value;
      state.headingShadowOpacity = parseFloat(document.getElementById('shadowOpacitySlider').value);
      document.getElementById('shadowControlsBox').style.display = state.headingShadowEnabled ? 'block' : 'none';
      document.getElementById('shadowOpacityVal').textContent = Math.round(state.headingShadowOpacity * 100) + '%';
      document.documentElement.style.setProperty('--heading-shadow', state.headingShadowEnabled ? '0 2px 6px ' + hexToRgba(state.headingShadowColor, state.headingShadowOpacity) : 'none');
      saveState();
    }
    function getAutoMobileZoom() {
      const stage = document.getElementById('previewStage');
      const availableWidth = stage ? stage.clientWidth - 16 : window.innerWidth - 20;
      if (window.innerWidth <= 1100 && availableWidth > 0) return Math.max(0.38, Math.min(1, Number((availableWidth / 794).toFixed(2))));
      return 1;
    }
    function setPreviewZoom(val) {
      const zoom = Math.max(0.35, Math.min(1.5, parseFloat(val) || 1));
      state.previewZoom = zoom;
      const paper = document.getElementById('cvPaper');
      const stage = document.getElementById('previewStage');
      paper.style.transform = 'scale(' + zoom + ')';
      paper.style.marginBottom = zoom < 1 ? -(297 * 3.78 * (1 - zoom)) + 'px' : '0px';
      if (stage) stage.style.minHeight = Math.round(paper.offsetHeight * zoom) + 'px';
      document.getElementById('previewZoomSlider').value = zoom;
      document.getElementById('previewZoomLabel').textContent = Math.round(zoom * 100) + '%';
      saveState();
    }
    function stepPreviewZoom(d) { setPreviewZoom((state.previewZoom || 1) + d); }
    function toggleFrameBorder() {
      state.showFrame = document.getElementById('toggleFrame').checked;
      document.getElementById('innerFrame').classList.toggle('no-border', !state.showFrame);
      saveState();
    }
    function setUnderlineColor(hex, type) {
      const t = colorThemes[state.colorTheme] || colorThemes['royal-green'];
      const chosen = hex || (type === 'gold' ? t.accent : t.primary);
      state.underlineColor = chosen;
      document.documentElement.style.setProperty('--underline-color', chosen);
      document.getElementById('btnLineGreen').classList.toggle('active', type === 'green');
      document.getElementById('btnLineGold').classList.toggle('active', type === 'gold');
      saveState();
    }
    function applyAllFontSizes() {
      Object.keys(cssVarMap).forEach(sec => document.documentElement.style.setProperty(cssVarMap[sec], state.fontSizes[sec] + 'px'));
      syncSliderToSelected();
    }
    function selectSection(sec) { document.getElementById('targetSection').value = sec; syncSliderToSelected(); }
    function onTargetChange() { selectSection(document.getElementById('targetSection').value); }
    function syncSliderToSelected() {
      const sec = document.getElementById('targetSection').value;
      const val = state.fontSizes[sec] || 14;
      document.getElementById('sectionFontSlider').value = val;
      document.getElementById('sectionFontVal').textContent = val + 'px';
    }
    function updateSectionFont(val) {
      const sec = document.getElementById('targetSection').value;
      const num = parseFloat(val);
      state.fontSizes[sec] = num;
      document.documentElement.style.setProperty(cssVarMap[sec], num + 'px');
      document.getElementById('sectionFontVal').textContent = num + 'px';
      saveState();
    }
    function moveSectionOrder(colType, idx, dir) {
      const arr = colType === 'right' ? state.rightOrder : state.leftOrder;
      const target = idx + dir;
      if (target < 0 || target >= arr.length) return;
      [arr[idx], arr[target]] = [arr[target], arr[idx]];
      renderSectionOrderControls(); applySectionOrderToPreview(); saveState();
    }
    function renderSectionOrderControls() {
      ['right', 'left'].forEach(colType => {
        const arr = colType === 'right' ? state.rightOrder : state.leftOrder;
        const c = document.getElementById(colType + 'OrderList');
        c.innerHTML = '';
        arr.forEach((secKey, idx) => {
          const div = document.createElement('div');
          div.className = 'sec-order-row';
          div.innerHTML = '<span>' + secNamesAr[secKey] + '</span><div class="order-btns"><button type="button" class="btn-mini" onclick="moveSectionOrder(\\'' + colType + '\\',' + idx + ',-1)">▲</button><button type="button" class="btn-mini" onclick="moveSectionOrder(\\'' + colType + '\\',' + idx + ',1)">▼</button></div>';
          c.appendChild(div);
        });
      });
    }
    function applySectionOrderToPreview() {
      const rc = document.getElementById('rightColPreview');
      const lc = document.getElementById('leftColPreview');
      if (state.layoutTemplate === 'single-column' || state.layoutTemplate === 'executive-banner') {
        (state.singleOrder || ['contact', 'about', 'exp', 'edu', 'course', 'skills']).forEach(k => { const b = document.getElementById('block-' + k); if (b) rc.appendChild(b); });
      } else {
        (state.rightOrder || ['contact', 'edu', 'skills']).forEach(k => { const b = document.getElementById('block-' + k); if (b) rc.appendChild(b); });
        (state.leftOrder || ['about', 'exp', 'course']).forEach(k => { const b = document.getElementById('block-' + k); if (b) lc.appendChild(b); });
      }
    }
    function addSkill(val = '') { state.skillsList.push(val); renderSkillsEditor(); updateCV(); }
    function removeSkill(idx) { state.skillsList.splice(idx, 1); renderSkillsEditor(); updateCV(); }
    function moveSkill(idx, dir) { const t = idx + dir; if (t < 0 || t >= state.skillsList.length) return; [state.skillsList[idx], state.skillsList[t]] = [state.skillsList[t], state.skillsList[idx]]; renderSkillsEditor(); updateCV(); }
    function updateSkill(idx, val) { state.skillsList[idx] = val; updateCV(); }
    function renderSkillsEditor() {
      const c = document.getElementById('skillsListEditor');
      c.innerHTML = '';
      (state.skillsList || []).forEach((skill, idx) => {
        const row = document.createElement('div');
        row.className = 'skill-row-editor';
        row.innerHTML = '<div class="order-btns"><button type="button" class="btn-mini" onclick="moveSkill(' + idx + ',-1)">▲</button><button type="button" class="btn-mini" onclick="moveSkill(' + idx + ',1)">▼</button></div><input type="text" placeholder="اسم المهارة..." value="' + skill.replace(/"/g, '&quot;') + '" oninput="updateSkill(' + idx + ', this.value)"><button type="button" class="btn-del" onclick="removeSkill(' + idx + ')">حذف</button>';
        c.appendChild(row);
      });
    }
    function addItem(type, data = { title: '', org: '', date: '', desc: '' }) { state[type].push(data); renderEditors(); updateCV(); }
    function removeItem(type, index) { state[type].splice(index, 1); renderEditors(); updateCV(); }
    function moveItem(type, index, dir) { const t = index + dir; if (t < 0 || t >= state[type].length) return; [state[type][index], state[type][t]] = [state[type][t], state[type][index]]; renderEditors(); updateCV(); }
    function updateItem(type, index, field, value) { state[type][index][field] = value; updateCV(); }
    function toggleFieldTip(id) {
      const box = document.getElementById(id);
      if (box) box.classList.toggle('open');
    }
    function renderEditors() {
      const ph = {
        edu: { title: 'التخصص / الدرجة العلمية', org: 'الجامعة / المؤسسة', date: 'سنة التخرج' },
        exp: { title: 'المسمى الوظيفي', org: 'اسم الجهة / الشركة', date: 'الفترة الزمنية' },
        course: { title: 'اسم الدورة التدريبية', org: 'الجهة المانحة', date: 'تاريخ الدورة' }
      };
      ['edu', 'exp', 'course'].forEach(type => {
        const c = document.getElementById(type + 'List');
        c.innerHTML = '';
        (state[type] || []).forEach((item, idx) => {
          const div = document.createElement('div');
          div.className = 'dynamic-item';
          div.innerHTML = '<div class="item-controls"><div class="order-btns"><button type="button" class="btn-mini" onclick="moveItem(\\'' + type + '\\',' + idx + ',-1)">▲</button><button type="button" class="btn-mini" onclick="moveItem(\\'' + type + '\\',' + idx + ',1)">▼</button></div><button type="button" class="btn-del" onclick="removeItem(\\'' + type + '\\',' + idx + ')">حذف</button></div>' +
            '<input type="text" placeholder="' + ph[type].title + '" value="' + (item.title || '').replace(/"/g, '&quot;') + '" oninput="updateItem(\\'' + type + '\\',' + idx + ',\\'title\\',this.value)">' +
            '<input type="text" placeholder="' + ph[type].org + '" value="' + (item.org || '').replace(/"/g, '&quot;') + '" oninput="updateItem(\\'' + type + '\\',' + idx + ',\\'org\\',this.value)">' +
            '<input type="text" placeholder="' + ph[type].date + '" value="' + (item.date || '').replace(/"/g, '&quot;') + '" oninput="updateItem(\\'' + type + '\\',' + idx + ',\\'date\\',this.value)">' +
            (type === 'exp' ? '<div class="label-help-row"><label>الوصف الوظيفي</label><button type="button" class="help-icon-btn" aria-label="نصائح كتابة الوصف الوظيفي" onclick="toggleFieldTip(\\'tip-exp-' + idx + '\\')">؟</button></div><div class="help-tip-box" id="tip-exp-' + idx + '">ابدأ بأفعال إنجاز قوية (طوّرت، قدت، حسّنت) وأضف أرقاماً ونسباً قابلة للقياس.</div><textarea rows="2" placeholder="وصف مختصر للمهام..." oninput="updateItem(\\'exp\\',' + idx + ',\\'desc\\',this.value)">' + (item.desc || '') + '</textarea>' : '');
          c.appendChild(div);
        });
      });
    }
    function escapeHtml(str) {
      return String(str || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }
    function updateCV() {
      ['fullName', 'about', 'phone', 'email', 'telegram', 'location'].forEach(id => { state[id] = document.getElementById(id).value; });
      saveState();
      document.getElementById('pName').textContent = state.fullName || 'الاسم';
      document.getElementById('pAbout').textContent = state.about || 'اكتب نبذة مختصرة عنك هنا...';
      const phoneVal = (state.phone || '').trim(); document.getElementById('cPhone').style.display = phoneVal ? 'flex' : 'none'; document.getElementById('pPhone').textContent = phoneVal;
      const emailVal = (state.email || '').trim(); document.getElementById('cEmail').style.display = emailVal ? 'flex' : 'none'; document.getElementById('pEmail').textContent = emailVal;
      let tgVal = (state.telegram || '').trim(); if (tgVal && !tgVal.startsWith('@')) tgVal = '@' + tgVal; document.getElementById('cTelegram').style.display = tgVal ? 'flex' : 'none'; document.getElementById('pTelegram').textContent = tgVal;
      const locVal = (state.location || '').trim(); document.getElementById('cLocation').style.display = locVal ? 'flex' : 'none'; document.getElementById('pLocation').textContent = locVal;
      const eduItems = (state.edu || []).filter(e => e.title || e.org || e.date);
      document.getElementById('block-edu').style.display = eduItems.length ? 'block' : 'none';
      document.getElementById('pEdu').innerHTML = eduItems.map(e => '<div class="edu-item"><div class="edu-title">' + escapeHtml(e.title) + '</div>' + (e.org ? '<div class="edu-inst">' + escapeHtml(e.org) + '</div>' : '') + (e.date ? '<div class="edu-date">' + escapeHtml(e.date) + '</div>' : '') + '</div>').join('');
      const expItems = (state.exp || []).filter(x => x.title || x.org || x.date || x.desc);
      document.getElementById('block-exp').style.display = expItems.length ? 'block' : 'none';
      document.getElementById('pExp').innerHTML = expItems.map(x => '<div class="list-entry"><div class="entry-title">' + escapeHtml(x.title) + '</div><div class="entry-sub">' + [x.org, x.date].filter(Boolean).map(escapeHtml).join(' | ') + '</div>' + (x.desc ? '<div class="entry-desc">' + escapeHtml(x.desc) + '</div>' : '') + '</div>').join('');
      const courseItems = (state.course || []).filter(c => c.title || c.org || c.date);
      document.getElementById('block-course').style.display = courseItems.length ? 'block' : 'none';
      document.getElementById('pCourse').innerHTML = courseItems.map(c => '<div class="list-entry"><div class="entry-title">' + escapeHtml(c.title) + '</div><div class="entry-sub">' + [c.org, c.date].filter(Boolean).map(escapeHtml).join(' | ') + '</div></div>').join('');
      const cleanSkills = (state.skillsList || []).map(s => s.trim()).filter(Boolean);
      document.getElementById('block-skills').style.display = cleanSkills.length ? 'block' : 'none';
      document.getElementById('pSkills').innerHTML = cleanSkills.map(s => '<li>' + escapeHtml(s) + '</li>').join('');
    }
    function saveState() { localStorage.setItem('royal_cv_v7', JSON.stringify(state)); }
    async function renderPaperAtFullScale() {
      const paper = document.getElementById('cvPaper');
      const prevTransform = paper.style.transform;
      const prevMarginBottom = paper.style.marginBottom;
      paper.style.transform = 'scale(1)';
      paper.style.marginBottom = '0px';
      const canvas = await html2canvas(paper, { scale: 2.5, useCORS: true });
      paper.style.transform = prevTransform;
      paper.style.marginBottom = prevMarginBottom;
      return canvas;
    }
    async function downloadImage() {
      const btn = document.getElementById('btnImg'); btn.disabled = true; btn.textContent = 'جاري تجهيز الصورة...';
      try {
        const canvas = await renderPaperAtFullScale();
        const dataUrl = canvas.toDataURL('image/png');
        const fileName = ((state.fullName.trim() || 'CV').replace(/\\s+/g, '_')) + '_CV.png';
        if (window.AndroidBridge && window.AndroidBridge.saveBase64File) {
          window.AndroidBridge.saveBase64File(dataUrl, fileName, 'image/png');
        } else {
          const link = document.createElement('a'); link.download = fileName; link.href = dataUrl; link.click();
        }
      } finally { btn.disabled = false; btn.textContent = 'حفظ كصورة PNG'; }
    }
    async function downloadPDF() {
      const btn = document.getElementById('btnPdf'); btn.disabled = true; btn.textContent = 'جاري إنشاء PDF...';
      try {
        const canvas = await renderPaperAtFullScale();
        const imgData = canvas.toDataURL('image/jpeg', 0.98);
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
        const fileName = ((state.fullName.trim() || 'CV').replace(/\\s+/g, '_')) + '_CV.pdf';
        if (window.AndroidBridge && window.AndroidBridge.saveBase64File) {
          window.AndroidBridge.saveBase64File(pdf.output('datauristring'), fileName, 'application/pdf');
        } else {
          pdf.save(fileName);
        }
      } finally { btn.disabled = false; btn.textContent = 'حفظ كـ PDF'; }
    }
    var previewFitted = false;
    function fitPreviewZoom() {
      var w = window.innerWidth - 20;
      return Math.max(0.38, Math.min(1, Number((w / 794).toFixed(2))));
    }
    function switchTab(tab) {
      if (tab !== 'data' && tab !== 'settings' && tab !== 'preview') tab = 'data';
      document.body.setAttribute('data-tab', tab);
      var btns = document.querySelectorAll('#bottomTabs .tab-btn');
      for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('active', btns[i].getAttribute('data-tab') === tab);
      try { sessionStorage.setItem('royal_cv_tab', tab); } catch (e) {}
      window.scrollTo(0, 0);
      if (tab === 'preview') {
        requestAnimationFrame(function () {
          if (!previewFitted) { previewFitted = true; setPreviewZoom(fitPreviewZoom()); }
          else setPreviewZoom(state.previewZoom || 1);
        });
      }
    }
    function resetAll() { localStorage.removeItem('royal_cv_v7'); location.reload(); }
    window.onload = () => {
      const saved = localStorage.getItem('royal_cv_v7');
      if (saved) {
        const parsed = JSON.parse(saved);
        state = { ...state, ...parsed, fontSizes: { ...state.fontSizes, ...(parsed.fontSizes || {}) }, rightOrder: parsed.rightOrder || ['contact', 'edu', 'skills'], leftOrder: parsed.leftOrder || ['about', 'exp', 'course'], skillsList: Array.isArray(parsed.skillsList) ? parsed.skillsList : [] };
        if (!colorThemes[state.colorTheme]) state.colorTheme = 'royal-green';
        ['fullName', 'about', 'phone', 'email', 'telegram', 'location'].forEach(id => { document.getElementById(id).value = state[id] || ''; });
        document.getElementById('toggleFrame').checked = state.showFrame !== false;
        toggleFrameBorder();
        const activeT = colorThemes[state.colorTheme];
        setUnderlineColor(state.underlineColor || activeT.primary, state.underlineColor === activeT.accent ? 'gold' : 'green');
      } else {
        state.edu = [{ title: '', org: '', date: '' }];
        state.exp = [{ title: '', org: '', date: '', desc: '' }];
        state.course = [{ title: '', org: '', date: '' }];
        state.skillsList = [''];
        state.previewZoom = getAutoMobileZoom();
      }
      applyThemeCssVars(state.colorTheme);
      document.getElementById('toggleHeadingFill').checked = !!state.headingFillEnabled;
      document.getElementById('headingFillColorPicker').value = state.headingFillColor || '#04261f';
      document.getElementById('headingFillOpacitySlider').value = state.headingFillOpacity ?? 1;
      document.getElementById('headingTextColorPicker').value = state.headingTextColor || '#f9f7f2';
      updateHeadingFill();
      document.getElementById('toggleHeadingShadow').checked = !!state.headingShadowEnabled;
      document.getElementById('shadowColorPicker').value = state.headingShadowColor || '#9c855c';
      document.getElementById('shadowOpacitySlider').value = state.headingShadowOpacity ?? 0.45;
      updateHeadingShadow();
      renderSectionOrderControls(); applyFontFamilyUI(); applyLayoutTemplateUI(); renderEditors(); renderSkillsEditor(); updateCV(); applyPhotoUI(); applyAllFontSizes(); selectSection('name'); setPreviewZoom(state.previewZoom || getAutoMobileZoom());
      var startTab = 'data'; try { startTab = sessionStorage.getItem('royal_cv_tab') || 'data'; } catch (e) {}
      switchTab(startTab);
    };
  </script>
</body>
</html>`;
}

export function buildAndroidStudioEntries(appUrl?: string): ZipEntryInput[] {
  // Always load local bundled asset index.html in the APK so the APK works 100% offline
  const { mainActivityKt, androidManifestXml, capacitorConfigJson } =
    generateAndroidProjectFiles('file:///android_asset/www/index.html');

  const rootBuildGradle = `plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
`;

  const settingsGradle = `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "RoyalCVDesigner"
include(":app")
`;

  const gradleProperties = `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`;

  const appBuildGradle = `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.royalcv.designer"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.royalcv.designer"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
}
`;

  const stringsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">مصمم السيرة الذاتية</string>
</resources>
`;

  const githubWorkflow = `name: Build Android APK

on:
  workflow_dispatch:
  push:
    branches: [ main, master ]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'
      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.10.2'
      - name: Build Debug APK
        run: gradle assembleDebug
      - name: Upload APK
        uses: actions/upload-artifact@v4
        with:
          name: RoyalCV-Debug-APK
          path: app/build/outputs/apk/debug/app-debug.apk
`;

  const readmeTxt = `مصمم السيرة الذاتية - مشروع أندرويد جاهز لبناء ملف APK
=====================================================

الطريقة الأولى (بدون تثبيت برامج - عبر GitHub Actions مجاناً):
1. أنشئ مستودعاً جديداً على GitHub.
2. ارفع جميع ملفات هذا المجلد (بما فيها مجلد .github).
3. ادخل إلى تبويب Actions في GitHub وشغّل "Build Android APK".
4. بعد دقيقتين ستجد ملف app-debug.apk جاهزاً للتنزيل في Artifacts.

الطريقة الثانية (عبر Android Studio على جهازك):
1. افتح هذا المجلد داخل Android Studio.
2. انتظر اكتمال مزامنة Gradle.
3. من القائمة العلوية اختر: Build > Build Bundle(s) / APK(s) > Build APK(s).

الطريقة الثالثة (تحويل الرابط المنشور مباشرة إلى APK عبر PWABuilder):
الرابط: ${appUrl || 'استخدم رابط التطبيق المنشور (Shared App URL)'}
`;

  const icLauncherBackgroundXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#04261f"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`;

  const icLauncherForegroundXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <!-- CV paper sheet inside 66dp adaptive safe zone -->
    <path
        android:fillColor="#f9f7f2"
        android:pathData="M37,25 H73 A3,3 0 0,1 76,28 V80 A3,3 0 0,1 73,83 H35 A3,3 0 0,1 32,80 V30 Z" />
    <!-- Folded gold corner -->
    <path
        android:fillColor="#9c855c"
        android:pathData="M32,30 H37 V25 Z" />
    <!-- Inner gold border -->
    <path
        android:fillColor="#00000000"
        android:strokeColor="#9c855c"
        android:strokeWidth="1"
        android:pathData="M35.5,28.5 H72.5 V79.5 H35.5 Z" />
    <!-- Letter C -->
    <path
        android:fillColor="#04261f"
        android:pathData="M51.5,35.5 C48,33.5 43.2,34.8 41.8,38.4 C40.4,42 42.3,46.2 46.2,47.2 C48.4,47.7 50.4,47 51.6,45.6 L49.6,43.8 C48.7,44.7 47.4,45.1 46.2,44.6 C44.4,44 43.6,41.8 44.3,39.7 C45,37.7 47.2,36.8 49.4,37.6 L51.5,35.5 Z" />
    <!-- Letter V -->
    <path
        android:fillColor="#04261f"
        android:pathData="M55,35 H58 L61.5,44.2 L65,35 H68 L63,47 H60 Z" />
    <!-- Gold divider lines -->
    <path
        android:fillColor="#9c855c"
        android:pathData="M39,50.5 H69 V52 H39 Z" />
    <path
        android:fillColor="#9c855c"
        android:pathData="M39,53.2 H69 V54 H39 Z" />
    <!-- Profile badge box -->
    <path
        android:fillColor="#9c855c"
        android:pathData="M58,57.5 H69 V68.5 H58 Z" />
    <path
        android:fillColor="#f9f7f2"
        android:pathData="M63.5,60 A2.2,2.2 0 1,1 63.49,60 Z" />
    <path
        android:fillColor="#f9f7f2"
        android:pathData="M60,67.5 C60,64.8 67,64.8 67,67.5 Z" />
    <!-- Resume lines -->
    <path
        android:fillColor="#04261f"
        android:pathData="M39,58 H55 V60.5 H39 Z" />
    <path
        android:fillColor="#3d4f4b"
        android:pathData="M39,62.5 H55 V64.5 H39 Z" />
    <path
        android:fillColor="#3d4f4b"
        android:pathData="M42,66.5 H55 V68.5 H42 Z" />
    <path
        android:fillColor="#04261f"
        android:pathData="M39,72 H69 V74.2 H39 Z" />
    <path
        android:fillColor="#3d4f4b"
        android:pathData="M39,75.8 H62 V77.5 H39 Z" />
</vector>
`;

  const adaptiveIconXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`;

  return [
    { path: 'build.gradle.kts', content: rootBuildGradle },
    { path: 'settings.gradle.kts', content: settingsGradle },
    { path: 'gradle.properties', content: gradleProperties },
    { path: 'capacitor.config.json', content: capacitorConfigJson },
    { path: 'README_APK.txt', content: readmeTxt },
    { path: '.github/workflows/build-apk.yml', content: githubWorkflow },
    { path: 'app/build.gradle.kts', content: appBuildGradle },
    { path: 'app/src/main/AndroidManifest.xml', content: androidManifestXml },
    { path: 'app/src/main/res/values/strings.xml', content: stringsXml },
    {
      path: 'app/src/main/res/drawable/ic_launcher_background.xml',
      content: icLauncherBackgroundXml,
    },
    {
      path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
      content: icLauncherForegroundXml,
    },
    {
      path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
      content: adaptiveIconXml,
    },
    {
      path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
      content: adaptiveIconXml,
    },
    {
      path: 'app/src/main/res/mipmap-xxxhdpi/ic_launcher.png',
      content: generateCVIconPng({ size: 192 }),
    },
    {
      path: 'app/src/main/res/mipmap-xxxhdpi/ic_launcher_round.png',
      content: generateCVIconPng({ size: 192, round: true }),
    },
    {
      path: 'app/src/main/res/mipmap-xxhdpi/ic_launcher.png',
      content: generateCVIconPng({ size: 144 }),
    },
    {
      path: 'app/src/main/res/mipmap-xxhdpi/ic_launcher_round.png',
      content: generateCVIconPng({ size: 144, round: true }),
    },
    {
      path: 'app/src/main/res/mipmap-mdpi/ic_launcher.png',
      content: generateCVIconPng({ size: 48 }),
    },
    {
      path: 'app/src/main/res/mipmap-mdpi/ic_launcher_round.png',
      content: generateCVIconPng({ size: 48, round: true }),
    },
    {
      path: 'app/src/main/res/mipmap-hdpi/ic_launcher.png',
      content: generateCVIconPng({ size: 72 }),
    },
    {
      path: 'app/src/main/res/mipmap-hdpi/ic_launcher_round.png',
      content: generateCVIconPng({ size: 72, round: true }),
    },
    {
      path: 'app/src/main/res/mipmap-xhdpi/ic_launcher.png',
      content: generateCVIconPng({ size: 96 }),
    },
    {
      path: 'app/src/main/res/mipmap-xhdpi/ic_launcher_round.png',
      content: generateCVIconPng({ size: 96, round: true }),
    },
    {
      path: 'app/src/main/java/com/royalcv/designer/MainActivity.kt',
      content: mainActivityKt,
    },
    {
      path: 'app/src/main/assets/www/index.html',
      content: buildStandaloneAndroidAssetHtml(),
    },
  ];
}

export function createAndroidProjectZip(appUrl?: string): Uint8Array {
  return createZipArchive(buildAndroidStudioEntries(appUrl));
}
