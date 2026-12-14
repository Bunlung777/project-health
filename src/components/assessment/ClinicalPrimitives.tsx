'use client';

import React, { useState } from 'react';
import { MecCategory } from '@/domain/mec';

export function MaterialIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case 'local_hospital':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 3H5c-1.1 0-1.99.9-1.99 2L3 19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-8.5-2h3v-3.5H17v-3h-3.5V7h-3v3.5H7v3h3.5V17z" />
        </svg>
      );
    case 'restart_alt':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 5V2L8 6l4 4V7c3.31 0 6 2.69 6 6 0 2.97-2.17 5.43-5 5.91v2.02c3.95-.49 7-3.85 7-7.93 0-4.42-3.58-8-8-8zm-6 8c0-1.65.67-3.15 1.76-4.24l-1.42-1.42C4.9 8.79 4 10.79 4 13c0 4.08 3.05 7.44 7 7.93v-2.02c-2.83-.48-5-2.94-5-5.91z" />
        </svg>
      );
    case 'menu_book':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M21 5c-1.11-.35-2.33-.5-3.5-.5-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5 1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.3 4.75 1.05.1.05.15.05.25.05.25 0 .5-.25.5-.5V6c-.6-.45-1.25-.75-2-1zm0 13.5c-1.1-.35-2.3-.5-3.5-.5-1.7 0-4.15.65-5.5 1.5V8c1.35-.85 3.8-1.5 5.5-1.5 1.2 0 2.4.15 3.5.5v11.5z" />
        </svg>
      );
    case 'badge':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20 7h-5V4c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2v3H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zM9 12c.83 0 1.5.67 1.5 1.5S9.83 15 9 15s-1.5-.67-1.5-1.5S8.17 12 9 12zm3 6H6v-.75c0-1 2-1.5 3-1.5s3 .5 3 1.5V18zm1-9h-2V4h2v5zm5 7.5h-4V15h4v1.5zm0-3h-4V12h4v1.5z" />
        </svg>
      );
    case 'monitor_heart':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M15.11 12.45L14 10.24l-3.11 6.21c-.16.34-.51.55-.89.55s-.73-.21-.89-.55L7.38 13H2v-2h6c.38 0 .72.21.89.55L10 13.76l3.11-6.21c.34-.68 1.45-.68 1.79 0L16.62 11H22v2h-6c-.38 0-.72-.21-.89-.55z" />
        </svg>
      );
    case 'check_circle':
    case 'verified':
    case 'verified_user':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
        </svg>
      );
    case 'shield':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z" />
        </svg>
      );
    case 'info':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
        </svg>
      );
    case 'warning':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" />
        </svg>
      );
    case 'block':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z" />
        </svg>
      );
    case 'colorize':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.71 5.63l-2.34-2.34a.996.996 0 00-1.41 0l-3.12 3.12-1.93-1.91-1.41 1.41 1.42 1.42L3 16.25V21h4.75l8.92-8.92 1.42 1.42 1.41-1.41-1.92-1.92 3.12-3.12c.4-.4.4-1.03.01-1.42zM6.92 19L5 17.08l8.06-8.06 1.92 1.92L6.92 19z" />
        </svg>
      );
    case 'calendar_month':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 002 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2zM9 14H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2z" />
        </svg>
      );
    case 'pill':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M4.22 11.29l7.07-7.07a6 6 0 018.49 8.49l-7.07 7.07a6 6 0 01-8.49-8.49zm1.41 1.41a4 4 0 005.66 5.66l2.83-2.83-5.66-5.66-2.83 2.83z" />
        </svg>
      );
    case 'vaccines':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19.5 3.5L18 2l-1.5 1.5L15 2l-1.41 1.41 1.5 1.5-2.12 2.12-1.41-1.41-1.41 1.41 1.41 1.41-6.36 6.36c-.78.78-.78 2.05 0 2.83l.71.71-2.42 2.42 1.41 1.41 2.42-2.42.71.71c.78.78 2.05.78 2.83 0l6.36-6.36 1.41 1.41 1.41-1.41-1.41-1.41 2.12-2.12 1.5 1.5L22 9l-1.5-1.5L22 6l-2.5-2.5z" />
        </svg>
      );
    case 'water_drop':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2c0-3.32-2.67-7.25-8-11.8z" />
        </svg>
      );
    case 'fact_check':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20 3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM10 17H5v-2h5v2zm0-4H5v-2h5v2zm0-4H5V7h5v2zm4.82 6L12 12.16l1.41-1.41 1.41 1.42L17.99 9l1.42 1.42L14.82 15z" />
        </svg>
      );
    case 'bolt':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M11 21h-1l1-7H7.5c-.58 0-.57-.32-.38-.66l.1-.16L13 3h1l-1 7h3.5c.49 0 .56.33.47.51l-.07.15L11 21z" />
        </svg>
      );
    case 'chevron_left':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
        </svg>
      );
    case 'chevron_right':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
        </svg>
      );
    case 'expand_more':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z" />
        </svg>
      );
    case 'search':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
        </svg>
      );
    case 'arrow_back':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
        </svg>
      );
    case 'arrow_forward':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z" />
        </svg>
      );
    case 'close':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
        </svg>
      );
    case 'print':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z" />
        </svg>
      );
    case 'save':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z" />
        </svg>
      );
    default:
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
        </svg>
      );
  }
}

export function getCategoryStyle(cat: MecCategory) {
  if (cat === 1) {
    return {
      pillClass: 'bg-[#E7F3ED] text-[#16563C] border border-[#c3e0d1]',
      boxClass: 'bg-[#F2F8F5] border-[#cce3d7] text-[#16563C]',
      dotClass: 'bg-[#16563C]',
      shortText: 'MEC Cat 1',
      compactText: 'Cat 1',
      titleText: 'Category 1: ใช้ได้ปลอดภัยสูง (ไม่มีข้อห้าม)',
      actionText: 'เจ้าหน้าที่ รพ.สต. จ่ายยา/ให้บริการได้ทันที',
      iconName: 'verified',
    };
  }
  if (cat === 2) {
    return {
      pillClass: 'bg-[#EBF4F7] text-[#1A505D] border border-[#c4dce4]',
      boxClass: 'bg-[#F1F7F9] border-[#cde0e7] text-[#1A505D]',
      dotClass: 'bg-[#1A505D]',
      shortText: 'MEC Cat 2',
      compactText: 'Cat 2',
      titleText: 'Category 2: ข้อดีมากกว่าความเสี่ยง (ใช้ได้แต่ควรติดตามผล)',
      actionText: 'ให้บริการที่ รพ.สต. ได้ พร้อมให้คำแนะนำเพิ่มเติม',
      iconName: 'check_circle',
    };
  }
  if (cat === 3) {
    return {
      pillClass: 'bg-[#FBF1E3] text-[#7D490D] border border-[#ebd3b0]',
      boxClass: 'bg-[#FCF7F0] border-[#edd7b8] text-[#7D490D]',
      dotClass: 'bg-[#9a5c12]',
      shortText: 'MEC Cat 3',
      compactText: 'Cat 3',
      titleText:
        'Category 3: ไม่แนะนำให้ใช้ / ไม่ควรใช้วิธีนี้ (ความเสี่ยงมากกว่าประโยชน์ / ควรหลีกเลี่ยง)',
      actionText: 'ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)',
      iconName: 'warning',
    };
  }
  return {
    pillClass: 'bg-[#FCEAEA] text-[#8F1D1D] border border-[#efc4c4]',
    boxClass: 'bg-[#FDF3F3] border-[#f0c7c7] text-[#8F1D1D]',
    dotClass: 'bg-[#b42323]',
    shortText: 'MEC Cat 4',
    compactText: 'Cat 4',
    titleText: 'Category 4: ห้ามใช้วิธีนี้โดยเด็ดขาด (Absolute Contraindication)',
    actionText: 'ห้ามให้บริการวิธีนี้เด็ดขาด / ส่งต่อ รพ.ชุมชน',
    iconName: 'block',
  };
}

export type DisclosureTone = 'safe' | 'info' | 'warning' | 'danger' | 'neutral';

const TONE_STYLES: Record<
  DisclosureTone,
  {
    wrapper: string;
    divider: string;
    toggleBtn: string;
  }
> = {
  safe: {
    wrapper: 'bg-[#F2F8F5] border-[#cce3d7] text-[#16563C]',
    divider: 'border-[#d3e8dc]',
    toggleBtn: 'text-[#16563C] hover:bg-[#e5f3eb]',
  },
  info: {
    wrapper: 'bg-[#F1F7F9] border-[#cde0e7] text-[#1A505D]',
    divider: 'border-[#d4e5eb]',
    toggleBtn: 'text-[#1A505D] hover:bg-[#e3eff4]',
  },
  warning: {
    wrapper: 'bg-[#FCF7F0] border-[#edd7b8] text-[#7D490D]',
    divider: 'border-[#efddc3]',
    toggleBtn: 'text-[#7D490D] hover:bg-[#f6ead8]',
  },
  danger: {
    wrapper: 'bg-[#FDF3F3] border-[#f0c7c7] text-[#8F1D1D]',
    divider: 'border-[#f2d2d2]',
    toggleBtn: 'text-[#8F1D1D] hover:bg-[#f9e3e3]',
  },
  neutral: {
    wrapper: 'bg-[#fcf8f9] border-[#ead7dd] text-[#28161c]',
    divider: 'border-[#f0e0e5]',
    toggleBtn: 'text-[#9e2d50] hover:bg-[#f6e8ec]',
  },
};

interface ClinicalDisclosureProps {
  tone?: DisclosureTone;
  summary: React.ReactNode;
  children?: React.ReactNode;
  detailLabel?: string;
  hideLabel?: string;
  defaultOpen?: boolean;
  id?: string;
  className?: string;
}

/**
 * Progressive-disclosure clinical callout:
 * Shows the concise scannable verdict immediately while keeping 100% of the
 * detailed clinical rationale accessible in 1 tap (and always visible when printing).
 */
export function ClinicalDisclosure({
  tone = 'neutral',
  summary,
  children,
  detailLabel = 'ดูเหตุผลทางการแพทย์',
  hideLabel = 'ซ่อนเหตุผล',
  defaultOpen = false,
  id,
  className = '',
}: ClinicalDisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);
  const style = TONE_STYLES[tone];

  return (
    <div
      id={id}
      className={`rounded-xl border px-3 py-2.5 text-[12.5px] leading-relaxed ${style.wrapper} ${className}`}
    >
      <div className="flex flex-col gap-1.5">
        <div className="min-w-0">{summary}</div>
        {children && (
          <div className="no-print">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              className={`inline-flex items-center gap-1 -ml-1.5 px-1.5 py-0.5 rounded-md text-[12px] font-semibold transition-colors cursor-pointer ${style.toggleBtn}`}
            >
              <span>{open ? hideLabel : detailLabel}</span>
              <MaterialIcon
                name="expand_more"
                className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
              />
            </button>
          </div>
        )}
      </div>

      {children && (
        <div
          className={`${
            open ? 'block' : 'hidden print:block'
          } mt-2 pt-2 border-t ${style.divider} text-[12.5px] leading-relaxed space-y-1.5 font-normal`}
        >
          {children}
        </div>
      )}
    </div>
  );
}

interface AccordionSectionProps {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  iconName?: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  className?: string;
}

export function AccordionSection({
  title,
  subtitle,
  badge,
  iconName,
  open,
  onToggle,
  children,
  className = '',
}: AccordionSectionProps) {
  return (
    <div className={`rounded-xl border border-[#ebd9df] bg-white overflow-hidden ${className}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left bg-[#fcf8f9] hover:bg-[#f8eff2] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {iconName && (
            <MaterialIcon name={iconName} className="w-[18px] h-[18px] text-[#9e2d50] shrink-0" />
          )}
          <div className="min-w-0">
            <div className="text-[13.5px] font-bold text-[#241419] leading-snug">{title}</div>
            {subtitle && (
              <div className="text-[11.5px] text-[#664e56] leading-snug mt-0.5">{subtitle}</div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {badge}
          <MaterialIcon
            name="expand_more"
            className={`w-5 h-5 text-[#765660] transition-transform duration-200 ${
              open ? 'rotate-180' : ''
            }`}
          />
        </div>
      </button>
      {open && <div className="border-t border-[#f0e1e6] bg-white">{children}</div>}
    </div>
  );
}
