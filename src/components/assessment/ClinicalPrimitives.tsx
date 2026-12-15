'use client';

import React, { useState } from 'react';
import { MecCategory } from '@/domain/mec';

/**
 * Consistent 2px-stroke clinical icon set (Lucide-aligned geometry, zero emoji).
 */
export function MaterialIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: string;
  className?: string;
}) {
  const strokeProps = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.85,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
    className,
  };

  switch (name) {
    case 'local_hospital':
      return (
        <svg {...strokeProps}>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M12 8v8" />
          <path d="M8 12h8" />
        </svg>
      );
    case 'restart_alt':
      return (
        <svg {...strokeProps}>
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
        </svg>
      );
    case 'menu_book':
      return (
        <svg {...strokeProps}>
          <path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" />
          <path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" />
        </svg>
      );
    case 'badge':
      return (
        <svg {...strokeProps}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="9" cy="10" r="2" />
          <path d="M6 16a3 3 0 0 1 6 0" />
          <path d="M15 9h3" />
          <path d="M15 13h3" />
        </svg>
      );
    case 'monitor_heart':
      return (
        <svg {...strokeProps}>
          <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />
        </svg>
      );
    case 'check':
      return (
        <svg {...strokeProps} strokeWidth={2.2}>
          <path d="M5 13l4 4L19 7" />
        </svg>
      );
    case 'check_circle':
    case 'verified':
    case 'verified_user':
      return (
        <svg {...strokeProps}>
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 12.5l2.5 2.5 4.5-5" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...strokeProps}>
          <path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z" />
          <path d="M9.5 12l2 2 3.5-3.5" />
        </svg>
      );
    case 'info':
      return (
        <svg {...strokeProps}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
      );
    case 'warning':
      return (
        <svg {...strokeProps}>
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
        </svg>
      );
    case 'block':
      return (
        <svg {...strokeProps}>
          <circle cx="12" cy="12" r="9" />
          <path d="M5.64 5.64l12.72 12.72" />
        </svg>
      );
    case 'colorize':
      return (
        <svg {...strokeProps}>
          <path d="M18 2l4 4" />
          <path d="M17 7l3-3" />
          <path d="M19 9l-9.5 9.5a2.1 2.1 0 0 1-1.5.6H5v-3c0-.6.2-1.1.6-1.5L15 5l4 4z" />
          <path d="M3 21l2-2" />
        </svg>
      );
    case 'calendar_month':
      return (
        <svg {...strokeProps}>
          <rect x="3" y="4" width="18" height="17" rx="2" />
          <path d="M8 2v4" />
          <path d="M16 2v4" />
          <path d="M3 10h18" />
        </svg>
      );
    case 'pill':
      return (
        <svg {...strokeProps}>
          <path d="M10.5 20.5l10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7z" />
          <path d="M8.5 8.5l7 7" />
        </svg>
      );
    case 'vaccines':
      return (
        <svg {...strokeProps}>
          <path d="M18 2l4 4" />
          <path d="M17 7l3-3" />
          <path d="M19 9l-8.5 8.5a2 2 0 0 1-2.8 0l-1.2-1.2a2 2 0 0 1 0-2.8L15 5" />
          <path d="M9 11l4 4" />
          <path d="M5 19l-3 3" />
          <path d="M14 4l6 6" />
        </svg>
      );
    case 'water_drop':
      return (
        <svg {...strokeProps}>
          <path d="M12 2.7l5.7 6.3a8 8 0 1 1-11.4 0L12 2.7z" />
        </svg>
      );
    case 'fact_check':
      return (
        <svg {...strokeProps}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M7 9h5" />
          <path d="M7 13h5" />
          <path d="M14.5 11.5l1.5 1.5 3-3" />
        </svg>
      );
    case 'bolt':
      return (
        <svg {...strokeProps}>
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
    case 'lock':
      return (
        <svg {...strokeProps}>
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      );
    case 'chevron_left':
      return (
        <svg {...strokeProps}>
          <path d="M15 18l-6-6 6-6" />
        </svg>
      );
    case 'chevron_right':
      return (
        <svg {...strokeProps}>
          <path d="M9 18l6-6-6-6" />
        </svg>
      );
    case 'expand_more':
      return (
        <svg {...strokeProps}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      );
    case 'search':
      return (
        <svg {...strokeProps}>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
      );
    case 'arrow_back':
      return (
        <svg {...strokeProps}>
          <path d="M19 12H5" />
          <path d="M11 18l-6-6 6-6" />
        </svg>
      );
    case 'arrow_forward':
      return (
        <svg {...strokeProps}>
          <path d="M5 12h14" />
          <path d="M13 6l6 6-6 6" />
        </svg>
      );
    case 'close':
      return (
        <svg {...strokeProps}>
          <path d="M18 6L6 18" />
          <path d="M6 6l12 12" />
        </svg>
      );
    case 'print':
      return (
        <svg {...strokeProps}>
          <path d="M6 9V3h12v6" />
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <rect x="6" y="14" width="12" height="7" />
        </svg>
      );
    case 'save':
      return (
        <svg {...strokeProps}>
          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
          <path d="M17 21v-8H7v8" />
          <path d="M7 3v5h8" />
        </svg>
      );
    default:
      return (
        <svg {...strokeProps}>
          <circle cx="12" cy="12" r="8" />
        </svg>
      );
  }
}

export function getCategoryStyle(cat: MecCategory) {
  if (cat === 1) {
    return {
      pillClass: 'bg-[#ECFDF3] text-[#14532D] border border-[#A7E3C1]',
      boxClass: 'bg-[#ECFDF3] border-[#A7E3C1] text-[#14532D]',
      dotClass: 'bg-[#16A34A]',
      shortText: 'Category 1',
      compactText: 'Cat 1',
      statusLabel: 'ใช้ได้ไม่มีข้อห้าม',
      titleText: 'Category 1: ใช้ได้ไม่มีข้อห้าม (No restriction for use)',
      actionText: 'เจ้าหน้าที่ รพ.สต. จ่ายยาหรือให้บริการได้ทันที',
      iconName: 'verified',
    };
  }
  if (cat === 2) {
    return {
      pillClass: 'bg-[#EFFAF8] text-[#115E59] border border-[#B2DFD8]',
      boxClass: 'bg-[#EFFAF8] border-[#B2DFD8] text-[#115E59]',
      dotClass: 'bg-[#0D9488]',
      shortText: 'Category 2',
      compactText: 'Cat 2',
      statusLabel: 'ใช้ได้ ควรติดตามผล',
      titleText: 'Category 2: ข้อดีมากกว่าความเสี่ยง (Generally use)',
      actionText: 'ให้บริการที่ รพ.สต. ได้ พร้อมให้คำแนะนำและติดตามผลเพิ่มเติม',
      iconName: 'check_circle',
    };
  }
  if (cat === 3) {
    return {
      pillClass: 'bg-[#FFF7ED] text-[#9A3412] border border-[#FDBA74]',
      boxClass: 'bg-[#FFF7ED] border-[#FDBA74] text-[#9A3412]',
      dotClass: 'bg-[#EA580C]',
      shortText: 'Category 3',
      compactText: 'Cat 3',
      statusLabel: 'ไม่แนะนำ / ปรึกษาแพทย์',
      titleText: 'Category 3: ความเสี่ยงมากกว่าข้อดี ไม่แนะนำให้ใช้',
      actionText: 'ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)',
      iconName: 'warning',
    };
  }
  return {
    pillClass: 'bg-[#FEF2F2] text-[#991B1B] border border-[#FCA5A5]',
    boxClass: 'bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]',
    dotClass: 'bg-[#DC2626]',
    shortText: 'Category 4',
    compactText: 'Cat 4',
    statusLabel: 'ห้ามใช้เด็ดขาด',
    titleText: 'Category 4: ห้ามใช้วิธีนี้โดยเด็ดขาด (Unacceptable health risk)',
    actionText: 'ห้ามให้บริการวิธีนี้เด็ดขาด พิจารณาทางเลือกอื่นหรือส่งต่อ รพ.ชุมชน',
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
    wrapper: 'bg-[#ECFDF3] border-[#A7E3C1] text-[#14532D]',
    divider: 'border-[#BBECD0]',
    toggleBtn: 'text-[#14532D] hover:bg-[#DCFCE7]',
  },
  info: {
    wrapper: 'bg-[#EFFAF8] border-[#B2DFD8] text-[#115E59]',
    divider: 'border-[#C6E8E2]',
    toggleBtn: 'text-[#115E59] hover:bg-[#DDF4F0]',
  },
  warning: {
    wrapper: 'bg-[#FFF7ED] border-[#FDBA74] text-[#9A3412]',
    divider: 'border-[#FED7AA]',
    toggleBtn: 'text-[#9A3412] hover:bg-[#FFEDD5]',
  },
  danger: {
    wrapper: 'bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]',
    divider: 'border-[#FECACA]',
    toggleBtn: 'text-[#991B1B] hover:bg-[#FEE2E2]',
  },
  neutral: {
    wrapper: 'bg-[#F8F9FB] border-[#E2E6EC] text-[#1B212A]',
    divider: 'border-[#E2E6EC]',
    toggleBtn: 'text-[#9E2D50] hover:bg-[#FDF5F7]',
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
 * Shows concise scannable verdict immediately while keeping full clinical rationale
 * accessible in 1 click (and always visible when printing).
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
      className={`rounded-[8px] border px-3.5 py-2.5 text-[13px] leading-relaxed ${style.wrapper} ${className}`}
    >
      <div className="flex flex-col gap-1.5">
        <div className="min-w-0">{summary}</div>
        {children && (
          <div className="no-print">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              className={`inline-flex items-center gap-1 -ml-1.5 px-1.5 py-0.5 rounded-[6px] text-[12px] font-semibold transition-colors cursor-pointer ${style.toggleBtn}`}
            >
              <span>{open ? hideLabel : detailLabel}</span>
              <MaterialIcon
                name="expand_more"
                className={`w-4 h-4 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
              />
            </button>
          </div>
        )}
      </div>

      {children && (
        <div
          className={`${
            open ? 'block' : 'hidden print:block'
          } mt-2 pt-2 border-t ${style.divider} text-[13px] leading-relaxed space-y-1.5 font-normal`}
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
    <div className={`rounded-[8px] border border-[#E2E6EC] bg-white overflow-hidden ${className}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left bg-[#F8F9FB] hover:bg-[#F1F3F6] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {iconName && (
            <MaterialIcon name={iconName} className="w-[18px] h-[18px] text-[#9E2D50] shrink-0" />
          )}
          <div className="min-w-0">
            <div className="text-[14px] font-semibold text-[#1B212A] leading-snug">{title}</div>
            {subtitle && (
              <div className="text-[12px] text-[#4E5968] leading-snug mt-0.5">{subtitle}</div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {badge}
          <MaterialIcon
            name="expand_more"
            className={`w-[18px] h-[18px] text-[#687385] transition-transform duration-150 ${
              open ? 'rotate-180' : ''
            }`}
          />
        </div>
      </button>
      {open && <div className="border-t border-[#E2E6EC] bg-white">{children}</div>}
    </div>
  );
}
