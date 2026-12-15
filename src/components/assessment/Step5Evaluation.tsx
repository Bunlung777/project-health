'use client';

import React, { useState } from 'react';
import {
  ContraceptiveMethodId,
  FullMecEvaluation,
  PatientAssessmentState,
} from '@/domain/mec';
import {
  AccordionSection,
  getCategoryStyle,
  MaterialIcon,
} from './ClinicalPrimitives';

interface Step5EvaluationProps {
  state: PatientAssessmentState;
  evaluation: FullMecEvaluation;
  allMethodsCat1: boolean;
  age: number;
  sbp: number;
  dbp: number;
  bmi: number;
  bmiSubText: string;
  hasAgeCat2: boolean;
  ageOnlySummaryText: string;
  bpIsStage1: boolean;
  bpIsStage2: boolean;
  smkSummaryText: string;
  smkSubText: string;
  isHeavySmokerOver35: boolean;
  selectMethodAndGoStep6: (methodId: ContraceptiveMethodId) => void;
}

type MethodFilter = 'all' | 'safe' | 'caution';

interface MethodRowConfig {
  id: ContraceptiveMethodId;
  shortCode: string;
  title: string;
  subtitle: string;
  featured?: boolean;
  featuredBadge?: string;
  durationValue: string;
  efficacyValue: string;
  description: string;
  specialWarning?: string;
}

const METHOD_ROWS: MethodRowConfig[] = [
  {
    id: 'IMPLANT',
    shortCode: 'Implant',
    title: 'ยาฝังคุมกำเนิด (Implant)',
    subtitle: '1 หรือ 2 หลอดใต้ผิวหนัง',
    featured: true,
    featuredBadge: 'แนะนำสูง (LARC)',
    durationValue: '3 ปี หรือ 5 ปี',
    efficacyValue: '> 99.0%',
    description:
      'ประสิทธิภาพสูงสุด ไม่ต้องกังวลเรื่องลืม ถอดแล้วเจริญพันธุ์กลับมาเร็ว ให้บริการได้โดยเจ้าหน้าที่ผ่านการอบรม',
  },
  {
    id: 'COC',
    shortCode: 'COC',
    title: 'ยาเม็ดคุมกำเนิดฮอร์โมนรวม (COC)',
    subtitle: 'Combined Oral Pills',
    durationValue: 'รายเดือน (ทานทุกวัน)',
    efficacyValue: '91% (Typical use)',
    description: 'รอบเดือนมาสม่ำเสมอ ลดอาการปวดประจำเดือน ต้องรับประทานตรงเวลาทุกวัน',
  },
  {
    id: 'POP',
    shortCode: 'POP',
    title: 'ยาคุมกำเนิดฮอร์โมนเดี่ยว (POP)',
    subtitle: 'Progestogen-Only Pills',
    durationValue: 'รายเดือน (ทานทุกวัน)',
    efficacyValue: '91% (Typical use)',
    description: 'ไม่มีเอสโตรเจน ปลอดภัยต่อหญิงให้นมบุตร ไม่กระทบปริมาณน้ำนม ต้องทานเวลาเดิม',
  },
  {
    id: 'DMPA',
    shortCode: 'DMPA',
    title: 'ยาฉีดคุมกำเนิดฮอร์โมนเดี่ยว (DMPA)',
    subtitle: 'Injectable ทุก 3 เดือน',
    durationValue: '3 เดือน ต่อเข็ม',
    efficacyValue: '94% (Typical use)',
    description:
      'ไม่ต้องจำกินยาทุกวัน นัดฉีดทุก 12 สัปดาห์ อาจมีประจำเดือนกะปริบกะปรอยหรือขาดหาย',
    specialWarning: 'คำเตือนพิเศษ: ควรระวังเรื่องมวลกระดูกบางลงหากใช้นานต่อเนื่อง > 2 ปี',
  },
  {
    id: 'CU_IUD',
    shortCode: 'Cu-IUD',
    title: 'ห่วงอนามัยหุ้มทองแดง (Cu-IUD)',
    subtitle: 'Copper IUD ไร้ฮอร์โมน',
    durationValue: '5 – 10 ปี',
    efficacyValue: '> 99% (Typical use)',
    description:
      'ไร้ฮอร์โมนรบกวนร่างกาย ประสิทธิภาพยาวนาน หาก รพ.สต. ไม่มีผู้ชำนาญการส่งต่อ รพช.',
  },
];

export function Step5Evaluation({
  state,
  evaluation,
  allMethodsCat1,
  age,
  sbp,
  dbp,
  bmi,
  bmiSubText,
  hasAgeCat2,
  ageOnlySummaryText,
  bpIsStage1,
  bpIsStage2,
  smkSummaryText,
  smkSubText,
  isHeavySmokerOver35,
  selectMethodAndGoStep6,
}: Step5EvaluationProps) {
  const [filter, setFilter] = useState<MethodFilter>('all');
  const [showFactors, setShowFactors] = useState(true);

  const safeMethodsCount = METHOD_ROWS.filter(
    (m) => evaluation.methods[m.id].finalCategory <= 2
  ).length;
  const cautionMethodsCount = METHOD_ROWS.length - safeMethodsCount;

  const visibleMethods = METHOD_ROWS.filter((m) => {
    const cat = evaluation.methods[m.id].finalCategory;
    if (filter === 'safe') return cat <= 2;
    if (filter === 'caution') return cat >= 3;
    return true;
  });

  const elevatedFactorCount =
    (hasAgeCat2 ? 1 : 0) +
    (bpIsStage1 || bpIsStage2 ? 1 : 0) +
    (bmi >= 30 ? 1 : 0) +
    (state.smokingStatus !== 'none' ? 1 : 0);

  return (
    <section className="step-panel flex flex-col gap-4" id="step-panel-5">
      {/* Main Clinical Evaluation Summary Panel */}
      <div className="clinical-panel overflow-hidden">
        {/* Section Header */}
        <div className="px-5 py-4 border-b border-[#E2E6EC] flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-bold text-[#1B212A] leading-snug">
              ผลการประเมินความเหมาะสมวิธีคุมกำเนิด (5 วิธี)
            </h2>
            <p className="text-[13px] text-[#4E5968] mt-0.5">
              ประมวลผลตามเกณฑ์มาตรฐาน WHO MEC 6th Edition (ใช้ระดับความเสี่ยงสูงสุดเป็นเกณฑ์ตัดสิน)
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-[6px] bg-[#ECFDF3] text-[#14532D] border border-[#A7E3C1] text-[12px] font-semibold tabular-nums">
              {allMethodsCat1
                ? 'Category 1 ครบทั้ง 5 วิธี'
                : `ใช้ได้ (Cat 1–2): ${evaluation.recommendedSafeMethods.length} วิธี`}
            </span>
            {cautionMethodsCount > 0 && (
              <span className="px-2.5 py-1 rounded-[6px] bg-[#FEF2F2] text-[#991B1B] border border-[#FCA5A5] text-[12px] font-semibold tabular-nums">
                หลีกเลี่ยง/ห้ามใช้ (Cat 3–4): {cautionMethodsCount} วิธี
              </span>
            )}
          </div>
        </div>

        {/* UPT Positive Absolute Stop Banner */}
        {evaluation.pregnancyStatus.isPregnantStop && (
          <div className="mx-5 mt-4 p-4 rounded-[8px] bg-[#FEF2F2] border border-[#FCA5A5] text-[#991B1B] text-[13.5px] flex items-start gap-3">
            <MaterialIcon name="block" className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold">
                ผลตรวจปัสสาวะ (UPT) เป็นบวก (ตั้งครรภ์) — งดให้บริการวิธีคุมกำเนิดทุกชนิด
              </div>
              <div className="text-[13px] text-[#7F1D1D]">
                แนวทางปฏิบัติ: แนะนำให้คำปรึกษาและส่งต่อผู้รับบริการเข้าคลินิกฝากครรภ์ (ANC) ทันที
              </div>
            </div>
          </div>
        )}

        {/* Filter Bar + Category Legend */}
        <div className="px-5 py-3 bg-[#F8F9FB] border-b border-[#E2E6EC] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { key: 'all' as const, label: `ทั้งหมด (${METHOD_ROWS.length})` },
                { key: 'safe' as const, label: `ใช้ได้ Cat 1–2 (${safeMethodsCount})` },
                { key: 'caution' as const, label: `เลี่ยง/ห้ามใช้ Cat 3–4 (${cautionMethodsCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-3 py-1.5 rounded-[6px] text-[12.5px] font-semibold transition-colors cursor-pointer tabular-nums ${
                  filter === tab.key
                    ? 'bg-[#9E2D50] text-white'
                    : 'bg-white text-[#4E5968] border border-[#CBD2DC] hover:bg-[#FDF5F7] hover:text-[#9E2D50] hover:border-[#E3B8C5]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-[11.5px] text-[#4E5968] flex-wrap">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#16A34A]" /> Cat 1 ใช้ได้ทันที
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#0D9488]" /> Cat 2 ติดตามผล
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#EA580C]" /> Cat 3 ปรึกษาแพทย์
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#DC2626]" /> Cat 4 ห้ามใช้
            </span>
          </div>
        </div>

        {/* Empty Filter State */}
        {visibleMethods.length === 0 ? (
          <div className="p-8 text-center space-y-2.5">
            <p className="text-[14px] text-[#4E5968]">
              ไม่มีวิธีคุมกำเนิดในกลุ่มตัวกรองที่เลือกสำหรับผู้รับบริการรายนี้
            </p>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="clinical-btn-pink-subtle"
            >
              แสดงทั้ง 5 วิธี
            </button>
          </div>
        ) : (
          <>
            {/* DESKTOP / TABLET STRUCTURED CLINICAL COMPARISON TABLE */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F9FB] border-b border-[#E2E6EC] text-[12px] font-semibold text-[#4E5968]">
                    <th className="py-3 px-4 w-[24%]">วิธีคุมกำเนิด</th>
                    <th className="py-3 px-3 w-[18%]">ระดับ WHO MEC</th>
                    <th className="py-3 px-3 w-[14%]">ประสิทธิภาพ (NHS)</th>
                    <th className="py-3 px-3 w-[30%]">เงื่อนไขและเหตุผลทางคลินิก</th>
                    <th className="py-3 px-4 w-[14%] text-right">การดำเนินการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6EC] text-[13px]">
                  {visibleMethods.map((m) => {
                    const methodResult = evaluation.methods[m.id];
                    const cat = methodResult.finalCategory;
                    const st = getCategoryStyle(cat);
                    const topReasons = [...methodResult.reasons].sort(
                      (a, b) => b.category - a.category
                    );

                    return (
                      <tr
                        key={m.id}
                        id={`method-card-${m.id}`}
                        className={`align-top transition-colors ${
                          m.featured && cat <= 2
                            ? 'bg-[#FDF5F7]/55 hover:bg-[#FDF5F7]'
                            : 'bg-white hover:bg-[#F8F9FB]'
                        }`}
                      >
                        {/* Method Name & Duration */}
                        <td className="py-3.5 px-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-semibold text-[#1B212A] text-[14px] leading-snug">
                                {m.title}
                              </span>
                            </div>
                            <div className="text-[12px] text-[#687385]">{m.subtitle}</div>
                            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                              <span className="text-[11.5px] text-[#4E5968] bg-[#F8F9FB] border border-[#E2E6EC] px-2 py-0.5 rounded-[5px]">
                                {m.durationValue}
                              </span>
                              {m.featuredBadge && cat <= 2 && (
                                <span className="text-[11px] font-semibold bg-[#9E2D50] text-white px-2 py-0.5 rounded-[5px]">
                                  {m.featuredBadge}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* WHO MEC Category Badge + Descriptive Status */}
                        <td className="py-3.5 px-3">
                          <div className="space-y-1.5">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-[12px] font-semibold tabular-nums ${st.pillClass}`}
                            >
                              <MaterialIcon name={st.iconName} className="w-3.5 h-3.5 shrink-0" />
                              <span>{st.shortText}</span>
                            </span>
                            <div className="text-[12px] font-medium text-[#1B212A] leading-snug">
                              {st.statusLabel}
                            </div>
                          </div>
                        </td>

                        {/* NHS Efficacy */}
                        <td className="py-3.5 px-3 tabular-nums">
                          <div className="font-semibold text-[#14532D] text-[13.5px]">
                            {m.efficacyValue}
                          </div>
                          <div className="text-[11.5px] text-[#687385] mt-0.5 leading-snug">
                            อ้างอิง NHS (2024)
                          </div>
                        </td>

                        {/* Clinical Reasons / Contributing Factors */}
                        <td className="py-3.5 px-3">
                          <div className="space-y-1.5">
                            {topReasons.length > 0 ? (
                              <ul className="space-y-1.5">
                                {topReasons.slice(0, 3).map((r, idx) => (
                                  <li
                                    key={idx}
                                    className="text-[12.5px] leading-relaxed text-[#1B212A]"
                                  >
                                    <span className="font-semibold">
                                      {r.conditionTitle} (Cat {r.category}):
                                    </span>{' '}
                                    <span className="text-[#4E5968]">{r.reasonText}</span>
                                    {r.actionNotice && (
                                      <span className="block text-[12px] font-semibold text-[#9A3412] mt-0.5">
                                        {r.actionNotice}
                                      </span>
                                    )}
                                  </li>
                                ))}
                                {topReasons.length > 3 && (
                                  <li className="text-[12px] font-medium text-[#9E2D50]">
                                    + อีก {topReasons.length - 3} ปัจจัย (กดดูคำแนะนำคลินิกเพื่อดูทั้งหมด)
                                  </li>
                                )}
                              </ul>
                            ) : (
                              <p className="text-[12.5px] text-[#4E5968] leading-relaxed">
                                <span className="font-medium text-[#14532D]">
                                  ไม่พบข้อห้ามทางคลินิก:
                                </span>{' '}
                                {m.description}
                              </p>
                            )}

                            {m.specialWarning && (
                              <div className="text-[12px] font-medium text-[#9A3412] bg-[#FFF7ED] border border-[#FDBA74] rounded-[6px] px-2.5 py-1.5">
                                {m.specialWarning}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Action CTA */}
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => selectMethodAndGoStep6(m.id)}
                            className={`inline-flex items-center justify-center gap-1 px-3 py-2 rounded-[8px] text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              m.featured && cat <= 2
                                ? 'bg-[#9E2D50] hover:bg-[#832240] text-white'
                                : 'bg-[#FDF5F7] hover:bg-[#F8E9EE] text-[#9E2D50] border border-[#E3B8C5]'
                            }`}
                          >
                            <span>คำแนะนำ</span>
                            <MaterialIcon name="chevron_right" className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* MOBILE RESPONSIVE STRUCTURED LIST (< md) */}
            <div className="md:hidden divide-y divide-[#E2E6EC]">
              {visibleMethods.map((m) => {
                const methodResult = evaluation.methods[m.id];
                const cat = methodResult.finalCategory;
                const st = getCategoryStyle(cat);
                const topReasons = [...methodResult.reasons].sort(
                  (a, b) => b.category - a.category
                );

                return (
                  <div
                    key={m.id}
                    id={`method-card-mobile-${m.id}`}
                    className={`p-4 space-y-3 ${
                      m.featured && cat <= 2 ? 'bg-[#FDF5F7]/50' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="text-[14.5px] font-bold text-[#1B212A] leading-snug">
                            {m.title}
                          </h3>
                          {m.featuredBadge && cat <= 2 && (
                            <span className="px-2 py-0.5 rounded-[5px] text-[10.5px] font-semibold bg-[#9E2D50] text-white">
                              {m.featuredBadge}
                            </span>
                          )}
                        </div>
                        <p className="text-[12px] text-[#687385] mt-0.5">
                          {m.subtitle} · {m.durationValue}
                        </p>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-[11.5px] font-semibold shrink-0 tabular-nums ${st.pillClass}`}
                      >
                        <MaterialIcon name={st.iconName} className="w-3.5 h-3.5" />
                        <span>{st.shortText}</span>
                      </span>
                    </div>

                    <div className={`px-3 py-2 rounded-[8px] border text-[12.5px] ${st.boxClass}`}>
                      <div className="font-semibold">{st.titleText}</div>
                      <div className="text-[12px] mt-0.5 opacity-95">{st.actionText}</div>
                    </div>

                    <div className="flex items-center justify-between text-[12.5px] bg-[#F8F9FB] border border-[#E2E6EC] rounded-[8px] px-3 py-2 tabular-nums">
                      <span className="text-[#4E5968]">ประสิทธิภาพ (NHS):</span>
                      <strong className="text-[#14532D]">{m.efficacyValue}</strong>
                    </div>

                    {topReasons.length > 0 ? (
                      <div className="space-y-1.5 text-[12.5px]">
                        <div className="font-semibold text-[#1B212A]">เงื่อนไขที่ตรวจพบ:</div>
                        <ul className="space-y-1 list-disc pl-4 text-[#4E5968]">
                          {topReasons.slice(0, 3).map((r, idx) => (
                            <li key={idx}>
                              <strong className="text-[#1B212A]">
                                {r.conditionTitle} (Cat {r.category}):
                              </strong>{' '}
                              {r.reasonText}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <p className="text-[12.5px] text-[#4E5968] leading-relaxed">
                        {m.description}
                      </p>
                    )}

                    {m.specialWarning && (
                      <div className="text-[12px] font-medium text-[#9A3412] bg-[#FFF7ED] border border-[#FDBA74] rounded-[6px] px-3 py-2">
                        {m.specialWarning}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => selectMethodAndGoStep6(m.id)}
                      className={`w-full h-10 rounded-[8px] text-[13px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        m.featured && cat <= 2
                          ? 'bg-[#9E2D50] hover:bg-[#832240] text-white'
                          : 'bg-[#FDF5F7] hover:bg-[#F8E9EE] text-[#9E2D50] border border-[#E3B8C5]'
                      }`}
                    >
                      <span>ดูคำแนะนำและวิธีเริ่มยา</span>
                      <MaterialIcon name="chevron_right" className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Collapsible WHO MEC Factor Breakdown */}
      <AccordionSection
        title="สรุปรายปัจจัยเบื้องต้นตามเกณฑ์ WHO MEC 6th Ed."
        subtitle="แยกตามอายุ ความดันโลหิต ดัชนีมวลกาย (BMI) และประวัติการสูบบุหรี่"
        iconName="fact_check"
        open={showFactors}
        onToggle={() => setShowFactors((v) => !v)}
        badge={
          <span
            className={`px-2.5 py-0.5 rounded-[6px] text-[11.5px] font-semibold tabular-nums border ${
              elevatedFactorCount > 0
                ? 'bg-[#FFF7ED] text-[#9A3412] border-[#FDBA74]'
                : 'bg-[#ECFDF3] text-[#14532D] border-[#A7E3C1]'
            }`}
          >
            {elevatedFactorCount > 0
              ? `มีปัจจัยเฝ้าระวัง ${elevatedFactorCount} ข้อ`
              : 'ปกติทุกปัจจัย'}
          </span>
        }
      >
        <div className="divide-y divide-[#E2E6EC] text-[13px]">
          <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[#4E5968]">อายุผู้รับบริการ ({age} ปี)</span>
            <span
              className={`px-2.5 py-0.5 rounded-[6px] font-semibold text-[12px] border ${
                hasAgeCat2
                  ? 'bg-[#EFFAF8] text-[#115E59] border-[#B2DFD8]'
                  : 'bg-[#ECFDF3] text-[#14532D] border-[#A7E3C1]'
              }`}
            >
              {hasAgeCat2 ? ageOnlySummaryText : 'Cat 1 ทุกวิธี'}
            </span>
          </div>

          <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[#4E5968] tabular-nums">
              ความดันโลหิต ({sbp}/{dbp} mmHg)
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-[6px] font-semibold text-[12px] border ${
                bpIsStage2 || (bpIsStage1 && age >= 35)
                  ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FCA5A5]'
                  : bpIsStage1
                  ? 'bg-[#FFF7ED] text-[#9A3412] border-[#FDBA74]'
                  : 'bg-[#ECFDF3] text-[#14532D] border-[#A7E3C1]'
              }`}
            >
              {bpIsStage2
                ? 'COC Cat 4 / DMPA Cat 3'
                : bpIsStage1 && age >= 35
                ? 'COC Cat 3/4 / DMPA Cat 3 (อายุ ≥ 35)'
                : bpIsStage1
                ? 'COC Cat 3 / DMPA Cat 2'
                : 'Cat 1 ทุกวิธี'}
            </span>
          </div>

          <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[#4E5968] tabular-nums">
              ดัชนีมวลกาย BMI ({bmi.toFixed(1)} kg/m² · {bmiSubText})
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-[6px] font-semibold text-[12px] border ${
                bmi >= 30
                  ? 'bg-[#FFF7ED] text-[#9A3412] border-[#FDBA74]'
                  : 'bg-[#ECFDF3] text-[#14532D] border-[#A7E3C1]'
              }`}
            >
              {bmi >= 30 ? 'COC Cat 2/3' : 'Cat 1 ทุกวิธี'}
            </span>
          </div>

          <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[#4E5968]">ประวัติการสูบบุหรี่ ({smkSummaryText})</span>
            <span
              className={`px-2.5 py-0.5 rounded-[6px] font-semibold text-[12px] border ${
                state.smokingStatus === 'none'
                  ? 'bg-[#ECFDF3] text-[#14532D] border-[#A7E3C1]'
                  : isHeavySmokerOver35
                  ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FCA5A5]'
                  : 'bg-[#FFF7ED] text-[#9A3412] border-[#FDBA74]'
              }`}
            >
              {state.smokingStatus === 'none' ? 'Cat 1 ทุกวิธี' : smkSubText}
            </span>
          </div>
        </div>
      </AccordionSection>

      {/* Clear Visible NHS Reference Footer Panel */}
      <div className="clinical-panel px-4 py-3.5 bg-[#F8F9FB] text-[12.5px] text-[#4E5968] leading-relaxed">
        <strong className="text-[#1B212A]">อ้างอิงประสิทธิภาพวิธีคุมกำเนิด:</strong> National Health
        Service (NHS). How well contraception works at preventing pregnancy [Internet]. London: NHS;
        2024 Jan 31 [cited 2026 Nov 26]. Available from:{' '}
        <a
          className="text-[#9E2D50] underline break-all hover:text-[#832240]"
          href="https://www.nhs.uk/contraception/choosing-contraception/how-well-it-works-at-preventing-pregnancy/"
          rel="noopener noreferrer"
          target="_blank"
        >
          https://www.nhs.uk/contraception/choosing-contraception/how-well-it-works-at-preventing-pregnancy/
        </a>
      </div>
    </section>
  );
}
