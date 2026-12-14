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

const SIDEBAR_METHODS: { id: ContraceptiveMethodId; label: string }[] = [
  { id: 'IMPLANT', label: 'Implant (ยาฝัง)' },
  { id: 'COC', label: 'COC (ยาเม็ดรวม)' },
  { id: 'POP', label: 'POP (ฮอร์โมนเดี่ยว)' },
  { id: 'DMPA', label: 'DMPA (ยาฉีด)' },
  { id: 'CU_IUD', label: 'Cu-IUD (ห่วงทองแดง)' },
];

function SummaryMetricGrid({
  state,
  metrics,
  columns = 3,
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
    <div className={`grid ${columns === 2 ? 'grid-cols-2' : 'grid-cols-3'} gap-2`}>
      <div className="bg-white p-2.5 rounded-xl border border-[#f2dfe5]">
        <span className="text-[11px] text-[#664e56] block">อายุ</span>
        <span
          className="text-[15px] font-bold text-[#241419] leading-tight block tabular-nums mt-0.5"
          id="summary-age"
        >
          {age} ปี
        </span>
        <span
          className={`text-[10.5px] font-semibold block leading-snug mt-0.5 ${
            age >= 35 ? 'text-[#7D490D]' : 'text-[#16563C]'
          }`}
          id="summary-age-sub"
        >
          {age >= 35 ? '≥ 35 ปี เฝ้าระวัง' : 'เจริญพันธุ์'}
        </span>
      </div>

      <div className="bg-white p-2.5 rounded-xl border border-[#f2dfe5]">
        <span className="text-[11px] text-[#664e56] block">BMI</span>
        <span
          className="text-[15px] font-bold text-[#241419] leading-tight block tabular-nums mt-0.5"
          id="summary-bmi"
        >
          {bmi.toFixed(1)}
        </span>
        <span
          className={`text-[10.5px] font-semibold block leading-snug mt-0.5 ${
            bmi >= 30 ? 'text-[#7D490D]' : 'text-[#16563C]'
          }`}
          id="summary-bmi-sub"
        >
          {bmiSubText}
        </span>
      </div>

      <div className="bg-white p-2.5 rounded-xl border border-[#f2dfe5]">
        <span className="text-[11px] text-[#664e56] block">ความดัน (BP)</span>
        <span
          className="text-[15px] font-bold text-[#241419] leading-tight block tabular-nums mt-0.5"
          id="summary-bp"
        >
          {sbp}/{dbp}
        </span>
        <span
          className={
            bpIsStage2
              ? 'text-[10.5px] text-[#8F1D1D] font-bold block leading-snug mt-0.5'
              : bpIsStage1
              ? 'text-[10.5px] text-[#7D490D] font-bold block leading-snug mt-0.5'
              : 'text-[10.5px] text-[#16563C] font-semibold block leading-snug mt-0.5'
          }
          id="summary-bp-sub"
        >
          {bpSubText}
        </span>
      </div>

      <div className="bg-white p-2.5 rounded-xl border border-[#f2dfe5]">
        <span className="text-[11px] text-[#664e56] block">บุหรี่</span>
        <span
          className="text-[13.5px] font-bold text-[#241419] leading-tight block mt-0.5"
          id="summary-smoking"
        >
          {smkSummaryText}
        </span>
        <span
          className={
            state.smokingStatus === 'none'
              ? 'text-[10.5px] text-[#16563C] font-semibold block leading-snug mt-0.5'
              : isHeavySmokerOver35
              ? 'text-[10.5px] text-[#8F1D1D] font-bold block leading-snug mt-0.5'
              : 'text-[10.5px] text-[#7D490D] font-medium block leading-snug mt-0.5'
          }
          id="summary-smoking-sub"
        >
          {smkSubText}
        </span>
      </div>

      <div className="bg-white p-2.5 rounded-xl border border-[#f2dfe5]">
        <span className="text-[11px] text-[#664e56] block">ตั้งครรภ์</span>
        <span
          className={`text-[13.5px] font-bold leading-tight block mt-0.5 ${
            state.uptResult === 'positive' && !anyPreg ? 'text-[#8F1D1D]' : 'text-[#16563C]'
          }`}
          id="summary-preg"
        >
          {anyPreg ? 'ผ่านเกณฑ์' : state.uptResult === 'positive' ? 'ตั้งครรภ์' : 'ตรวจ UPT'}
        </span>
        <span className="text-[10.5px] text-[#664e56] block leading-snug mt-0.5">
          {anyPreg ? 'Quick Start ได้' : state.uptResult === 'negative' ? 'UPT = ลบ' : 'รอตรวจ'}
        </span>
      </div>

      <div className="bg-white p-2.5 rounded-xl border border-[#f2dfe5]">
        <span className="text-[11px] text-[#664e56] block">Red Flags</span>
        <span
          className={
            rfChecked
              ? 'text-[13.5px] font-bold text-[#8F1D1D] leading-tight block mt-0.5'
              : 'text-[13.5px] font-bold text-[#16563C] leading-tight block mt-0.5'
          }
          id="summary-rf"
        >
          {rfChecked ? 'ตรวจพบ!' : 'ไม่พบ'}
        </span>
        <span
          className={`text-[10.5px] font-semibold block leading-snug mt-0.5 ${
            rfChecked ? 'text-[#8F1D1D]' : 'text-[#16563C]'
          }`}
        >
          {rfChecked ? 'มีข้อห้าม Cat 4' : 'ปลอดภัยเริ่มใช้'}
        </span>
      </div>
    </div>
  );
}

/**
 * Compact 1-line collapsible summary strip for Mobile & Tablet (< lg).
 * Reclaims ~140px above the fold while preserving 100% of the patient summary on tap.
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
  const hasCautionAlert = !hasUrgentAlert && (bpIsStage1 || bmi >= 30 || state.smokingStatus === 'smoker');

  return (
    <section
      className={`lg:hidden w-full rounded-xl border transition-colors no-print ${
        hasUrgentAlert
          ? 'bg-[#FDF3F3] border-[#f0c7c7]'
          : hasCautionAlert
          ? 'bg-[#FCF7F0] border-[#edd7b8]'
          : 'bg-[#fff7f9] border-[#f0dce2]'
      }`}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <MaterialIcon
            name="badge"
            className={`w-4 h-4 shrink-0 ${
              hasUrgentAlert ? 'text-[#8F1D1D]' : 'text-[#9e2d50]'
            }`}
          />
          <span className="text-[12px] font-bold text-[#241419] tabular-nums">
            {age} ปี · BMI {bmi.toFixed(1)} · BP {sbp}/{dbp}
          </span>
          {rfChecked && (
            <span className="px-1.5 py-0.5 rounded text-[10.5px] font-bold bg-[#FCEAEA] text-[#8F1D1D] border border-[#efc4c4]">
              พบ Red Flag
            </span>
          )}
          {!rfChecked && bpIsStage2 && (
            <span className="px-1.5 py-0.5 rounded text-[10.5px] font-bold bg-[#FCEAEA] text-[#8F1D1D] border border-[#efc4c4]">
              BP สูงมาก
            </span>
          )}
          {!rfChecked && !bpIsStage2 && currentStep > 1 && !anyPreg && state.uptResult === 'positive' && (
            <span className="px-1.5 py-0.5 rounded text-[10.5px] font-bold bg-[#FCEAEA] text-[#8F1D1D] border border-[#efc4c4]">
              UPT บวก
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0 text-[11.5px] font-semibold text-[#765660]">
          <span className="hidden sm:inline">{expanded ? 'ซ่อนสรุป' : 'ดูสรุปเคส'}</span>
          <MaterialIcon
            name="expand_more"
            className={`w-4 h-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {expanded && (
        <div className="px-3 pb-3 pt-1 border-t border-[#f0dce2]/80 space-y-2.5">
          <div className="flex items-center justify-between text-[11.5px]">
            <span className="font-bold text-[#241419]">สรุปข้อมูลผู้รับบริการ</span>
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-white text-[#9e2d50] border border-[#f0dce2]">
              พว. ชนิดา
            </span>
          </div>
          <SummaryMetricGrid state={state} metrics={metrics} columns={3} />
        </div>
      )}
    </section>
  );
}

/**
 * Sticky Clinical Context Sidebar for Desktop & Tablet Landscape (lg+).
 * Shows patient metrics + real-time 5-method WHO MEC matrix side-by-side with the active form.
 */
export function DesktopSummarySidebar({
  state,
  evaluation,
  metrics,
  onSelectMethod,
}: Omit<PatientSummaryProps, 'currentStep'>) {
  const safeCount = evaluation.recommendedSafeMethods.length;

  return (
    <aside className="hidden lg:flex lg:flex-col gap-3 sticky top-[112px] max-h-[calc(100vh-188px)] overflow-y-auto no-scrollbar pb-2 no-print">
      {/* Patient Vitals & Screening Summary */}
      <section className="rounded-2xl bg-[#fff8fa] border border-[#efdbe1] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between pb-2 border-b border-[#f0dce2]">
          <div className="flex items-center gap-2 min-w-0">
            <MaterialIcon name="badge" className="w-[18px] h-[18px] text-[#9e2d50] shrink-0" />
            <h3 className="text-[13px] font-bold text-[#241419]">สรุปข้อมูลผู้รับบริการ</h3>
          </div>
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-white text-[#9e2d50] border border-[#f0dce2] shrink-0">
            พว. ชนิดา
          </span>
        </div>

        <SummaryMetricGrid state={state} metrics={metrics} columns={2} />
      </section>

      {/* Live WHO MEC 5-Method Overview */}
      <section className="rounded-2xl bg-white border border-[#ebd9df] p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#f2e4e9]">
          <h3 className="text-[13px] font-bold text-[#241419]">ผลประเมิน WHO MEC เรียลไทม์</h3>
          <span className="text-[11px] font-semibold text-[#16563C] bg-[#E7F3ED] px-2 py-0.5 rounded-full tabular-nums">
            ปลอดภัย {safeCount}/5
          </span>
        </div>

        {evaluation.pregnancyStatus.isPregnantStop ? (
          <div className="p-2.5 rounded-xl bg-[#FDF3F3] border border-[#f0c7c7] text-[#8F1D1D] text-[12px] font-semibold leading-snug">
            ผลตรวจ UPT เป็นบวก — งดให้บริการวิธีคุมกำเนิดทุกชนิด และส่งต่อ ANC
          </div>
        ) : (
          <div className="divide-y divide-[#f3e6ea]">
            {SIDEBAR_METHODS.map((item) => {
              const res = evaluation.methods[item.id];
              const st = getCategoryStyle(res.finalCategory);
              const isSelected = state.selectedMethod === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectMethod(item.id)}
                  className={`w-full py-1.5 px-2 -mx-2 rounded-lg flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#fff0f3]' : 'hover:bg-[#fcf8f9]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold text-[#241419] truncate leading-tight">
                      {item.label}
                    </div>
                    <div className="text-[10.5px] text-[#664e56] truncate leading-tight mt-0.5">
                      {res.finalCategory === 1 && 'จ่ายยา/ให้บริการได้ทันที'}
                      {res.finalCategory === 2 && 'ใช้ได้ (ติดตามผล)'}
                      {res.finalCategory === 3 && 'ส่งต่อปรึกษาแพทย์'}
                      {res.finalCategory === 4 && 'ห้ามใช้เด็ดขาด'}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold shrink-0 tabular-nums ${st.pillClass}`}
                  >
                    {st.compactText}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <p className="text-[11px] text-[#765660] pt-0.5 leading-snug">
          คลิกวิธีคุมกำเนิดด้านบนเพื่อข้ามไปดูคำแนะนำคลินิก (ขั้นที่ 6) ได้ทันที
        </p>
      </section>

      {/* Active Risk Summary if Global Alerts exist */}
      {evaluation.globalClinicalAlerts.length > 0 && (
        <section className="rounded-2xl bg-[#FCF7F0] border border-[#edd7b8] p-3.5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#7D490D]">
            <MaterialIcon name="warning" className="w-4 h-4 shrink-0" />
            <span>จุดเฝ้าระวังที่ตรวจพบ ({evaluation.globalClinicalAlerts.length})</span>
          </div>
          <ul className="space-y-1 text-[11.5px] text-[#5c390b] leading-snug list-disc pl-4">
            {evaluation.globalClinicalAlerts.map((alert, idx) => (
              <li key={idx}>{alert}</li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  );
}
