'use client';

import React, { useState } from 'react';
import {
  ContraceptiveMethodId,
  FullMecEvaluation,
  PatientAssessmentState,
} from '@/domain/mec';
import { getCategoryStyle, MaterialIcon } from './ClinicalPrimitives';

export interface PatientSummaryMetrics {
  age: number;
  bmi: number;
  bmiSubText: string;
  sbp: number;
  dbp: number;
  bpIsStage1: boolean;
  bpIsStage2: boolean;
  bpSubText: string;
  smkSummaryText: string;
  smkSubText: string;
  isHeavySmokerOver35: boolean;
  anyPreg: boolean;
  rfChecked: boolean;
}

interface PatientSummaryProps {
  currentStep: number;
  state: PatientAssessmentState;
  evaluation: FullMecEvaluation;
  metrics: PatientSummaryMetrics;
  onSelectMethod: (methodId: ContraceptiveMethodId) => void;
}

const SIDEBAR_METHODS: { id: ContraceptiveMethodId; label: string; code: string }[] = [
  { id: 'IMPLANT', label: 'ยาฝังคุมกำเนิด', code: 'Implant' },
  { id: 'COC', label: 'ยาเม็ดฮอร์โมนรวม', code: 'COC' },
  { id: 'POP', label: 'ยาเม็ดฮอร์โมนเดี่ยว', code: 'POP' },
  { id: 'DMPA', label: 'ยาฉีดคุมกำเนิด', code: 'DMPA' },
  { id: 'CU_IUD', label: 'ห่วงอนามัยทองแดง', code: 'Cu-IUD' },
];

type MetricTone = 'safe' | 'warning' | 'danger' | 'neutral';

const METRIC_TONE_BADGE: Record<MetricTone, string> = {
  safe: 'bg-[#ECFDF3] text-[#14532D] border border-[#A7E3C1]',
  warning: 'bg-[#FFF7ED] text-[#9A3412] border border-[#FDBA74]',
  danger: 'bg-[#FEF2F2] text-[#991B1B] border border-[#FCA5A5]',
  neutral: 'bg-[#F8F9FB] text-[#4E5968] border border-[#E2E6EC]',
};

const METRIC_TONE_VALUE: Record<MetricTone, string> = {
  safe: 'text-[#1B212A]',
  warning: 'text-[#9A3412]',
  danger: 'text-[#991B1B]',
  neutral: 'text-[#1B212A]',
};

function SummaryMetricGrid({
  state,
  metrics,
  columns = 2,
}: {
  state: PatientAssessmentState;
  metrics: PatientSummaryMetrics;
  columns?: 2 | 3;
}) {
  const {
    age,
    bmi,
    bmiSubText,
    sbp,
    dbp,
    bpIsStage1,
    bpIsStage2,
    bpSubText,
    smkSummaryText,
    smkSubText,
    isHeavySmokerOver35,
    anyPreg,
    rfChecked,
  } = metrics;

  const ageTone: MetricTone = age >= 35 ? 'warning' : 'safe';
  const bmiTone: MetricTone = bmi >= 30 ? 'warning' : 'safe';
  const bpTone: MetricTone = bpIsStage2 ? 'danger' : bpIsStage1 ? 'warning' : 'safe';
  const smkTone: MetricTone =
    state.smokingStatus === 'none'
      ? 'safe'
      : isHeavySmokerOver35
      ? 'danger'
      : 'warning';
  const pregTone: MetricTone =
    !anyPreg && state.uptResult === 'positive'
      ? 'danger'
      : anyPreg
      ? 'safe'
      : 'warning';
  const rfTone: MetricTone = rfChecked ? 'danger' : 'safe';

  const items: {
    id: string;
    subId?: string;
    label: string;
    value: string;
    unit?: string;
    badge: string;
    tone: MetricTone;
  }[] = [
    {
      id: 'summary-age',
      subId: 'summary-age-sub',
      label: 'อายุ',
      value: `${age}`,
      unit: 'ปี',
      badge: age >= 35 ? '≥ 35 ปี เฝ้าระวัง' : 'วัยเจริญพันธุ์',
      tone: ageTone,
    },
    {
      id: 'summary-bmi',
      subId: 'summary-bmi-sub',
      label: 'ดัชนีมวลกาย (BMI)',
      value: bmi.toFixed(1),
      unit: 'kg/m²',
      badge: bmiSubText,
      tone: bmiTone,
    },
    {
      id: 'summary-bp',
      subId: 'summary-bp-sub',
      label: 'ความดันโลหิต (BP)',
      value: `${sbp}/${dbp}`,
      unit: 'mmHg',
      badge: bpSubText,
      tone: bpTone,
    },
    {
      id: 'summary-smoking',
      subId: 'summary-smoking-sub',
      label: 'การสูบบุหรี่',
      value: smkSummaryText,
      badge: smkSubText,
      tone: smkTone,
    },
    {
      id: 'summary-preg',
      label: 'การตั้งครรภ์',
      value: anyPreg ? 'ผ่านเกณฑ์' : state.uptResult === 'positive' ? 'ตั้งครรภ์' : 'ตรวจ UPT',
      badge: anyPreg
        ? 'Quick Start ได้'
        : state.uptResult === 'positive'
        ? 'ส่งต่อ ANC'
        : state.uptResult === 'negative'
        ? 'UPT = ลบ'
        : 'รอผลตรวจ',
      tone: pregTone,
    },
    {
      id: 'summary-rf',
      label: 'ภาวะเสี่ยง (Red Flags)',
      value: rfChecked ? 'ตรวจพบ' : 'ไม่พบ',
      badge: rfChecked ? 'มีข้อห้าม Cat 4' : 'ปลอดภัยเริ่มใช้',
      tone: rfTone,
    },
  ];

  return (
    <div
      className={`grid ${
        columns === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'
      } gap-2.5`}
    >
      {items.map((item) => (
        <div
          key={item.id}
          className={`rounded-[8px] border px-3 py-2.5 flex flex-col justify-between gap-1.5 transition-colors ${
            item.tone === 'danger'
              ? 'bg-[#FEF2F2]/60 border-[#FCA5A5]'
              : item.tone === 'warning'
              ? 'bg-[#FFF7ED]/55 border-[#FDBA74]'
              : 'bg-white border-[#E2E6EC]'
          }`}
        >
          <span className="text-[11.5px] font-medium text-[#4E5968] leading-tight block">
            {item.label}
          </span>
          <div className="flex items-baseline gap-1 min-w-0">
            <span
              id={item.id}
              className={`text-[17px] font-bold leading-tight tabular-nums truncate ${METRIC_TONE_VALUE[item.tone]}`}
            >
              {item.value}
            </span>
            {item.unit && (
              <span className="text-[11.5px] font-medium text-[#687385] shrink-0">
                {item.unit}
              </span>
            )}
          </div>
          <div>
            <span
              id={item.subId}
              className={`inline-block max-w-full truncate px-2 py-0.5 rounded-[5px] text-[11px] font-semibold leading-snug ${METRIC_TONE_BADGE[item.tone]}`}
            >
              {item.badge}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Collapsible, high-emphasis patient clinical summary bar for Mobile & Tablet (< lg).
 */
export function MobileSummaryBar({
  currentStep,
  state,
  metrics,
}: Pick<PatientSummaryProps, 'currentStep' | 'state' | 'metrics'>) {
  const [expanded, setExpanded] = useState(false);
  const { age, bmi, sbp, dbp, bpIsStage1, bpIsStage2, rfChecked, anyPreg } = metrics;

  const hasUrgentAlert =
    rfChecked || bpIsStage2 || (currentStep > 1 && !anyPreg && state.uptResult === 'positive');
  const hasCautionAlert =
    !hasUrgentAlert &&
    (bpIsStage1 || bmi >= 30 || state.smokingStatus === 'smoker' || age >= 35);

  return (
    <section
      aria-label="สรุปสัญญาณชีพและคัดกรองเบื้องต้น"
      className={`lg:hidden w-full rounded-[10px] border overflow-hidden shadow-[0_2px_6px_rgba(16,24,40,0.05)] no-print ${
        hasUrgentAlert
          ? 'border-[#FCA5A5] bg-white'
          : hasCautionAlert
          ? 'border-[#FDBA74] bg-white'
          : 'border-[#E3B8C5] bg-white'
      }`}
    >
      {/* Collapsible Emphasized Header Strip */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className={`w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
          hasUrgentAlert
            ? 'bg-[#FEF2F2] hover:bg-[#FEE2E2]/80'
            : hasCautionAlert
            ? 'bg-[#FFF7ED] hover:bg-[#FFEDD5]/80'
            : 'bg-[#FDF5F7] hover:bg-[#F8E9EE]/80'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <div
            className={`w-6 h-6 rounded-[6px] flex items-center justify-center shrink-0 ${
              hasUrgentAlert
                ? 'bg-[#991B1B] text-white'
                : hasCautionAlert
                ? 'bg-[#9A3412] text-white'
                : 'bg-[#9E2D50] text-white'
            }`}
          >
            <MaterialIcon name="badge" className="w-3.5 h-3.5" />
          </div>
          <span className="text-[13px] font-bold text-[#1B212A] tabular-nums">
            อายุ {age} ปี · BMI {bmi.toFixed(1)} · BP {sbp}/{dbp}
          </span>
          {rfChecked && (
            <span className="px-2 py-0.5 rounded-[5px] text-[11px] font-bold bg-[#991B1B] text-white">
              พบ Red Flag
            </span>
          )}
          {!rfChecked && bpIsStage2 && (
            <span className="px-2 py-0.5 rounded-[5px] text-[11px] font-bold bg-[#991B1B] text-white">
              BP สูงรุนแรง
            </span>
          )}
          {!rfChecked &&
            !bpIsStage2 &&
            currentStep > 1 &&
            !anyPreg &&
            state.uptResult === 'positive' && (
              <span className="px-2 py-0.5 rounded-[5px] text-[11px] font-bold bg-[#991B1B] text-white">
                UPT บวก
              </span>
            )}
        </div>

        <div
          className={`flex items-center gap-1 shrink-0 text-[12px] font-semibold ${
            hasUrgentAlert
              ? 'text-[#991B1B]'
              : hasCautionAlert
              ? 'text-[#9A3412]'
              : 'text-[#9E2D50]'
          }`}
        >
          <span className="hidden sm:inline">{expanded ? 'ซ่อนสรุป' : 'ดูสรุปข้อมูล'}</span>
          <MaterialIcon
            name="expand_more"
            className={`w-4 h-4 transition-transform duration-150 ${expanded ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {/* Expandable Emphasized Metrics Grid */}
      {expanded && (
        <div
          className={`p-3.5 bg-[#F8F9FB] border-t space-y-2.5 ${
            hasUrgentAlert
              ? 'border-[#FCA5A5]'
              : hasCautionAlert
              ? 'border-[#FDBA74]'
              : 'border-[#E3B8C5]'
          }`}
        >
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-bold text-[#1B212A]">สรุปสัญญาณชีพและคัดกรองเบื้องต้น</span>
            <span className="font-semibold text-[#4E5968] bg-white border border-[#E2E6EC] px-2.5 py-0.5 rounded-[6px]">
              ผู้ประเมิน: พว. ชนิดา
            </span>
          </div>
          <SummaryMetricGrid state={state} metrics={metrics} columns={3} />
        </div>
      )}
    </section>
  );
}

/**
 * Sticky Clinical Context Sidebar for Desktop (lg+).
 */
export function DesktopSummarySidebar({
  state,
  evaluation,
  metrics,
  onSelectMethod,
}: Omit<PatientSummaryProps, 'currentStep'>) {
  const safeCount = evaluation.recommendedSafeMethods.length;

  return (
    <aside className="hidden lg:flex lg:flex-col gap-4 sticky top-[122px] max-h-[calc(100vh-196px)] overflow-y-auto no-scrollbar pb-2 no-print">
      {/* Patient Vitals & Screening Summary */}
      <section className="rounded-[10px] border border-[#E3B8C5] bg-white overflow-hidden shadow-[0_2px_6px_rgba(16,24,40,0.05)]">
        <div className="px-4 py-2.5 bg-[#FDF5F7] border-b border-[#E3B8C5] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-[6px] bg-[#9E2D50] text-white flex items-center justify-center shrink-0">
              <MaterialIcon name="badge" className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-[13.5px] font-bold text-[#9E2D50]">ข้อมูลผู้รับบริการ</h3>
          </div>
          <span className="text-[11.5px] font-semibold text-[#4E5968] bg-white border border-[#E2E6EC] px-2 py-0.5 rounded-[6px] shrink-0">
            พว. ชนิดา
          </span>
        </div>

        <div className="p-3 bg-[#F8F9FB]">
          <SummaryMetricGrid state={state} metrics={metrics} columns={2} />
        </div>
      </section>

      {/* Live WHO MEC 5-Method Overview */}
      <section className="clinical-panel p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E2E6EC]">
          <h3 className="text-[13.5px] font-bold text-[#1B212A]">สรุป WHO MEC เรียลไทม์</h3>
          <span className="text-[11.5px] font-semibold text-[#14532D] bg-[#ECFDF3] border border-[#A7E3C1] px-2 py-0.5 rounded-[6px] tabular-nums">
            ใช้ได้ {safeCount}/5
          </span>
        </div>

        {evaluation.pregnancyStatus.isPregnantStop ? (
          <div className="p-3 rounded-[8px] bg-[#FEF2F2] border border-[#FCA5A5] text-[#991B1B] text-[12.5px] font-semibold leading-snug">
            ผลตรวจ UPT เป็นบวก — งดให้บริการวิธีคุมกำเนิดทุกชนิด และส่งต่อคลินิกฝากครรภ์ (ANC)
          </div>
        ) : (
          <div className="divide-y divide-[#E2E6EC]">
            {SIDEBAR_METHODS.map((item) => {
              const res = evaluation.methods[item.id];
              const st = getCategoryStyle(res.finalCategory);
              const isSelected = state.selectedMethod === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectMethod(item.id)}
                  className={`w-full py-2 px-2.5 -mx-2.5 rounded-[6px] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#FDF5F7] text-[#9E2D50]'
                      : 'hover:bg-[#F8F9FB] text-[#1B212A]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[13px] font-semibold truncate leading-tight ${
                          isSelected ? 'text-[#9E2D50]' : 'text-[#1B212A]'
                        }`}
                      >
                        {item.code}
                      </span>
                      <span className="text-[11.5px] text-[#687385] truncate">{item.label}</span>
                    </div>
                    <div className="text-[11px] text-[#4E5968] truncate leading-tight mt-0.5">
                      {st.statusLabel}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold shrink-0 tabular-nums ${st.pillClass}`}
                  >
                    {st.compactText}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <p className="text-[11.5px] text-[#687385] pt-1 border-t border-[#E2E6EC] leading-snug">
          คลิกวิธีคุมกำเนิดเพื่อเปิดหน้าคำแนะนำคลินิก (ขั้นที่ 6) ได้ทันที
        </p>
      </section>

      {/* Active Risk Summary if Global Alerts exist */}
      {evaluation.globalClinicalAlerts.length > 0 && (
        <section className="rounded-[10px] bg-[#FFF7ED] border border-[#FDBA74] p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#9A3412]">
            <MaterialIcon name="warning" className="w-4 h-4 shrink-0" />
            <span>ข้อควรระวังทางคลินิก ({evaluation.globalClinicalAlerts.length})</span>
          </div>
          <ul className="space-y-1.5 text-[12px] text-[#7C2D12] leading-relaxed list-disc pl-4">
            {evaluation.globalClinicalAlerts.map((alert, idx) => (
              <li key={idx}>{alert}</li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  );
}
