'use client';

import React, { useState } from 'react';
import {
  ContraceptiveMethodId,
  FullMecEvaluation,
  PatientAssessmentState,
} from '@/domain/mec';
import {
  AccordionSection,
  ClinicalDisclosure,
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

interface MethodCardConfig {
  id: ContraceptiveMethodId;
  shortCode: string;
  title: string;
  subtitle: string;
  iconName: string;
  featured?: boolean;
  featuredBadge?: string;
  durationLabel: string;
  durationValue: string;
  efficacyLabel: string;
  efficacyValue: string;
  highlightPrefix?: string;
  description: string;
  specialWarning?: string;
}

const METHOD_CARDS: MethodCardConfig[] = [
  {
    id: 'IMPLANT',
    shortCode: 'Implant',
    title: 'ยาฝังคุมกำเนิด (Implant)',
    subtitle: '1 หรือ 2 หลอดใต้ผิวหนัง',
    iconName: 'colorize',
    featured: true,
    featuredBadge: 'แนะนำสูง (LARC)',
    durationLabel: 'ระยะคุ้มครอง',
    durationValue: '3 ปี หรือ 5 ปี',
    efficacyLabel: 'ความต่อเนื่อง / ผลลัพธ์',
    efficacyValue: '> 99.0% · ไม่ต้องกังวลเรื่องลืม',
    highlightPrefix: 'จุดเด่น รพ.สต.:',
    description:
      'ประสิทธิภาพสูงสุด ถอดแล้วเจริญพันธุ์กลับมาเร็ว ให้บริการได้โดยเจ้าหน้าที่ผ่านการอบรม',
  },
  {
    id: 'COC',
    shortCode: 'COC',
    title: 'ยาเม็ดคุมกำเนิดฮอร์โมนรวม (COC)',
    subtitle: 'Combined Oral Pills',
    iconName: 'calendar_month',
    durationLabel: 'ระยะเวลา',
    durationValue: 'รายเดือน (ทานทุกวัน)',
    efficacyLabel: 'ประสิทธิภาพ',
    efficacyValue: '91% (Typical use)',
    description: 'รอบเดือนมาสม่ำเสมอ ลดอาการปวดประจำเดือน ต้องรับประทานตรงเวลาทุกวัน',
  },
  {
    id: 'POP',
    shortCode: 'POP',
    title: 'ยาคุมกำเนิดฮอร์โมนเดี่ยว (POP)',
    subtitle: 'Progestogen-Only Pills',
    iconName: 'pill',
    durationLabel: 'ระยะเวลา',
    durationValue: 'รายเดือน (ทานทุกวัน)',
    efficacyLabel: 'ประสิทธิภาพ',
    efficacyValue: '91% (Typical use)',
    description: 'ไม่มีเอสโตรเจน ปลอดภัยต่อหญิงให้นมบุตร ไม่กระทบปริมาณน้ำนม ต้องทานเวลาเดิม',
  },
  {
    id: 'DMPA',
    shortCode: 'DMPA',
    title: 'ยาฉีดคุมกำเนิดฮอร์โมนเดี่ยว (DMPA)',
    subtitle: 'Injectable ทุก 3 เดือน',
    iconName: 'vaccines',
    durationLabel: 'ระยะเวลา',
    durationValue: '3 เดือน ต่อเข็ม',
    efficacyLabel: 'ประสิทธิภาพ',
    efficacyValue: '94% (Typical use)',
    description:
      'ไม่ต้องจำกินยาทุกวัน นัดฉีดทุก 12 สัปดาห์ อาจมีประจำเดือนกะปริดกะปรอยหรือขาดหาย',
    specialWarning:
      'คำเตือนพิเศษ: ควรระวังเรื่องมวลกระดูกบางลงหากใช้นานต่อเนื่อง > 2 ปี',
  },
  {
    id: 'CU_IUD',
    shortCode: 'Cu-IUD',
    title: 'ห่วงอนามัยหุ้มทองแดง (Cu-IUD)',
    subtitle: 'Copper IUD ไร้ฮอร์โมน',
    iconName: 'water_drop',
    durationLabel: 'ระยะเวลา',
    durationValue: '5 - 10 ปี',
    efficacyLabel: 'ประสิทธิภาพ',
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
  const [showFactors, setShowFactors] = useState(false);
  const [showNhsRef, setShowNhsRef] = useState(false);

  const safeMethodsCount = METHOD_CARDS.filter(
    (m) => evaluation.methods[m.id].finalCategory <= 2
  ).length;
  const cautionMethodsCount = METHOD_CARDS.length - safeMethodsCount;

  const visibleMethods = METHOD_CARDS.filter((m) => {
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
      {/* Summary Header + Quick 5-Method Comparison Strip */}
      <div className="bg-white rounded-2xl border border-[#ebd9df] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-[17px] font-bold text-[#241419] leading-snug">
              ผลการประเมินความปลอดภัย 5 วิธี
            </h2>
            <p className="text-[12.5px] text-[#664e56] mt-0.5">
              เกณฑ์มาตรฐาน WHO MEC 6th Edition (Worst-Category Wins)
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#E7F3ED] text-[#16563C] text-[11.5px] font-bold tabular-nums">
            {allMethodsCat1
              ? 'MEC Cat 1 ครบทั้ง 5 วิธี'
              : `วิธีปลอดภัย (Cat 1–2): ${evaluation.recommendedSafeMethods.length} วิธี`}
          </span>
        </div>

        {evaluation.pregnancyStatus.isPregnantStop && (
          <div className="p-3.5 rounded-xl bg-[#FDF3F3] border border-[#f0c7c7] text-[#8F1D1D] text-[13px] space-y-1">
            <div className="font-bold">
              ผลตรวจปัสสาวะ (UPT) เป็นบวก (ตั้งครรภ์) — งดให้บริการวิธีคุมกำเนิดทุกชนิด
            </div>
            <div>
              แนวทางปฏิบัติ: แนะนำให้คำปรึกษาและส่งต่อผู้รับบริการเข้าคลินิกฝากครรภ์ (ANC) ทันที
            </div>
          </div>
        )}

        {/* Quick Comparison Strip: All 5 Methods in One Glance */}
        <div className="grid grid-cols-5 gap-1 sm:gap-2">
          {METHOD_CARDS.map((m) => {
            const cat = evaluation.methods[m.id].finalCategory;
            const st = getCategoryStyle(cat);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setFilter('all');
                  setTimeout(() => {
                    document
                      .getElementById(`method-card-${m.id}`)
                      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }, 30);
                }}
                className="px-1 py-2 sm:p-2 rounded-xl border border-[#f0dfe5] bg-[#fcf8f9] hover:border-[#9e2d50] transition-colors text-center flex flex-col items-center gap-1 cursor-pointer"
              >
                <span className="text-[11px] sm:text-[11.5px] font-bold text-[#241419] whitespace-nowrap">
                  {m.shortCode}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10.5px] font-bold tabular-nums whitespace-nowrap ${st.pillClass}`}
                >
                  {st.compactText}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-[#f3e6ea]">
          {(
            [
              { key: 'all' as const, label: `ทั้งหมด (${METHOD_CARDS.length})` },
              { key: 'safe' as const, label: `ปลอดภัย Cat 1–2 (${safeMethodsCount})` },
              { key: 'caution' as const, label: `เลี่ยง/ห้ามใช้ Cat 3–4 (${cautionMethodsCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer tabular-nums ${
                filter === tab.key
                  ? 'bg-[#9e2d50] text-white'
                  : 'bg-[#fcf8f9] text-[#5c434b] border border-[#ebd9df] hover:bg-[#fff0f3]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Method Cards Grid */}
      {visibleMethods.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#ebd9df] p-6 text-center space-y-2">
          <p className="text-[13.5px] text-[#5c434b]">
            ไม่มีวิธีคุมกำเนิดในกลุ่มตัวกรองที่เลือก
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="text-[12.5px] font-bold text-[#9e2d50] hover:underline cursor-pointer"
          >
            แสดงทั้ง 5 วิธี
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {visibleMethods.map((m) => {
            const cat = evaluation.methods[m.id].finalCategory;
            const st = getCategoryStyle(cat);
            const isFeaturedWide = m.featured && filter !== 'caution';

            return (
              <div
                key={m.id}
                id={`method-card-${m.id}`}
                className={`bg-white rounded-2xl p-4 flex flex-col justify-between gap-3 ${
                  m.featured
                    ? 'border-2 border-[#9e2d50]'
                    : 'border border-[#ebd9df]'
                } ${isFeaturedWide ? 'md:col-span-2' : ''}`}
              >
                <div className="space-y-3">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          m.featured
                            ? 'bg-[#9e2d50] text-white'
                            : 'bg-[#fff0f3] text-[#9e2d50] border border-[#f5cbd6]'
                        }`}
                      >
                        <MaterialIcon name={m.iconName} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3
                          className={`text-[14.5px] font-bold leading-snug ${
                            m.featured ? 'text-[#9e2d50]' : 'text-[#241419]'
                          }`}
                        >
                          {m.title}
                        </h3>
                        <p className="text-[11.5px] text-[#664e56]">{m.subtitle}</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold tabular-nums ${st.pillClass}`}
                      >
                        {st.shortText}
                      </span>
                      {m.featuredBadge && (
                        <span className="px-2 py-0.5 rounded text-[10.5px] font-bold bg-[#9e2d50] text-white">
                          {m.featuredBadge}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Clinical Verdict Strip */}
                  <div
                    className={`px-3 py-2 rounded-xl border text-[12.5px] space-y-0.5 ${st.boxClass}`}
                  >
                    <div className="flex items-center gap-1.5 font-bold leading-snug">
                      <MaterialIcon name={st.iconName} className="w-4 h-4 shrink-0" />
                      <span>{st.titleText}</span>
                    </div>
                    <div className="text-[12px] pl-[22px] opacity-95">{st.actionText}</div>
                  </div>

                  {/* Compact Key Metrics Line (Duration & Efficacy) */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#5c434b] px-0.5 tabular-nums">
                    <div>
                      <span className="text-[#765660]">{m.durationLabel}: </span>
                      <strong className="text-[#241419]">{m.durationValue}</strong>
                    </div>
                    <div>
                      <span className="text-[#765660]">{m.efficacyLabel}: </span>
                      <strong className="text-[#16563C]">{m.efficacyValue}</strong>
                    </div>
                  </div>

                  {/* Progressive Disclosure for Clinical Notes & Special Warnings */}
                  <ClinicalDisclosure
                    tone={m.specialWarning ? 'warning' : 'neutral'}
                    detailLabel={
                      m.specialWarning
                        ? 'ดูรายละเอียดและคำเตือนพิเศษ'
                        : 'ดูจุดเด่นและรายละเอียดเพิ่มเติม'
                    }
                    hideLabel="ซ่อนรายละเอียด"
                    summary={
                      m.specialWarning ? (
                        <span className="text-[12px] font-semibold text-[#7D490D]">
                          มีคำเตือนพิเศษเกี่ยวกับมวลกระดูกเมื่อใช้ต่อเนื่อง &gt; 2 ปี
                        </span>
                      ) : (
                        <span className="text-[12px] text-[#5c434b] line-clamp-1">
                          {m.highlightPrefix ? `${m.highlightPrefix} ` : ''}
                          {m.description}
                        </span>
                      )
                    }
                  >
                    <p className="text-[#4d3840]">
                      {m.highlightPrefix && (
                        <strong className="text-[#241419]">{m.highlightPrefix} </strong>
                      )}
                      {m.description}
                    </p>
                    {m.specialWarning && (
                      <p className="text-[#7D490D] font-semibold">{m.specialWarning}</p>
                    )}
                  </ClinicalDisclosure>
                </div>

                {/* Action CTA */}
                <button
                  className={`w-full h-10 rounded-xl text-[13px] font-bold flex items-center justify-center gap-1 transition-colors active:scale-[0.99] cursor-pointer ${
                    m.featured
                      ? 'bg-[#9e2d50] hover:bg-[#832240] text-white'
                      : 'bg-[#fff0f3] text-[#9e2d50] hover:bg-[#ffe1e8]'
                  }`}
                  onClick={() => selectMethodAndGoStep6(m.id)}
                  type="button"
                >
                  <span>คำแนะนำและวิธีเริ่มยา</span>
                  <MaterialIcon name="chevron_right" className="w-[18px] h-[18px]" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Collapsible WHO MEC Factor Breakdown */}
      <AccordionSection
        title="สรุปรายปัจจัย WHO MEC 6th Ed."
        subtitle="รายละเอียดแยกตามอายุ ความดันโลหิต BMI และประวัติการสูบบุหรี่"
        iconName="fact_check"
        open={showFactors}
        onToggle={() => setShowFactors((v) => !v)}
        badge={
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
              elevatedFactorCount > 0
                ? 'bg-[#FBF1E3] text-[#7D490D] border border-[#ebd3b0]'
                : 'bg-[#E7F3ED] text-[#16563C] border border-[#c3e0d1]'
            }`}
          >
            {elevatedFactorCount > 0 ? `มีปัจจัยเฝ้าระวัง ${elevatedFactorCount} ข้อ` : 'ปกติทุกปัจจัย'}
          </span>
        }
      >
        <div className="divide-y divide-[#f2e4e9] text-[12.5px]">
          <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[#5c434b]">อายุ ({age} ปี)</span>
            <span
              className={`px-2 py-0.5 rounded-md font-bold text-[11.5px] ${
                hasAgeCat2 ? 'bg-[#EBF4F7] text-[#1A505D]' : 'bg-[#E7F3ED] text-[#16563C]'
              }`}
            >
              {hasAgeCat2 ? ageOnlySummaryText : 'Cat 1 ทุกวิธี'}
            </span>
          </div>

          <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[#5c434b] tabular-nums">
              ความดัน ({sbp}/{dbp} mmHg)
            </span>
            <span
              className={`px-2 py-0.5 rounded-md font-bold text-[11.5px] ${
                bpIsStage2 || (bpIsStage1 && age >= 35)
                  ? 'bg-[#FCEAEA] text-[#8F1D1D]'
                  : bpIsStage1
                  ? 'bg-[#FBF1E3] text-[#7D490D]'
                  : 'bg-[#E7F3ED] text-[#16563C]'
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

          <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[#5c434b] tabular-nums">
              BMI ({bmi.toFixed(1)} · {bmiSubText})
            </span>
            <span
              className={`px-2 py-0.5 rounded-md font-bold text-[11.5px] ${
                bmi >= 30 ? 'bg-[#FBF1E3] text-[#7D490D]' : 'bg-[#E7F3ED] text-[#16563C]'
              }`}
            >
              {bmi >= 30 ? 'COC Cat 2/3' : 'Cat 1 ทุกวิธี'}
            </span>
          </div>

          <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[#5c434b]">ประวัติสูบบุหรี่ ({smkSummaryText})</span>
            <span
              className={`px-2 py-0.5 rounded-md font-bold text-[11.5px] ${
                state.smokingStatus === 'none'
                  ? 'bg-[#E7F3ED] text-[#16563C]'
                  : isHeavySmokerOver35
                  ? 'bg-[#FCEAEA] text-[#8F1D1D]'
                  : 'bg-[#FBF1E3] text-[#7D490D]'
              }`}
            >
              {state.smokingStatus === 'none' ? 'Cat 1 ทุกวิธี' : smkSubText}
            </span>
          </div>
        </div>
      </AccordionSection>

      {/* Collapsible NHS Effectiveness Reference */}
      <AccordionSection
        title="อ้างอิงประสิทธิภาพวิธีคุมกำเนิด (NHS)"
        subtitle="National Health Service (NHS), 2024"
        iconName="menu_book"
        open={showNhsRef}
        onToggle={() => setShowNhsRef((v) => !v)}
      >
        <div className="p-4 text-[12px] text-[#5c434b] leading-relaxed">
          <strong className="text-[#241419]">อ้างอิงประสิทธิภาพวิธีคุมกำเนิด:</strong>{' '}
          National Health Service (NHS). How well contraception works at preventing pregnancy
          [Internet]. London: NHS; 2024 Jan 31 [cited 2026 Nov 26]. Available from:{' '}
          <a
            className="text-[#9e2d50] underline break-all"
            href="https://www.nhs.uk/contraception/choosing-contraception/how-well-it-works-at-preventing-pregnancy/"
            rel="noopener noreferrer"
            target="_blank"
          >
            https://www.nhs.uk/contraception/choosing-contraception/how-well-it-works-at-preventing-pregnancy/
          </a>
        </div>
      </AccordionSection>
    </section>
  );
}
