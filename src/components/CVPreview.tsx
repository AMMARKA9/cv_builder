import React, { useEffect, useState } from 'react';
import type {
  AnySectionKey,
  CVState,
  FontSectionKey,
  LeftSectionKey,
  RightSectionKey,
} from '../types/cv';
import {
  computeCVPaperVars,
  filterCleanSkills,
  filterPopulatedItems,
  formatTelegramHandle,
  normalizeLayoutTemplate,
} from '../utils/cvLogic';
import { CVPhotoAvatar } from './CVPhotoAvatar';

interface CVPreviewProps {
  state: CVState;
  zoom: number;
  paperRef: React.RefObject<HTMLDivElement | null>;
  onSelectSection: (section: FontSectionKey) => void;
  onSelectPhoto?: () => void;
}

export const CVPreview: React.FC<CVPreviewProps> = ({
  state,
  zoom,
  paperRef,
  onSelectSection,
  onSelectPhoto,
}) => {
  const paperVars = computeCVPaperVars(state) as React.CSSProperties;
  const layoutTemplate = normalizeLayoutTemplate(state.layoutTemplate);
  const [paperHeight, setPaperHeight] = useState(1123);

  useEffect(() => {
    const el = paperRef.current;
    if (!el) return;
    const syncHeight = () => {
      const measured = Math.max(1123, el.scrollHeight || 1123);
      setPaperHeight(measured);
    };
    syncHeight();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(syncHeight);
    observer.observe(el);
    return () => observer.disconnect();
  }, [paperRef, state]);

  const phoneVal = (state.phone || '').trim();
  const emailVal = (state.email || '').trim();
  const tgVal = formatTelegramHandle(state.telegram);
  const locVal = (state.location || '').trim();

  const eduItems = filterPopulatedItems(state.edu);
  const expItems = filterPopulatedItems(state.exp);
  const courseItems = filterPopulatedItems(state.course);
  const cleanSkills = filterCleanSkills(state.skillsList);

  const renderContactItems = () => (
    <>
      {phoneVal && (
        <button
          type="button"
          onClick={() => onSelectSection('contact')}
          className="cv-contact-item bg-transparent border-0 p-0 text-right cursor-pointer"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
          </svg>
          <span dir="ltr">{phoneVal}</span>
        </button>
      )}
      {emailVal && (
        <button
          type="button"
          onClick={() => onSelectSection('contact')}
          className="cv-contact-item bg-transparent border-0 p-0 text-right cursor-pointer"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
          </svg>
          <span>{emailVal}</span>
        </button>
      )}
      {tgVal && (
        <button
          type="button"
          onClick={() => onSelectSection('contact')}
          className="cv-contact-item bg-transparent border-0 p-0 text-right cursor-pointer"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
          </svg>
          <span dir="ltr">{tgVal}</span>
        </button>
      )}
      {locVal && (
        <button
          type="button"
          onClick={() => onSelectSection('contact')}
          className="cv-contact-item bg-transparent border-0 p-0 text-right cursor-pointer"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
          </svg>
          <span>{locVal}</span>
        </button>
      )}
      {!phoneVal && !emailVal && !tgVal && !locVal && (
        <button
          type="button"
          onClick={() => onSelectSection('contact')}
          className="text-right bg-transparent border-0 p-0 opacity-60 cursor-pointer"
        >
          أضف رقم الهاتف أو البريد من تبويب البيانات
        </button>
      )}
    </>
  );

  const renderRightBlock = (key: RightSectionKey) => {
    if (key === 'contact') {
      return (
        <div key="contact" className="cv-section-block" data-sec="contact">
          <h3 className="cv-section-title">
            <button
              type="button"
              onClick={() => onSelectSection('headings')}
              aria-label="تحديد خط عناوين الأقسام الرئيسية"
              className="w-full text-right bg-transparent border-0 p-0 font-inherit text-inherit cursor-pointer"
            >
              معلومات التواصل
            </button>
          </h3>
          <div className="cv-contact-list">{renderContactItems()}</div>
        </div>
      );
    }

    if (key === 'edu') {
      if (eduItems.length === 0) return null;
      return (
        <div key="edu" className="cv-section-block" data-sec="edu">
          <h3 className="cv-section-title">
            <button
              type="button"
              onClick={() => onSelectSection('headings')}
              aria-label="تحديد خط عناوين الأقسام الرئيسية"
              className="w-full text-right bg-transparent border-0 p-0 font-inherit text-inherit cursor-pointer"
            >
              التعليم
            </button>
          </h3>
          <div className="cv-edu-list">
            {eduItems.map((item, idx) => (
              <div key={idx} className="cv-edu-item">
                <button
                  type="button"
                  onClick={() => onSelectSection('edu')}
                  className="w-full text-right bg-transparent border-0 p-0 cursor-pointer"
                >
                  {item.title && <div className="cv-edu-title">{item.title}</div>}
                  {item.org && <div className="cv-edu-inst">{item.org}</div>}
                  {item.date && <div className="cv-edu-date">{item.date}</div>}
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (key === 'skills') {
      if (cleanSkills.length === 0) return null;
      return (
        <div key="skills" className="cv-section-block" data-sec="skills">
          <h3 className="cv-section-title">
            <button
              type="button"
              onClick={() => onSelectSection('headings')}
              aria-label="تحديد خط عناوين الأقسام الرئيسية"
              className="w-full text-right bg-transparent border-0 p-0 font-inherit text-inherit cursor-pointer"
            >
              المهارات
            </button>
          </h3>
          <ul className="cv-skills-list">
            {cleanSkills.map((skill, idx) => (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() => onSelectSection('skills')}
                  className="w-full text-right bg-transparent border-0 p-0 text-inherit cursor-pointer"
                >
                  {skill}
                </button>
              </li>
            ))}
          </ul>
        </div>
      );
    }

    return null;
  };

  const renderLeftBlock = (key: LeftSectionKey) => {
    if (key === 'about') {
      return (
        <div key="about" className="cv-section-block" data-sec="about">
          <h3 className="cv-section-title">
            <button
              type="button"
              onClick={() => onSelectSection('headings')}
              aria-label="تحديد خط عناوين الأقسام الرئيسية"
              className="w-full text-right bg-transparent border-0 p-0 font-inherit text-inherit cursor-pointer"
            >
              نبذة عني
            </button>
          </h3>
          <button
            type="button"
            onClick={() => onSelectSection('about')}
            className="cv-about-text w-full bg-transparent border-0 p-0 cursor-pointer"
          >
            {state.about || 'اكتب نبذة مختصرة عنك هنا...'}
          </button>
        </div>
      );
    }

    if (key === 'exp') {
      if (expItems.length === 0) return null;
      return (
        <div key="exp" className="cv-section-block" data-sec="exp">
          <h3 className="cv-section-title">
            <button
              type="button"
              onClick={() => onSelectSection('headings')}
              aria-label="تحديد خط عناوين الأقسام الرئيسية"
              className="w-full text-right bg-transparent border-0 p-0 font-inherit text-inherit cursor-pointer"
            >
              الخبرات العملية
            </button>
          </h3>
          <div className="cv-exp-list">
            {expItems.map((item, idx) => (
              <div key={idx} className="cv-list-entry">
                <button
                  type="button"
                  onClick={() => onSelectSection('exp')}
                  className="w-full text-right bg-transparent border-0 p-0 cursor-pointer"
                >
                  {item.title && <div className="cv-entry-title">{item.title}</div>}
                  {(item.org || item.date) && (
                    <div className="cv-entry-sub">
                      {[item.org, item.date].filter(Boolean).join(' | ')}
                    </div>
                  )}
                  {item.desc && <div className="cv-entry-desc">{item.desc}</div>}
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (key === 'course') {
      if (courseItems.length === 0) return null;
      return (
        <div key="course" className="cv-section-block" data-sec="course">
          <h3 className="cv-section-title">
            <button
              type="button"
              onClick={() => onSelectSection('headings')}
              aria-label="تحديد خط عناوين الأقسام الرئيسية"
              className="w-full text-right bg-transparent border-0 p-0 font-inherit text-inherit cursor-pointer"
            >
              الدورات التدريبية
            </button>
          </h3>
          <div className="cv-course-list">
            {courseItems.map((item, idx) => (
              <div key={idx} className="cv-list-entry">
                <button
                  type="button"
                  onClick={() => onSelectSection('course')}
                  className="w-full text-right bg-transparent border-0 p-0 cursor-pointer"
                >
                  {item.title && <div className="cv-entry-title">{item.title}</div>}
                  {(item.org || item.date) && (
                    <div className="cv-entry-sub">
                      {[item.org, item.date].filter(Boolean).join(' | ')}
                    </div>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  const renderAnyBlock = (key: AnySectionKey) => {
    if (key === 'contact' || key === 'edu' || key === 'skills') {
      return renderRightBlock(key);
    }
    return renderLeftBlock(key);
  };

  const nameHeading = (
    <div className="cv-name-heading" data-sec="name">
      <button
        type="button"
        onClick={() => onSelectSection('name')}
        aria-label="تحديد خط الاسم"
        className="w-full text-right bg-transparent border-0 p-0 font-inherit text-inherit cursor-pointer"
      >
        {state.fullName || 'الاسم'}
      </button>
    </div>
  );

  const photoAvatar = (
    <CVPhotoAvatar
      photoUrl={state.photoUrl}
      shape={state.photoShape}
      fullName={state.fullName}
      onSelectPhoto={onSelectPhoto}
    />
  );

  return (
    <div
      className="relative flex justify-center items-start w-full overflow-x-auto pb-4"
      style={{
        minHeight: `${Math.round(paperHeight * zoom + 24)}px`,
      }}
    >
      <div
        style={{
          width: `${Math.round(794 * zoom)}px`,
          height: `${Math.round(paperHeight * zoom)}px`,
          position: 'relative',
          flexShrink: 0,
        }}
      >
        <div
          ref={paperRef}
          id="cvPaper"
          data-testid="cv-paper"
          data-layout={layoutTemplate}
          className="cv-paper"
          style={{
            ...paperVars,
            transform: `scale(${zoom})`,
            transformOrigin: 'top right',
            position: 'absolute',
            top: 0,
            right: 0,
          }}
        >
          <div className={`cv-inner-frame ${state.showFrame ? '' : 'no-border'}`}>
            {layoutTemplate === 'classic-two-col' && (
              <>
                <div className="cv-header-row">
                  {nameHeading}
                  {photoAvatar}
                </div>
                <div className="cv-gold-double-line" />
                <div className="cv-columns-grid">
                  <div className="cv-column-stack">
                    {state.rightOrder.map((secKey) => renderRightBlock(secKey))}
                  </div>
                  <div className="cv-vertical-divider" />
                  <div className="cv-column-stack">
                    {state.leftOrder.map((secKey) => renderLeftBlock(secKey))}
                  </div>
                </div>
              </>
            )}

            {layoutTemplate === 'single-column' && (
              <>
                <div className="cv-header-row">
                  {nameHeading}
                  {photoAvatar}
                </div>
                <div className="cv-gold-double-line" />
                <div className="cv-single-stack">
                  {state.singleOrder.map((secKey) => renderAnyBlock(secKey))}
                </div>
              </>
            )}

            {layoutTemplate === 'modern-sidebar' && (
              <div className="cv-sidebar-layout">
                <aside className="cv-sidebar-aside">
                  {state.photoUrl && <div className="cv-sidebar-photo-slot">{photoAvatar}</div>}
                  {state.rightOrder.map((secKey) => renderRightBlock(secKey))}
                </aside>
                <div className="cv-sidebar-main">
                  {nameHeading}
                  <div className="cv-gold-double-line" />
                  {state.leftOrder.map((secKey) => renderLeftBlock(secKey))}
                </div>
              </div>
            )}

            {layoutTemplate === 'executive-banner' && (
              <>
                <div className="cv-exec-banner">
                  <div className="cv-header-row">
                    {nameHeading}
                    {photoAvatar}
                  </div>
                  <div className="cv-exec-contact-bar" data-sec="contact">
                    {renderContactItems()}
                  </div>
                </div>
                <div className="cv-exec-body">
                  {state.singleOrder
                    .filter((secKey) => secKey !== 'contact')
                    .map((secKey) => renderAnyBlock(secKey))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
