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

  return (
    <div
      className={`grid ${
        columns === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'
      } gap-px bg-[#E2E6EC] rounded-[8px] overflow-hidden border border-[#E2E6EC]`}
    >
      <div className="bg-white px-3 py-2.5">
        <span className="text-[11.5px] text-[#687385] block">อายุ</span>
        <span
          className="text-[15px] font-semibold text-[#1B212A] leading-tight block tabular-nums mt-0.5"
          id="summary-age"
        >
          {age} ปี
        </span>
        <span
          className={`text-[11px] font-medium block leading-snug mt-0.5 ${
            age >= 35 ? 'text-[#9A3412]' : 'text-[#14532D]'
          }`}
          id="summary-age-sub"
        >
          {age >= 35 ? '≥ 35 ปี เฝ้าระวัง' : 'วัยเจริญพันธุ์'}
        </span>
      </div>

      <div className="bg-white px-3 py-2.5">
        <span className="text-[11.5px] text-[#687385] block">BMI (kg/m²)</span>
        <span
          className="text-[15px] font-semibold text-[#1B212A] leading-tight block tabular-nums mt-0.5"
          id="summary-bmi"
        >
          {bmi.toFixed(1)}
        </span>
        <span
          className={`text-[11px] font-medium block leading-snug mt-0.5 ${
            bmi >= 30 ? 'text-[#9A3412]' : 'text-[#14532D]'
          }`}
          id="summary-bmi-sub"
        >
          {bmiSubText}
        </span>
      </div>

      <div className="bg-white px-3 py-2.5">
        <span className="text-[11.5px] text-[#687385] block">ความดัน (BP)</span>
        <span
          className="text-[15px] font-semibold text-[#1B212A] leading-tight block tabular-nums mt-0.5"
          id="summary-bp"
        >
          {sbp}/{dbp}
        </span>
        <span
          className={
            bpIsStage2
              ? 'text-[11px] text-[#991B1B] font-semibold block leading-snug mt-0.5'
              : bpIsStage1
              ? 'text-[11px] text-[#9A3412] font-semibold block leading-snug mt-0.5'
              : 'text-[11px] text-[#14532D] font-medium block leading-snug mt-0.5'
          }
          id="summary-bp-sub"
        >
          {bpSubText}
        </span>
      </div>

      <div className="bg-white px-3 py-2.5">
        <span className="text-[11.5px] text-[#687385] block">สูบบุหรี่</span>
        <span
          className="text-[13.5px] font-semibold text-[#1B212A] leading-tight block mt-0.5"
          id="summary-smoking"
        >
          {smkSummaryText}
        </span>
        <span
          className={
            state.smokingStatus === 'none'
              ? 'text-[11px] text-[#14532D] font-medium block leading-snug mt-0.5'
              : isHeavySmokerOver35
              ? 'text-[11px] text-[#991B1B] font-semibold block leading-snug mt-0.5'
              : 'text-[11px] text-[#9A3412] font-medium block leading-snug mt-0.5'
          }
          id="summary-smoking-sub"
        >
          {smkSubText}
        </span>
      </div>

      <div className="bg-white px-3 py-2.5">
        <span className="text-[11.5px] text-[#687385] block">การตั้งครรภ์</span>
        <span
          className={`text-[13.5px] font-semibold leading-tight block mt-0.5 ${
            state.uptResult === 'positive' && !anyPreg ? 'text-[#991B1B]' : 'text-[#14532D]'
          }`}
          id="summary-preg"
        >
          {anyPreg ? 'ผ่านเกณฑ์' : state.uptResult === 'positive' ? 'ตั้งครรภ์' : 'ตรวจ UPT'}
        </span>
        <span className="text-[11px] text-[#687385] block leading-snug mt-0.5">
          {anyPreg ? 'Quick Start ได้' : state.uptResult === 'negative' ? 'UPT = ลบ' : 'รอผลตรวจ'}
        </span>
      </div>

      <div className="bg-white px-3 py-2.5">
        <span className="text-[11.5px] text-[#687385] block">Red Flags</span>
        <span
          className={
            rfChecked
              ? 'text-[13.5px] font-semibold text-[#991B1B] leading-tight block mt-0.5'
              : 'text-[13.5px] font-semibold text-[#14532D] leading-tight block mt-0.5'
          }
          id="summary-rf"
        >
          {rfChecked ? 'ตรวจพบภาวะเสี่ยง' : 'ไม่พบ'}
        </span>
        <span
          className={`text-[11px] font-medium block leading-snug mt-0.5 ${
            rfChecked ? 'text-[#991B1B]' : 'text-[#14532D]'
          }`}
        >
          {rfChecked ? 'มีข้อห้ามใช้ (Cat 4)' : 'ปลอดภัยเริ่มใช้'}
        </span>
      </div>
    </div>
  );
}

/**
 * Compact 1-line collapsible summary strip for Mobile & Tablet (< lg).
 */
export function MobileSummaryBar({
  currentStep,
  state,
  metrics,
}: Pick<PatientSummaryProps, 'currentStep' | 'state' | 'metrics'>) {
  const [expanded, setExpanded] = useState(false);
  const { age, bmi, sbp, dbp, bpIsStage1, bpIsStage2, rfChecked, anyPreg } = metrics;

  const hasUrgentAlert =
    rfChecked || bpIsStage2 || (!anyPreg && state.uptResult === 'positive');
  const hasCautionAlert =
    !hasUrgentAlert && (bpIsStage1 || bmi >= 30 || state.smokingStatus === 'smoker');

  return (
    <section
      className={`lg:hidden w-full rounded-[10px] border transition-colors no-print ${
        hasUrgentAlert
          ? 'bg-[#FEF2F2] border-[#FCA5A5]'
          : hasCautionAlert
          ? 'bg-[#FFF7ED] border-[#FDBA74]'
          : 'bg-white border-[#E2E6EC]'
      }`}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <MaterialIcon
            name="badge"
            className={`w-4 h-4 shrink-0 ${
              hasUrgentAlert ? 'text-[#991B1B]' : 'text-[#9E2D50]'
            }`}
          />
          <span className="text-[12.5px] font-semibold text-[#1B212A] tabular-nums">
            อายุ {age} ปี · BMI {bmi.toFixed(1)} · BP {sbp}/{dbp}
          </span>
          {rfChecked && (
            <span className="px-1.5 py-0.5 rounded-[5px] text-[10.5px] font-semibold bg-[#FEF2F2] text-[#991B1B] border border-[#FCA5A5]">
              พบ Red Flag
            </span>
          )}
          {!rfChecked && bpIsStage2 && (
            <span className="px-1.5 py-0.5 rounded-[5px] text-[10.5px] font-semibold bg-[#FEF2F2] text-[#991B1B] border border-[#FCA5A5]">
              BP สูงรุนแรง
            </span>
          )}
          {!rfChecked &&
            !bpIsStage2 &&
            currentStep > 1 &&
            !anyPreg &&
            state.uptResult === 'positive' && (
              <span className="px-1.5 py-0.5 rounded-[5px] text-[10.5px] font-semibold bg-[#FEF2F2] text-[#991B1B] border border-[#FCA5A5]">
                UPT บวก
              </span>
            )}
        </div>

        <div className="flex items-center gap-1 shrink-0 text-[12px] font-medium text-[#4E5968]">
          <span className="hidden sm:inline">{expanded ? 'ซ่อนสรุป' : 'ดูสรุปข้อมูล'}</span>
          <MaterialIcon
            name="expand_more"
            className={`w-4 h-4 transition-transform duration-150 ${expanded ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {expanded && (
        <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[#E2E6EC] space-y-2.5 bg-[#F8F9FB] rounded-b-[10px]">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-semibold text-[#1B212A]">สรุปสัญญาณชีพและคัดกรองเบื้องต้น</span>
            <span className="text-[11.5px] font-medium text-[#4E5968]">ผู้ประเมิน: พว. ชนิดา</span>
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
      <section className="clinical-panel p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E2E6EC]">
          <div className="flex items-center gap-2 min-w-0">
            <MaterialIcon name="badge" className="w-[18px] h-[18px] text-[#9E2D50] shrink-0" />
            <h3 className="text-[13.5px] font-semibold text-[#1B212A]">ข้อมูลผู้รับบริการ</h3>
          </div>
          <span className="text-[11.5px] font-medium text-[#4E5968] bg-[#F8F9FB] border border-[#E2E6EC] px-2 py-0.5 rounded-[6px] shrink-0">
            พว. ชนิดา
          </span>
        </div>

        <SummaryMetricGrid state={state} metrics={metrics} columns={2} />
      </section>

      {/* Live WHO MEC 5-Method Overview */}
      <section className="clinical-panel p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E2E6EC]">
          <h3 className="text-[13.5px] font-semibold text-[#1B212A]">สรุป WHO MEC เรียลไทม์</h3>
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
