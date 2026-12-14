'use client';

import React, { useEffect, useRef } from 'react';
import {
  CONTRACEPTIVE_METHODS,
  ContraceptiveMethodId,
  MecCategory,
  THAI_ENUM_LABELS,
} from '@/domain/mec';
import { useAssessmentWizard } from '@/hooks/useAssessmentWizard';
import {
  ClinicalDisclosure,
  getCategoryStyle,
  MaterialIcon,
} from '@/components/assessment/ClinicalPrimitives';
import {
  DesktopSummarySidebar,
  MobileSummaryBar,
  PatientSummaryMetrics,
} from '@/components/assessment/PatientSummaryPanel';
import { Step4Comorbidities } from '@/components/assessment/Step4Comorbidities';
import { Step5Evaluation } from '@/components/assessment/Step5Evaluation';

const STEP_TITLES = [
  '',
  'ดำเนินการต่อ (ขั้นที่ 2: การคัดกรองการตั้งครรภ์)',
  'ดำเนินการต่อ (ขั้นที่ 3: สัญญาณเตือน)',
  'ดำเนินการต่อ (ขั้นที่ 4: โรคและยา)',
  'ดูผลประเมิน (ขั้นที่ 5)',
  'ดูคำแนะนำคลินิก (ขั้นที่ 6)',
  'เสร็จสิ้นและเริ่มเคสใหม่',
] as const;

const STEP_NAV = [
  { step: 1, title: 'ข้อมูลทั่วไป' },
  { step: 2, title: 'การตั้งครรภ์' },
  { step: 3, title: 'สัญญาณเตือน' },
  { step: 4, title: 'โรคและยา' },
  { step: 5, title: 'ผลประเมิน' },
  { step: 6, title: 'คำแนะนำคลินิก' },
] as const;

const STEP6_METHOD_OPTIONS: { id: ContraceptiveMethodId; shortLabel: string; fullLabel: string }[] =
  [
    {
      id: 'IMPLANT',
      shortLabel: 'Implant',
      fullLabel: 'ยาฝังคุมกำเนิด (Implant 3 ปี) - แนะนำ LARC',
    },
    { id: 'COC', shortLabel: 'COC', fullLabel: 'ยาเม็ดฮอร์โมนรวม (COC)' },
    { id: 'POP', shortLabel: 'POP', fullLabel: 'ยาคุมฮอร์โมนเดี่ยว (POP)' },
    { id: 'DMPA', shortLabel: 'DMPA', fullLabel: 'ยาฉีดคุมกำเนิด (DMPA)' },
    { id: 'CU_IUD', shortLabel: 'Cu-IUD', fullLabel: 'ห่วงอนามัยทองแดง (Cu-IUD)' },
  ];

export default function ContraceptiveDecisionSupportPage() {
  const {
    currentStep,
    setCurrentStep,
    showStandardRef,
    setShowStandardRef,
    state,
    updateState,
    mutateState,
    evaluation,
    showBackupPopup,
    setShowBackupPopup,
    hisSavedPayload,
    handleMockSaveHis,
    resetForm,
  } = useAssessmentWizard();

  const stepperContainerRef = useRef<HTMLDivElement | null>(null);
  const stepNavRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(false);
  const [step4SubError, setStep4SubError] = React.useState(false);

  const updateStepperScrollState = () => {
    const container = stepperContainerRef.current;
    if (!container) return;
    setCanScrollLeft(container.scrollLeft > 6);
    setCanScrollRight(
      container.scrollLeft + container.clientWidth < container.scrollWidth - 6
    );
  };

  const scrollStepperBy = (delta: number) => {
    const container = stepperContainerRef.current;
    if (!container) return;
    container.scrollBy({ left: delta, behavior: 'smooth' });
  };

  useEffect(() => {
    const container = stepperContainerRef.current;
    const activeNav = stepNavRefs.current[currentStep];
    if (container && activeNav) {
      const targetLeft =
        activeNav.offsetLeft - container.clientWidth / 2 + activeNav.offsetWidth / 2;
      container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
      const timer = setTimeout(updateStepperScrollState, 250);
      window.scrollTo({ top: 0 });
      return () => clearTimeout(timer);
    }
    window.scrollTo({ top: 0 });
  }, [currentStep]);

  useEffect(() => {
    updateStepperScrollState();
    window.addEventListener('resize', updateStepperScrollState);
    return () => window.removeEventListener('resize', updateStepperScrollState);
  }, []);

  const age = typeof state.age === 'number' ? state.age : 28;
  const sbp = typeof state.sbp === 'number' ? state.sbp : 118;
  const dbp = typeof state.dbp === 'number' ? state.dbp : 76;
  const cigs = typeof state.cigarettesPerDay === 'number' ? state.cigarettesPerDay : 0;
  const bmi = evaluation.bmiInfo.bmi ?? 22.0;

  const rfChecked =
    !state.redFlagNone &&
    (state.redFlagMigraineAura ||
      state.redFlagBreastCancer ||
      state.redFlagVteStrokeIhd ||
      state.redFlagSevereHypertension ||
      state.redFlagUnexplainedBleedingOrPid ||
      (state.redFlagPostpartum && state.postpartumPeriod !== 'none') ||
      state.redFlagHeavySmokingOver35 ||
      state.redFlagEnzymeInducingDrugs);

  const anyPreg = !state.pregnancyNoneOfSix && state.pregnancyCriteriaSelected.length > 0;

  const getMissingStep4SubOptionElementId = (): string | null => {
    if (state.noComorbidities) return null;
    if (state.hasVhd && !state.vhdType) return 'cm-vhd';
    if (state.hasCirrhosis && !state.cirrhosisSeverity) return 'cm-cirrhosis';
    if (state.hasGallbladderStone && !state.gallbladderStoneType) return 'cm-gallbladder';
    if (state.hasBreastDisease && !state.breastDiseaseType) return 'cm-breast';
    if (state.hasEpilepsy && !state.epilepsyDrugType) return 'cm-epi';
    return null;
  };

  const goToStep = (step: number) => {
    if (step < 1 || step > 6) return;
    if (currentStep === 4 && step >= 5) {
      const missingId = getMissingStep4SubOptionElementId();
      if (missingId) {
        setStep4SubError(true);
        setTimeout(() => {
          document
            .getElementById(missingId)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 50);
        return;
      }
    }
    setCurrentStep(step);
  };

  const selectMethodAndGoStep6 = (methodId: ContraceptiveMethodId) => {
    updateState('selectedMethod', methodId);
    setCurrentStep(6);
  };

  const handleNextStep = () => {
    if (
      currentStep === 2 &&
      !anyPreg &&
      state.uptResult === 'negative' &&
      state.unprotectedSex5Days !== 'yes'
    ) {
      setShowBackupPopup(true);
      return;
    }

    // Step 3 Red Flags acts as a short cut directly to Step 5 (PDF Page 18)
    if (currentStep === 3 && rfChecked) {
      goToStep(5);
      return;
    }

    // Step 4: Require sub-option selection for diseases with mandatory sub-choices
    if (currentStep === 4) {
      const missingId = getMissingStep4SubOptionElementId();
      if (missingId) {
        setStep4SubError(true);
        setTimeout(() => {
          document
            .getElementById(missingId)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 50);
        return;
      }
    }

    if (currentStep < 6) {
      goToStep(currentStep + 1);
    } else {
      handleResetFormAll();
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      goToStep(currentStep - 1);
    }
  };

  const handleResetFormAll = () => {
    if (window.confirm('ต้องการล้างข้อมูลเพื่อเริ่มประเมินเคสผู้รับบริการรายใหม่หรือไม่?')) {
      resetForm();
    }
  };

  const handleTogglePreg = (id: string) => {
    mutateState((prev) => {
      const exists = prev.pregnancyCriteriaSelected.includes(id);
      const nextList = exists
        ? prev.pregnancyCriteriaSelected.filter((item) => item !== id)
        : [...prev.pregnancyCriteriaSelected, id];
      return {
        ...prev,
        pregnancyCriteriaSelected: nextList,
        pregnancyNoneOfSix: nextList.length === 0,
        uptResult:
          nextList.length === 0 && prev.uptResult === 'not_done' ? 'negative' : prev.uptResult,
      };
    });
  };

  // BMI labels
  const bmiSubText =
    bmi < 18.5
      ? 'น้อยกว่าเกณฑ์'
      : bmi <= 22.9
      ? 'ปกติ (18.5-22.9)'
      : bmi <= 24.9
      ? 'น้ำหนักเกิน'
      : bmi < 30
      ? 'โรคอ้วนระดับ 1'
      : 'โรคอ้วน ≥ 30';

  const liveBmiLabelText =
    bmi < 18.5
      ? `BMI: ${bmi} kg/m² (น้อยกว่าเกณฑ์)`
      : bmi <= 22.9
      ? `BMI: ${bmi} kg/m² (สมส่วน)`
      : bmi <= 24.9
      ? `BMI: ${bmi} kg/m² (น้ำหนักเกิน)`
      : bmi < 30
      ? `BMI: ${bmi} kg/m² (โรคอ้วนระดับ 1)`
      : `BMI: ${bmi} kg/m² (โรคอ้วน ≥ 30 เสี่ยงหลอดเลือด)`;

  // BP labels
  const bpIsStage2 = sbp >= 160 || dbp >= 100;
  const bpIsStage1 = !bpIsStage2 && (sbp >= 140 || dbp >= 90);

  const bpSubText = bpIsStage2
    ? 'HT Stage 2 (สูงมาก)'
    : bpIsStage1
    ? 'HT Stage 1 (สูง)'
    : 'ปกติ Normo';

  const liveBpLabelText = bpIsStage2
    ? `BP: ${sbp}/${dbp} mmHg (สูงระดับ 2 ห้ามใช้ COC Cat 4)`
    : bpIsStage1 && age >= 35
    ? `BP: ${sbp}/${dbp} mmHg (สูงระดับ 1 + อายุ ≥ 35 ปี -> COC Cat 3/4)`
    : bpIsStage1
    ? `BP: ${sbp}/${dbp} mmHg (สูงระดับ 1 Cat 3 COC)`
    : `ความดันโลหิต: ${sbp}/${dbp} mmHg (ปกติ)`;

  // Age-only WHO MEC 6th Ed. breakdown
  const ageCocCat: MecCategory = age >= 40 ? 2 : 1;
  const ageDmpaCat: MecCategory = age < 18 || age > 45 ? 2 : 1;
  const ageIudCat: MecCategory = age < 20 ? 2 : 1;
  const hasAgeCat2 = ageCocCat === 2 || ageDmpaCat === 2 || ageIudCat === 2;
  const ageOnlySummaryText = `COC(${ageCocCat}) POP(1) DMPA(${ageDmpaCat}) Implant(1) Cu-IUD(${ageIudCat})`;

  // Smoking labels
  const isHeavySmokerOver35 = state.smokingStatus === 'smoker' && age >= 35 && cigs >= 15;
  const isLightSmokerOver35 = state.smokingStatus === 'smoker' && age >= 35 && cigs < 15;
  const isSmokerUnder35 = state.smokingStatus === 'smoker' && age < 35;

  const smkSummaryText =
    state.smokingStatus === 'none'
      ? 'ไม่สูบ'
      : state.cigarettesPerDay === ''
      ? 'สูบ (ไม่ระบุมวน/วัน)'
      : `สูบ ${cigs} มวน/วัน`;

  const smkSubText =
    state.smokingStatus === 'none'
      ? 'เสี่ยงต่ำ'
      : isHeavySmokerOver35
      ? 'COC(4) POP(1) DMPA(1) Implant(1) Cu-IUD(1)'
      : isLightSmokerOver35
      ? 'COC(3) POP(1) DMPA(1) Implant(1) Cu-IUD(1)'
      : 'COC(2) POP(1) DMPA(1) Implant(1) Cu-IUD(1)';

  const hasBmiCombinedRisk =
    bmi >= 30 &&
    (age >= 35 ||
      state.smokingStatus === 'smoker' ||
      bpIsStage1 ||
      bpIsStage2 ||
      (!state.noComorbidities && (state.hasHypertension || state.hasDiabetes)));

  const allMethodsCat1 = (
    ['COC', 'POP', 'DMPA', 'IMPLANT', 'CU_IUD'] as ContraceptiveMethodId[]
  ).every((m) => evaluation.methods[m].finalCategory === 1);

  const selectedMethodEval = evaluation.methods[state.selectedMethod];
  const selectedMethodInfo = CONTRACEPTIVE_METHODS[state.selectedMethod];
  const selectedMethodCatStyle = getCategoryStyle(selectedMethodEval.finalCategory);

  const summaryMetrics: PatientSummaryMetrics = {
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
  };

  return (
    <div className="bg-[#faf5f6] text-[#241419] antialiased min-h-screen flex flex-col pb-24 selection:bg-[#ffbdca] selection:text-[#7e1339]">
      {/* Sticky Top App Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#eddce2] px-4 py-2.5 no-print">
        <div className="flex items-center justify-between gap-3 max-w-5xl mx-auto">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#fff0f3] text-[#9e2d50] flex items-center justify-center border border-[#f5cbd6] shrink-0">
              <MaterialIcon name="local_hospital" className="w-5 h-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-[14.5px] sm:text-[15.5px] font-bold text-[#241419] truncate leading-tight tracking-tight">
                  คุมกำเนิด รพ.สต.
                </h1>
                <span className="px-1.5 py-0.5 rounded text-[10.5px] font-bold bg-[#fff0f3] text-[#9e2d50] border border-[#f5cbd6] shrink-0">
                  ปฐมภูมิ
                </span>
              </div>
              <span className="text-[11.5px] text-[#765660] truncate">WHO MEC 6th Edition</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              className="h-9 px-2 sm:px-2.5 rounded-lg border border-[#e5ccd3] bg-white text-[#564145] hover:bg-[#fff0f3] flex items-center gap-1.5 text-[12px] font-semibold transition-colors active:scale-95 cursor-pointer"
              onClick={handleResetFormAll}
              title="ล้างข้อมูล"
              type="button"
            >
              <MaterialIcon name="restart_alt" className="w-[18px] h-[18px] text-[#765660]" />
              <span className="hidden sm:inline">เคสใหม่</span>
            </button>
            <button
              className="h-9 px-2.5 sm:px-3 rounded-lg border border-[#f0dce2] bg-[#fff0f3] hover:bg-[#ffe3ea] text-[#9e2d50] text-[12px] font-bold flex items-center gap-1.5 transition-colors active:scale-95 cursor-pointer"
              onClick={() => setShowStandardRef(true)}
              type="button"
            >
              <MaterialIcon name="menu_book" className="w-4 h-4" />
              <span className="sm:hidden">MEC</span>
              <span className="hidden sm:inline">เกณฑ์ MEC</span>
            </button>
          </div>
        </div>
      </header>

      {/* Streamlined Sticky Stepper */}
      <nav
        aria-label="ขั้นตอนการประเมิน"
        className="w-full bg-white border-b border-[#eddce2] sticky top-[57px] z-30 no-print"
      >
        <div className="max-w-5xl mx-auto px-3 sm:px-4">
          <div className="relative flex items-center py-1.5">
            {canScrollLeft && (
              <div className="md:hidden absolute left-0 top-0 bottom-0 z-10 flex items-center bg-gradient-to-r from-white via-white/95 to-transparent pr-2">
                <button
                  type="button"
                  onClick={() => scrollStepperBy(-160)}
                  aria-label="เลื่อนขั้นตอนไปทางซ้าย"
                  className="w-7 h-7 rounded-full bg-[#fff0f3] border border-[#f5cbd6] text-[#9e2d50] flex items-center justify-center active:scale-95 cursor-pointer"
                >
                  <MaterialIcon name="chevron_left" className="w-4 h-4" />
                </button>
              </div>
            )}

            <div
              ref={stepperContainerRef}
              onScroll={updateStepperScrollState}
              className="flex md:grid md:grid-cols-6 items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth w-full"
              id="stepper-container"
            >
              {STEP_NAV.map((item) => {
                const isActive = item.step === currentStep;
                const isCompleted = item.step < currentStep;
                return (
                  <button
                    key={item.step}
                    ref={(el) => {
                      stepNavRefs.current[item.step] = el;
                    }}
                    className={`step-nav-item flex items-center md:justify-center gap-1.5 px-2.5 py-2 rounded-xl shrink-0 min-h-[40px] transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#fff0f3] border border-[#f5cbd6] text-[#9e2d50]'
                        : isCompleted
                        ? 'bg-transparent border border-transparent text-[#16563C] hover:bg-[#fcf8f9]'
                        : 'bg-transparent border border-transparent text-[#5c434b] hover:bg-[#fcf8f9]'
                    }`}
                    id={`step-nav-${item.step}`}
                    onClick={() => goToStep(item.step)}
                    type="button"
                  >
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 tabular-nums ${
                        isActive
                          ? 'bg-[#9e2d50] text-white'
                          : isCompleted
                          ? 'bg-[#E7F3ED] text-[#16563C]'
                          : 'bg-[#f3e1e6] text-[#5c434b]'
                      }`}
                      id={`step-icon-${item.step}`}
                    >
                      {isCompleted ? '✓' : item.step}
                    </span>
                    <span
                      className={`text-[12px] whitespace-nowrap ${
                        isActive
                          ? 'font-bold text-[#9e2d50]'
                          : isCompleted
                          ? 'font-semibold text-[#241419]'
                          : 'font-medium text-[#5c434b]'
                      }`}
                      id={`step-title-${item.step}`}
                    >
                      {item.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {canScrollRight && (
              <div className="md:hidden absolute right-0 top-0 bottom-0 z-10 flex items-center bg-gradient-to-l from-white via-white/95 to-transparent pl-2">
                <button
                  type="button"
                  onClick={() => scrollStepperBy(160)}
                  aria-label="เลื่อนขั้นตอนไปทางขวา"
                  className="w-7 h-7 rounded-full bg-[#fff0f3] border border-[#f5cbd6] text-[#9e2d50] flex items-center justify-center active:scale-95 cursor-pointer"
                >
                  <MaterialIcon name="chevron_right" className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Continuous Subtle Progress Line */}
        <div className="w-full h-[3px] bg-[#f4e5ea]">
          <div
            className="h-full bg-[#9e2d50] transition-all duration-200"
            style={{ width: `${(currentStep / 6) * 100}%` }}
          />
        </div>
      </nav>

      {/* Responsive Workspace Shell: 1-Col Mobile/Tablet, 2-Col Desktop (lg+) */}
      <div className="w-full max-w-5xl mx-auto px-3.5 sm:px-4 pt-4 flex flex-col gap-4 flex-1">
        {/* Compact Collapsible Summary Bar on Mobile & Tablet (< lg) */}
        <MobileSummaryBar
          currentStep={currentStep}
          state={state}
          metrics={summaryMetrics}
        />

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6 lg:items-start">
          {/* PRIMARY COLUMN: ACTIVE STEP */}
          <main className="w-full min-w-0 flex flex-col gap-4">
            {/* ================= STEP 1: ข้อมูลทั่วไป ================= */}
            {currentStep === 1 && (
              <section className="step-panel flex flex-col gap-4" id="step-panel-1">
                <div className="bg-white rounded-2xl border border-[#ebd9df] p-4 sm:p-5 flex flex-col gap-5">
                  {/* Panel Header */}
                  <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#f2e4e9]">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#fff0f3] text-[#9e2d50] flex items-center justify-center font-bold text-[15px] border border-[#f5cbd6] shrink-0">
                        1
                      </div>
                      <div>
                        <h2 className="text-[17px] font-bold text-[#241419] leading-snug">
                          ข้อมูลทั่วไปและสัญญาณชีพ
                        </h2>
                        <p className="text-[12.5px] text-[#664e56] mt-0.5">
                          General Info &amp; Vitals คัดกรองเบื้องต้น
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#fff0f3] text-[#9e2d50] border border-[#f5cbd6] shrink-0">
                      รพ.สต.
                    </span>
                  </div>

                  {/* Age & LMP Side-by-Side on Tablet/Desktop */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        className="block text-[13.5px] font-bold text-[#241419] mb-1.5"
                        htmlFor="input-age"
                      >
                        อายุผู้รับบริการ (ปีบริบูรณ์) <span className="text-[#8F1D1D]">*</span>
                      </label>
                      <div className="relative">
                        <input
                          className="w-full h-11 px-3.5 pr-12 rounded-xl border border-[#dcbfc4] bg-white text-[#241419] text-[15px] font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#9e2d50]"
                          id="input-age"
                          max={60}
                          min={10}
                          onChange={(e) =>
                            updateState(
                              'age',
                              e.target.value === '' ? '' : Number(e.target.value)
                            )
                          }
                          type="number"
                          value={state.age}
                        />
                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-[#765660]">
                          ปี
                        </span>
                      </div>
                    </div>

                    <div>
                      <label
                        className="block text-[13.5px] font-bold text-[#241419] mb-1.5"
                        htmlFor="input-lmp"
                      >
                        วันแรกของประจำเดือนรอบล่าสุด (LMP) <span className="text-[#8F1D1D]">*</span>
                      </label>
                      <input
                        className="w-full h-11 px-3.5 rounded-xl border border-[#dcbfc4] bg-white text-[#241419] text-[14.5px] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#9e2d50]"
                        id="input-lmp"
                        onChange={(e) => updateState('lmpDate', e.target.value)}
                        type="date"
                        value={state.lmpDate}
                      />
                    </div>
                  </div>

                  {/* Age WHO MEC Disclosure */}
                  <ClinicalDisclosure
                    id="hint-age-mec"
                    tone={hasAgeCat2 || age >= 35 ? 'info' : 'safe'}
                    detailLabel="ดูรายละเอียดเกณฑ์ตามช่วงอายุ"
                    hideLabel="ซ่อนรายละเอียด"
                    summary={
                      <div className="font-bold">
                        เกณฑ์อายุอย่างเดียว (WHO MEC): {ageOnlySummaryText}
                      </div>
                    }
                  >
                    <div>
                      {age < 18 && 'อายุ < 18 ปี: DMPA(2), Cu-IUD(2) • '}
                      {age >= 18 && age < 20 && 'อายุ 18–19 ปี: Cu-IUD(2), DMPA(1) • '}
                      {age >= 40 && age <= 45 && 'อายุ 40–45 ปี: COC(2), DMPA(1) • '}
                      {age > 45 && 'อายุ > 45 ปี: COC(2), DMPA(2) • '}
                      {age >= 35
                        ? 'อายุ ≥ 35 ปี: ระบบจะล็อกเงื่อนไข "อายุ ≥ 35 ปี" อัตโนมัติทุกจุดในหน้าโรคประจำตัวเพื่อป้องกันความผิดพลาด'
                        : 'POP(1) และ Implant(1) ใช้ได้ทุกช่วงอายุ'}
                    </div>
                  </ClinicalDisclosure>

                  {/* Smoking Section */}
                  <div className="space-y-2.5 pt-1 border-t border-[#f3e6ea]">
                    <label className="block text-[13.5px] font-bold text-[#241419] pt-2">
                      การสูบบุหรี่
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label
                        className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer min-h-[46px] transition-colors ${
                          state.smokingStatus === 'none'
                            ? 'border-[#9e2d50] bg-[#fff0f3]'
                            : 'border-[#dcbfc4] bg-white hover:bg-[#fcf8f9]'
                        }`}
                      >
                        <input
                          checked={state.smokingStatus === 'none'}
                          className="w-4 h-4 accent-[#9e2d50] shrink-0"
                          id="input-smoking-none"
                          name="smoking-status"
                          onChange={() =>
                            mutateState((prev) => ({
                              ...prev,
                              smokingStatus: 'none',
                              cigarettesPerDay: '',
                              redFlagHeavySmokingOver35: false,
                            }))
                          }
                          type="radio"
                        />
                        <span className="text-[13.5px] font-semibold text-[#241419]">ไม่สูบ</span>
                      </label>

                      <label
                        className={`flex items-center gap-2 p-2.5 px-3 rounded-xl border cursor-pointer min-h-[46px] transition-colors ${
                          state.smokingStatus === 'smoker'
                            ? 'border-[#9e2d50] bg-[#fff0f3]'
                            : 'border-[#dcbfc4] bg-white hover:bg-[#fcf8f9]'
                        }`}
                      >
                        <input
                          checked={state.smokingStatus === 'smoker'}
                          className="w-4 h-4 accent-[#9e2d50] shrink-0"
                          id="input-smoking-yes"
                          name="smoking-status"
                          onChange={() =>
                            mutateState((prev) => ({
                              ...prev,
                              smokingStatus: 'smoker',
                              cigarettesPerDay:
                                prev.cigarettesPerDay === '' ? 1 : prev.cigarettesPerDay,
                            }))
                          }
                          type="radio"
                        />
                        <span className="text-[13.5px] font-semibold text-[#241419] shrink-0">
                          สูบ (ระบุ)
                        </span>
                        <input
                          aria-label="จำนวนบุหรี่ (มวน/วัน)"
                          className="w-20 h-9 px-2 rounded-lg border border-[#dcbfc4] bg-white text-[13.5px] font-bold text-[#241419] text-center tabular-nums focus:outline-none focus:ring-2 focus:ring-[#9e2d50]"
                          id="input-cigarettes"
                          max={100}
                          min={0}
                          onChange={(e) => {
                            const raw = e.target.value;
                            mutateState((prev) => ({
                              ...prev,
                              smokingStatus: 'smoker',
                              cigarettesPerDay: raw === '' ? '' : Number(raw),
                            }));
                          }}
                          onFocus={() => {
                            if (state.smokingStatus !== 'smoker') {
                              mutateState((prev) => ({
                                ...prev,
                                smokingStatus: 'smoker',
                              }));
                            }
                          }}
                          placeholder="จำนวน"
                          type="number"
                          value={state.smokingStatus === 'smoker' ? state.cigarettesPerDay : ''}
                        />
                        <span className="text-[12.5px] text-[#664e56] shrink-0">มวน/วัน</span>
                      </label>
                    </div>

                    {state.smokingStatus === 'smoker' && (
                      <ClinicalDisclosure
                        id="hint-smoking"
                        tone={isHeavySmokerOver35 ? 'danger' : 'warning'}
                        summary={
                          <div className="space-y-1.5">
                            <div className="font-bold">ผลประเมิน: {smkSubText}</div>
                            {isLightSmokerOver35 && (
                              <div className="font-semibold text-[#9e2d50]">
                                แจ้งเตือน (เมื่อเลือก COC): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                              </div>
                            )}
                            {isHeavySmokerOver35 && (
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-bold text-[#8F1D1D]">
                                  CAT 4: ห้ามใช้วิธี COC โดยเด็ดขาด
                                </span>
                                <button
                                  className="px-2.5 py-1 rounded-lg bg-[#8F1D1D] text-white text-[11.5px] font-bold cursor-pointer hover:bg-[#751616] transition-colors"
                                  onClick={() => selectMethodAndGoStep6('COC')}
                                  type="button"
                                >
                                  ดูผลส่วนที่ 5 (CAT 4)
                                </button>
                              </div>
                            )}
                          </div>
                        }
                      >
                        {isSmokerUnder35 && (
                          <div>
                            เหตุผล: การสูบบุหรี่เพิ่มความเสี่ยงต่อระบบหลอดเลือด แต่ในผู้ที่อายุน้อยกว่า 35 ปียังสามารถใช้ได้โดยควรแนะนำให้ลด/เลิกบุหรี่
                          </div>
                        )}
                        {isLightSmokerOver35 && (
                          <div>
                            เหตุผล: อายุ 35 ปีขึ้นไปร่วมกับการสูบบุหรี่ เพิ่มความเสี่ยงต่อการเกิดโรคหลอดเลือดหัวใจและหลอดเลือดสมองตีบ
                          </div>
                        )}
                        {isHeavySmokerOver35 && (
                          <div>
                            เหตุผล: บุหรี่ทำให้หลอดเลือดอักเสบและเกร็งตัวง่ายอยู่แล้ว ฮอร์โมนในยาคุมจะยิ่งเร่งให้เลือดข้นและแข็งตัวเป็นก้อนง่ายขึ้น ยิ่งประกอบกับอายุ 35 ปีขึ้นไปร่วมกับสูบบุหรี่หนัก (15 มวน/วันขึ้นไป) จะส่งผลอันตรายมากขึ้นและเสี่ยงต่อการเกิดเส้นเลือดสมองตีบ (อัมพฤกษ์/อัมพาต) หรือหัวใจวายเฉียบพลันสูงมาก
                          </div>
                        )}
                      </ClinicalDisclosure>
                    )}
                  </div>

                  {/* Vitals & BMI Section: 2x2 Mobile, 4-Col Tablet/Desktop */}
                  <div className="pt-3 border-t border-[#f3e6ea] space-y-3.5">
                    <div className="flex items-center gap-2 text-[#9e2d50]">
                      <MaterialIcon name="monitor_heart" className="w-[18px] h-[18px]" />
                      <h3 className="text-[13.5px] font-bold text-[#241419]">
                        สัญญาณชีพ &amp; ดัชนีมวลกาย
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label
                          className="block text-[12px] font-semibold text-[#5c434b] mb-1"
                          htmlFor="input-weight"
                        >
                          น้ำหนัก (กก.)
                        </label>
                        <div className="relative">
                          <input
                            className="w-full h-10 px-3 pr-9 rounded-xl border border-[#dcbfc4] bg-white text-[14.5px] font-bold text-[#241419] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#9e2d50]"
                            id="input-weight"
                            onChange={(e) =>
                              updateState(
                                'weightKg',
                                e.target.value === '' ? '' : Number(e.target.value)
                              )
                            }
                            step="0.5"
                            type="number"
                            value={state.weightKg}
                          />
                          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11.5px] text-[#765660]">
                            กก.
                          </span>
                        </div>
                      </div>

                      <div>
                        <label
                          className="block text-[12px] font-semibold text-[#5c434b] mb-1"
                          htmlFor="input-height"
                        >
                          ส่วนสูง (ซม.)
                        </label>
                        <div className="relative">
                          <input
                            className="w-full h-10 px-3 pr-9 rounded-xl border border-[#dcbfc4] bg-white text-[14.5px] font-bold text-[#241419] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#9e2d50]"
                            id="input-height"
                            onChange={(e) =>
                              updateState(
                                'heightCm',
                                e.target.value === '' ? '' : Number(e.target.value)
                              )
                            }
                            type="number"
                            value={state.heightCm}
                          />
                          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11.5px] text-[#765660]">
                            ซม.
                          </span>
                        </div>
                      </div>

                      <div>
                        <label
                          className="block text-[12px] font-semibold text-[#5c434b] mb-1"
                          htmlFor="input-sbp"
                        >
                          BP บน (SBP)
                        </label>
                        <div className="relative">
                          <input
                            className="w-full h-10 px-3 pr-12 rounded-xl border border-[#dcbfc4] bg-white text-[14.5px] font-bold text-[#241419] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#9e2d50]"
                            id="input-sbp"
                            onChange={(e) =>
                              updateState(
                                'sbp',
                                e.target.value === '' ? '' : Number(e.target.value)
                              )
                            }
                            type="number"
                            value={state.sbp}
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10.5px] text-[#765660]">
                            mmHg
                          </span>
                        </div>
                      </div>

                      <div>
                        <label
                          className="block text-[12px] font-semibold text-[#5c434b] mb-1"
                          htmlFor="input-dbp"
                        >
                          BP ล่าง (DBP)
                        </label>
                        <div className="relative">
                          <input
                            className="w-full h-10 px-3 pr-12 rounded-xl border border-[#dcbfc4] bg-white text-[14.5px] font-bold text-[#241419] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#9e2d50]"
                            id="input-dbp"
                            onChange={(e) =>
                              updateState(
                                'dbp',
                                e.target.value === '' ? '' : Number(e.target.value)
                              )
                            }
                            type="number"
                            value={state.dbp}
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10.5px] text-[#765660]">
                            mmHg
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Dynamic Live BMI & BP Status Strips */}
                    <div className="space-y-2.5">
                      {/* BMI Status */}
                      <ClinicalDisclosure
                        tone={hasBmiCombinedRisk ? 'warning' : bmi >= 25 ? 'warning' : 'safe'}
                        summary={
                          <div className="flex items-start gap-2.5">
                            <span
                              className={`w-5 h-5 mt-0.5 rounded-md flex items-center justify-center font-bold text-[11px] shrink-0 ${
                                bmi >= 30
                                  ? 'bg-[#FBF1E3] text-[#7D490D] border border-[#ebd3b0]'
                                  : 'bg-[#E7F3ED] text-[#16563C] border border-[#c3e0d1]'
                              }`}
                              id="card-bmi-icon"
                            >
                              {bmi >= 30 ? '!' : '✓'}
                            </span>
                            <div className="min-w-0 flex-1 space-y-1">
                              <span
                                className="font-bold text-[#241419] block leading-snug tabular-nums"
                                id="live-bmi-label"
                              >
                                {liveBmiLabelText}
                              </span>
                              {hasBmiCombinedRisk ? (
                                <div className="space-y-1">
                                  <div className="font-bold text-[#7D490D]">
                                    ผลประเมิน: COC(3) POP(2) DMPA(2) Implant(2) Cu-IUD(1)
                                  </div>
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-semibold text-[#9e2d50]">
                                      CAT 3 : ไม่แนะนำ/ไม่ควรใช้วิธี COC (ส่งต่อปรึกษาแพทย์ หรือ Teleconsult)
                                    </span>
                                    <button
                                      className="px-2.5 py-1 rounded-lg bg-[#9e2d50] text-white text-[11px] font-bold cursor-pointer hover:bg-[#832240] transition-colors"
                                      onClick={() => selectMethodAndGoStep6('COC')}
                                      type="button"
                                    >
                                      ดูผลส่วนที่ 5 (CAT 3)
                                    </button>
                                  </div>
                                </div>
                              ) : bmi >= 30 ? (
                                <span className="text-[12px] text-[#7D490D] font-semibold block">
                                  ผลประเมิน: COC(2) POP(1) DMPA(1) Implant(1) Cu-IUD(1)
                                </span>
                              ) : null}
                            </div>
                          </div>
                        }
                      >
                        {hasBmiCombinedRisk && (
                          <div>
                            <strong>เหตุผล:</strong> เพราะน้ำหนักตัวที่มากร่วมกับปัจจัยเสี่ยงอื่นจะยิ่งเพิ่มความเสี่ยงทำให้เกิดลิ่มเลือดอุดตันในหลอดเลือด
                          </div>
                        )}
                      </ClinicalDisclosure>

                      {/* BP Status */}
                      <ClinicalDisclosure
                        tone={
                          bpIsStage2 || (bpIsStage1 && age >= 35)
                            ? 'danger'
                            : bpIsStage1
                            ? 'warning'
                            : 'safe'
                        }
                        summary={
                          <div className="flex items-start gap-2.5">
                            <span
                              className={`w-5 h-5 mt-0.5 rounded-md flex items-center justify-center font-bold text-[11px] shrink-0 ${
                                bpIsStage2
                                  ? 'bg-[#FCEAEA] text-[#8F1D1D] border border-[#efc4c4]'
                                  : bpIsStage1
                                  ? 'bg-[#FBF1E3] text-[#7D490D] border border-[#ebd3b0]'
                                  : 'bg-[#E7F3ED] text-[#16563C] border border-[#c3e0d1]'
                              }`}
                              id="card-bp-icon"
                            >
                              {bpIsStage2 || bpIsStage1 ? '!' : '✓'}
                            </span>
                            <div className="min-w-0 flex-1 space-y-1">
                              <span
                                className="font-bold text-[#241419] block leading-snug tabular-nums"
                                id="live-bp-label"
                              >
                                {liveBpLabelText}
                              </span>
                              {(bpIsStage2 || bpIsStage1) && (
                                <div className="space-y-1 text-[12px]">
                                  <div className="text-[#8F1D1D] font-semibold">
                                    ความดันโลหิตสูง แนะนำนั่งพัก อย่างน้อย 15 นาที แล้ววัดความดันซ้ำ แล้วถ้าคงค่าเดิมให้สงสัยว่าเป็นความดันโลหิตสูง
                                  </div>
                                  {bpIsStage2 ? (
                                    <>
                                      <div className="font-bold">
                                        ผลประเมิน: COC(4) POP(2) DMPA(3) Implant(2) Cu-IUD(1)
                                      </div>
                                      <div className="font-semibold text-[#7D490D]">
                                        แจ้งเตือน (เมื่อเลือก DMPA): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                                      </div>
                                    </>
                                  ) : age >= 35 ? (
                                    <>
                                      <div className="font-bold">
                                        ผลประเมิน (ความดันสูง + อายุ ≥ 35 ปี): COC(3/4) POP(2) DMPA(3) Implant(2) Cu-IUD(1)
                                      </div>
                                      <div className="font-semibold text-[#7D490D]">
                                        แจ้งเตือน (เมื่อเลือก DMPA / CAT 3): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                                      </div>
                                    </>
                                  ) : (
                                    <>
                                      <div className="font-bold">
                                        ผลประเมิน: COC(3) POP(1) DMPA(2) Implant(1) Cu-IUD(1)
                                      </div>
                                      <div className="font-semibold text-[#9e2d50]">
                                        แจ้งเตือน (เมื่อเลือก COC): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                                      </div>
                                    </>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        }
                      >
                        {bpIsStage2 && (
                          <div>
                            <strong>เหตุผล (CAT 4 COC):</strong> ฮอร์โมนเอสโตรเจนในยาคุมจะส่งผลให้ความดันโลหิตสูงขึ้นอีก และทำให้เลือดแข็งตัวง่ายขึ้น ซึ่งจะไปซ้ำเติมหลอดเลือดที่กำลังมีปัญหา และเพิ่มความเสี่ยงรุนแรงต่อการเกิดเส้นเลือดสมองตีบ/แตก หรือหัวใจวายเฉียบพลันได้
                          </div>
                        )}
                      </ClinicalDisclosure>
                    </div>
                  </div>

                  {/* Postpartum Status — Single Clean Divided List */}
                  <div className="pt-3 border-t border-[#f3e6ea] space-y-2.5">
                    <label className="block text-[13.5px] font-bold text-[#241419]">
                      ภาวะหลังคลอดและการให้นมบุตร
                    </label>
                    <div className="rounded-xl border border-[#ebd9df] bg-white divide-y divide-[#f2e4e9] overflow-hidden">
                      <label className="flex items-center gap-3 px-3.5 py-3 hover:bg-[#fcf8f9] cursor-pointer min-h-[46px]">
                        <input
                          checked={!state.redFlagPostpartum || state.postpartumPeriod === 'none'}
                          className="w-4 h-4 accent-[#9e2d50] shrink-0"
                          name="postpartum-status"
                          onChange={() =>
                            mutateState((prev) => ({
                              ...prev,
                              redFlagPostpartum: false,
                              postpartumPeriod: 'none',
                            }))
                          }
                          type="radio"
                          value="none"
                        />
                        <span className="text-[13.5px] font-medium text-[#241419]">
                          ไม่ได้เพิ่งคลอดบุตร / ปกติ
                        </span>
                      </label>

                      <label className="flex items-center gap-3 px-3.5 py-3 hover:bg-[#fcf8f9] cursor-pointer min-h-[46px]">
                        <input
                          checked={
                            state.redFlagPostpartum && state.postpartumPeriod === '21_to_42_days'
                          }
                          className="w-4 h-4 accent-[#9e2d50] shrink-0"
                          name="postpartum-status"
                          onChange={() =>
                            mutateState((prev) => ({
                              ...prev,
                              redFlagNone: false,
                              redFlagPostpartum: true,
                              postpartumPeriod: '21_to_42_days',
                            }))
                          }
                          type="radio"
                          value="bf"
                        />
                        <span className="text-[13.5px] font-medium text-[#241419]">
                          ไม่ให้/ให้นมบุตร (หลังคลอด &lt; 6 สัปดาห์ / 21–42 วัน)
                        </span>
                      </label>

                      <label className="flex items-center gap-3 px-3.5 py-3 hover:bg-[#fcf8f9] cursor-pointer min-h-[46px]">
                        <input
                          checked={
                            state.redFlagPostpartum && state.postpartumPeriod === 'lt_21_days'
                          }
                          className="w-4 h-4 accent-[#9e2d50] shrink-0"
                          name="postpartum-status"
                          onChange={() =>
                            mutateState((prev) => ({
                              ...prev,
                              redFlagNone: false,
                              redFlagPostpartum: true,
                              postpartumPeriod: 'lt_21_days',
                            }))
                          }
                          type="radio"
                          value="bottle"
                        />
                        <span className="text-[13.5px] font-medium text-[#241419]">
                          หลังคลอด &lt; 21 วัน (&lt; 3 สัปดาห์)(ไม่ให้/ให้นมบุตร)
                        </span>
                      </label>

                      <label className="flex items-center gap-3 px-3.5 py-3 hover:bg-[#fcf8f9] cursor-pointer min-h-[46px]">
                        <input
                          checked={
                            state.redFlagPostpartum && state.postpartumPeriod === 'gte_6_weeks_bf'
                          }
                          className="w-4 h-4 accent-[#9e2d50] shrink-0"
                          name="postpartum-status"
                          onChange={() =>
                            mutateState((prev) => ({
                              ...prev,
                              redFlagNone: false,
                              redFlagPostpartum: true,
                              postpartumPeriod: 'gte_6_weeks_bf',
                            }))
                          }
                          type="radio"
                          value="bf6w"
                        />
                        <span className="text-[13.5px] font-medium text-[#241419]">
                          ให้นมบุตร (หลังคลอด ≥ 6 สัปดาห์)
                        </span>
                      </label>
                    </div>

                    {state.redFlagPostpartum && state.postpartumPeriod !== 'none' && (
                      <ClinicalDisclosure
                        tone={state.postpartumPeriod === 'gte_6_weeks_bf' ? 'warning' : 'danger'}
                        summary={
                          <div className="font-bold">
                            {state.postpartumPeriod === 'lt_21_days' &&
                              'ผลประเมิน: COC(4) ห้ามใช้เด็ดขาด • แนะนำ Implant, DMPA, POP'}
                            {state.postpartumPeriod === '21_to_42_days' &&
                              'ผลประเมิน: COC(4) ตัดออกจากระบบทันที • แนะนำ POP, DMPA, Implant'}
                            {state.postpartumPeriod === 'gte_6_weeks_bf' &&
                              'ผลประเมิน: COC(3) หลีกเลี่ยง COC • แนะนำ POP, DMPA, Implant หรือ Cu-IUD'}
                          </div>
                        }
                      >
                        {state.postpartumPeriod === 'lt_21_days' && (
                          <div>
                            เหตุผล: ช่วง &lt; 21 วันหลังคลอด มีความเสี่ยงต่อการเกิดลิ่มเลือดอุดตัน (VTE) สูงตามธรรมชาติ และฮอร์โมนเอสโตรเจนกดการสร้างน้ำนม
                          </div>
                        )}
                        {state.postpartumPeriod === '21_to_42_days' && (
                          <div>
                            เหตุผล: ช่วงหลังคลอด &lt; 6 สัปดาห์ (21–42 วัน) ทั้งกรณีไม่ให้/ให้นมบุตร ฮอร์โมนเอสโตรเจนกดการสร้างน้ำนมและเพิ่มความเสี่ยงลิ่มเลือดอุดตัน
                          </div>
                        )}
                        {state.postpartumPeriod === 'gte_6_weeks_bf' && (
                          <div>
                            เหตุผล: ฮอร์โมนเอสโตรเจนในยาคุมรวมลดปริมาณและคุณภาพน้ำนมแม่
                          </div>
                        )}
                      </ClinicalDisclosure>
                    )}
                  </div>

                  {/* Subtle Footer Confirmation */}
                  <div className="pt-2 border-t border-[#f3e6ea] flex items-center gap-2 text-[#16563C] text-[12px]">
                    <MaterialIcon name="check_circle" className="w-4 h-4 shrink-0" />
                    <span>
                      สัญญาณชีพและดัชนีมวลกายของผู้รับบริการได้รับการประมวลผลตามเกณฑ์มาตรฐาน WHO MEC อัตโนมัติ
                    </span>
                  </div>
                </div>
              </section>
            )}

            {/* ================= STEP 2: การคัดกรองไม่ตั้งครรภ์ ================= */}
            {currentStep === 2 && (
              <section className="step-panel flex flex-col gap-4" id="step-panel-2">
                <div className="bg-white rounded-2xl border border-[#ebd9df] p-4 sm:p-5 flex flex-col gap-4">
                  <div className="flex items-center gap-3 pb-3.5 border-b border-[#f2e4e9]">
                    <div className="w-9 h-9 rounded-xl bg-[#fff0f3] text-[#9e2d50] flex items-center justify-center font-bold text-[15px] border border-[#f5cbd6] shrink-0">
                      2
                    </div>
                    <div>
                      <h2 className="text-[17px] font-bold text-[#241419] leading-snug">
                        คัดกรองการไม่ตั้งครรภ์ 6 ข้อ
                      </h2>
                      <p className="text-[12.5px] text-[#664e56] mt-0.5">
                        อย่างน้อย 1 ข้อเป็นจริง = มั่นใจว่าไม่ตั้งครรภ์
                      </p>
                    </div>
                  </div>

                  {/* Single Divided List (Replaces 7 nested cards) */}
                  <div className="rounded-xl border border-[#ebd9df] bg-white divide-y divide-[#f2e4e9] overflow-hidden">
                    {[
                      {
                        id: 'menses_7_days',
                        ckId: 'ck-p1',
                        title:
                          '1. อยู่ในช่วง 7 วันแรกนับจากวันแรกที่มีประจำเดือนปกติ (First 7 days of normal menses)',
                        sub: 'First 7 days of normal menses',
                      },
                      {
                        id: 'no_intercourse',
                        ckId: 'ck-p2',
                        title:
                          '2. ไม่เคยมีเพศสัมพันธ์เลยตั้งแต่มีประจำเดือนปกติครั้งล่าสุด, ตั้งแต่คลอดบุตร, หรือแท้งบุตร',
                        sub: 'ไม่มีโอกาสสัมผัสอสุจิหรือปฏิสนธิ',
                      },
                      {
                        id: 'consistent_contraception',
                        ckId: 'ck-p3',
                        title:
                          '3. ใช้วิธีคุมกำเนิดที่มีประสิทธิภาพสูงอย่างถูกต้องและสม่ำเสมอมาโดยตลอด',
                        sub: 'กินยาตรงเวลา / ยาฉีดยังไม่หมดฤทธิ์',
                      },
                      {
                        id: 'postpartum_4_weeks',
                        ckId: 'ck-p4',
                        title: '4. คลอดบุตรมาไม่เกิน 4 สัปดาห์ (Within 4 weeks postpartum)',
                        sub: 'รังไข่ยังไม่กลับมาทำงานตามรอบปกติ',
                      },
                      {
                        id: 'postabortion_7_days',
                        ckId: 'ck-p5',
                        title:
                          '5. เพิ่งแท้งบุตรหรือทำแท้งมาไม่เกิน 7 วัน (Within 7 days post-abortion)',
                        sub: 'สามารถเริ่มวิธีคุมกำเนิดรอบใหม่ได้ทันที',
                      },
                      {
                        id: 'lam_6_months',
                        ckId: 'ck-p6',
                        title:
                          '6. คลอดบุตรไม่เกิน 6 เดือน + ให้นมบุตรอย่างเดียว + ยังไม่มีประจำเดือนกลับมาเลย',
                        sub: 'เกณฑ์ Lactational Amenorrhea Method (LAM)',
                      },
                    ].map((item) => {
                      const checked =
                        !state.pregnancyNoneOfSix &&
                        state.pregnancyCriteriaSelected.includes(item.id);
                      return (
                        <label
                          key={item.id}
                          className={`flex items-start gap-3 px-3.5 py-3 cursor-pointer min-h-[48px] transition-colors ${
                            checked ? 'bg-[#fff7f9]' : 'hover:bg-[#fcf8f9]'
                          }`}
                        >
                          <input
                            checked={checked}
                            className="w-4 h-4 mt-1 accent-[#9e2d50] shrink-0"
                            id={item.ckId}
                            onChange={() => handleTogglePreg(item.id)}
                            type="checkbox"
                          />
                          <div>
                            <span className="text-[13.5px] font-semibold text-[#241419] block leading-snug">
                              {item.title}
                            </span>
                            <span className="text-[12px] text-[#664e56] block mt-0.5">
                              {item.sub}
                            </span>
                          </div>
                        </label>
                      );
                    })}

                    <label
                      className={`flex items-start gap-3 px-3.5 py-3 cursor-pointer min-h-[48px] transition-colors ${
                        state.pregnancyNoneOfSix || state.pregnancyCriteriaSelected.length === 0
                          ? 'bg-[#FCF7F0]'
                          : 'hover:bg-[#fcf8f9]'
                      }`}
                    >
                      <input
                        checked={
                          state.pregnancyNoneOfSix || state.pregnancyCriteriaSelected.length === 0
                        }
                        className="w-4 h-4 mt-1 accent-[#9e2d50] shrink-0"
                        onChange={(e) =>
                          mutateState((prev) => ({
                            ...prev,
                            pregnancyNoneOfSix: e.target.checked,
                            pregnancyCriteriaSelected: e.target.checked
                              ? []
                              : prev.pregnancyCriteriaSelected,
                            uptResult:
                              e.target.checked && prev.uptResult === 'not_done'
                                ? 'negative'
                                : prev.uptResult,
                          }))
                        }
                        type="checkbox"
                      />
                      <div>
                        <span className="text-[13.5px] font-semibold text-[#241419] block leading-snug">
                          ไม่ใช่ทั้ง 6 ข้อ (ตรวจปัสสาวะประเมินภาวะตั้งครรภ์ UPT)
                        </span>
                        <span className="text-[12px] text-[#664e56] block mt-0.5">
                          หากไม่เข้าเกณฑ์ทั้ง 6 ข้อ ให้ระบุผลตรวจปัสสาวะ UPT ด้านล่าง
                        </span>
                      </div>
                    </label>
                  </div>

                  {/* UPT Evaluation Section when None of 6 is selected */}
                  {!anyPreg && (
                    <div className="p-4 rounded-xl bg-[#fcf8f9] border border-[#efdbe1] space-y-3 text-[13px]">
                      <strong className="text-[#9e2d50] block">
                        ผลตรวจปัสสาวะประเมินภาวะตั้งครรภ์ (Urine Pregnancy Test - UPT):
                      </strong>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <label
                          className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                            state.uptResult === 'negative'
                              ? 'border-[#9e2d50] bg-white'
                              : 'border-[#dcbfc4] bg-white/70'
                          }`}
                        >
                          <input
                            checked={state.uptResult === 'negative'}
                            className="w-4 h-4 accent-[#9e2d50]"
                            name="upt-res"
                            onChange={() => updateState('uptResult', 'negative')}
                            type="radio"
                          />
                          <span className="font-bold text-[#241419]">ผลเป็นลบ (Negative)</span>
                        </label>
                        <label
                          className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                            state.uptResult === 'positive'
                              ? 'border-[#8F1D1D] bg-[#FDF3F3]'
                              : 'border-[#dcbfc4] bg-white/70'
                          }`}
                        >
                          <input
                            checked={state.uptResult === 'positive'}
                            className="w-4 h-4 accent-[#8F1D1D]"
                            name="upt-res"
                            onChange={() => updateState('uptResult', 'positive')}
                            type="radio"
                          />
                          <span className="font-bold text-[#8F1D1D]">ผลเป็นบวก (Positive)</span>
                        </label>
                      </div>

                      {state.uptResult === 'positive' && (
                        <div className="p-3 rounded-xl bg-[#FDF3F3] border border-[#f0c7c7] text-[#8F1D1D] text-[12.5px] font-bold">
                          ผลตรวจเป็นบวก (ตั้งครรภ์) ➔ แนะนำการฝากครรภ์ (ANC) และงดจ่ายยาคุมกำเนิดทุกชนิด
                        </div>
                      )}

                      {state.uptResult === 'negative' && (
                        <div className="space-y-2.5 pt-1">
                          <div className="p-2.5 rounded-xl bg-[#FCF7F0] border border-[#edd7b8] text-[12.5px] text-[#7D490D] font-bold">
                            แจ้งเตือน: ไม่สามารถยืนยันการไม่ตั้งครรภ์ 100% — ประเมินเพศสัมพันธ์ช่วง 5 วันที่ผ่านมา:
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-[#dcbfc4] bg-white cursor-pointer">
                              <input
                                checked={state.unprotectedSex5Days === 'no'}
                                className="w-4 h-4 accent-[#9e2d50]"
                                name="sex5d"
                                onChange={() => {
                                  updateState('unprotectedSex5Days', 'no');
                                  setShowBackupPopup(true);
                                }}
                                type="radio"
                              />
                              <span className="text-[12.5px]">ไม่มีเพศสัมพันธ์ใน 5 วัน</span>
                            </label>
                            <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-[#dcbfc4] bg-white cursor-pointer">
                              <input
                                checked={state.unprotectedSex5Days === 'yes'}
                                className="w-4 h-4 accent-[#9e2d50]"
                                name="sex5d"
                                onChange={() => updateState('unprotectedSex5Days', 'yes')}
                                type="radio"
                              />
                              <span className="text-[12.5px]">มีเพศสัมพันธ์ไม่ป้องกันใน 5 วัน</span>
                            </label>
                          </div>
                          {state.unprotectedSex5Days === 'yes' ? (
                            <div className="p-3 rounded-xl bg-[#FDF3F3] border border-[#f0c7c7] text-[#8F1D1D] text-[12.5px] space-y-1">
                              <div className="font-bold">
                                ผลประเมิน: พิจารณาให้ ยาคุมกำเนิดฉุกเฉิน (Emergency Contraception)
                              </div>
                              <div>
                                ร่วมกับใช้วิธีสำรอง (งดมีเพศสัมพันธ์หรือใช้ถุงยางอนามัย) อย่างน้อย 7 วันแรก และนัดตรวจ UPT ซ้ำใน 4 (2–4) สัปดาห์
                              </div>
                            </div>
                          ) : (
                            <div className="p-3 rounded-xl bg-[#FCF7F0] border border-[#edd7b8] text-[#7D490D] text-[12.5px] space-y-2">
                              <div className="font-bold">
                                ผลประเมิน: ใช้วิธีสำรอง (Back-up protection) อย่างน้อย 7 วันแรก + นัดตรวจ UPT ซ้ำใน 4 (2–4) สัปดาห์
                              </div>
                              <button
                                className="px-3 py-1.5 rounded-lg bg-[#9e2d50] text-white text-[12px] font-bold cursor-pointer hover:bg-[#832240] transition-colors"
                                onClick={() => setShowBackupPopup(true)}
                                type="button"
                              >
                                แสดง Popup คำแนะนำวิธีสำรอง
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <div
                    className={`p-3.5 rounded-xl border flex items-start gap-2.5 text-[12.5px] leading-relaxed ${
                      anyPreg
                        ? 'bg-[#F2F8F5] border-[#cce3d7] text-[#16563C]'
                        : 'bg-[#FCF7F0] border-[#edd7b8] text-[#7D490D]'
                    }`}
                    id="preg-result-box"
                  >
                    <MaterialIcon
                      name={anyPreg ? 'check_circle' : 'info'}
                      className="w-[18px] h-[18px] mt-0.5 shrink-0"
                    />
                    <span id="preg-result-text">
                      <strong>{evaluation.pregnancyStatus.summaryTitle}:</strong>{' '}
                      {evaluation.pregnancyStatus.summaryDetail}
                    </span>
                  </div>
                </div>
              </section>
            )}

            {/* ================= STEP 3: สัญญาณเตือน (Red Flags) ================= */}
            {currentStep === 3 && (
              <section className="step-panel flex flex-col gap-4" id="step-panel-3">
                <div className="bg-white rounded-2xl border border-[#ebd9df] p-4 sm:p-5 flex flex-col gap-4">
                  <div className="flex items-center gap-3 pb-3.5 border-b border-[#f2e4e9]">
                    <div className="w-9 h-9 rounded-xl bg-[#FDF3F3] text-[#8F1D1D] flex items-center justify-center font-bold text-[15px] border border-[#f0c7c7] shrink-0">
                      3
                    </div>
                    <div>
                      <h2 className="text-[17px] font-bold text-[#241419] leading-snug">
                        คัดกรองภาวะเสี่ยงสูง (Red Flags 6 ข้อ)
                      </h2>
                      <p className="text-[12.5px] text-[#664e56] mt-0.5">
                        หากพบข้อใดข้อหนึ่ง จะเป็นข้อห้ามใช้เด็ดขาด (Cat 4)
                      </p>
                    </div>
                  </div>

                  {/* Single Divided List for Red Flags */}
                  <div className="rounded-xl border border-[#ebd9df] bg-white divide-y divide-[#f2e4e9] overflow-hidden">
                    {/* 1. ไมเกรนมีออร่า */}
                    <div className="px-3.5 py-3 space-y-2.5">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          checked={!state.redFlagNone && state.redFlagMigraineAura}
                          className="w-4 h-4 mt-0.5 accent-[#8F1D1D] shrink-0"
                          id="rf-1"
                          onChange={(e) =>
                            mutateState((prev) => ({
                              ...prev,
                              redFlagNone: false,
                              redFlagMigraineAura: e.target.checked,
                            }))
                          }
                          type="checkbox"
                        />
                        <span className="text-[13.5px] font-semibold text-[#8F1D1D] leading-snug">
                          1. ไมเกรนชนิดที่มีแสงวาบ (Migraine with Aura)
                        </span>
                      </label>
                      {!state.redFlagNone && state.redFlagMigraineAura && (
                        <div className="pl-7">
                          <ClinicalDisclosure
                            tone="danger"
                            detailLabel="ดูรายละเอียดความเสี่ยงและข้อปฏิบัติ"
                            hideLabel="ซ่อนรายละเอียด"
                            summary={
                              <div className="space-y-0.5">
                                <div className="font-bold">
                                  ข้อห้าม (Category 4): ห้ามใช้ยาคุมชนิดรวมทุกรูปแบบ (COC)
                                </div>
                                <div className="text-[#16563C] font-semibold">
                                  ทางเลือกปลอดภัย (Cat 1): ห่วงอนามัยชนิดห่วงทองแดง (Copper IUD)
                                </div>
                              </div>
                            }
                          >
                            <div>
                              • <strong>ความเสี่ยงสำคัญ:</strong> เสี่ยงต่อการเกิด Ischemic Stroke (หลอดเลือดสมองอุดตัน) สูงขึ้นมากหากใช้ยาคุมที่มีเอสโตรเจน
                            </div>
                            <div>
                              • <strong>ข้อห้าม (Category 4):</strong> ห้ามใช้ยาคุมชนิดรวมทุกรูปแบบ (COC)
                            </div>
                            <div className="text-[#16563C]">
                              • <strong>ทางเลือกที่ใช้ได้ปลอดภัย (Category 1):</strong> ห่วงอนามัยชนิดห่วงทองแดง (Copper IUD)
                            </div>
                            <div className="text-[#7D490D] font-semibold">
                              • ถ้าต้องการใช้วิธี POP, DMPA, Implant ควรอยู่ในดุลยพินิจของแพทย์
                            </div>
                          </ClinicalDisclosure>
                        </div>
                      )}
                    </div>

                    {/* 2. มะเร็งเต้านมปัจจุบัน */}
                    <div className="px-3.5 py-3 space-y-2.5">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          checked={!state.redFlagNone && state.redFlagBreastCancer}
                          className="w-4 h-4 mt-0.5 accent-[#8F1D1D] shrink-0"
                          id="rf-2"
                          onChange={(e) =>
                            mutateState((prev) => ({
                              ...prev,
                              redFlagNone: false,
                              redFlagBreastCancer: e.target.checked,
                            }))
                          }
                          type="checkbox"
                        />
                        <span className="text-[13.5px] font-semibold text-[#8F1D1D] leading-snug">
                          2. มะเร็งเต้านมในปัจจุบัน (Current Breast Cancer)
                        </span>
                      </label>
                      {!state.redFlagNone && state.redFlagBreastCancer && (
                        <div className="pl-7">
                          <ClinicalDisclosure
                            tone="danger"
                            detailLabel="ดูรายละเอียดความเสี่ยงและข้อปฏิบัติ"
                            hideLabel="ซ่อนรายละเอียด"
                            summary={
                              <div className="space-y-0.5">
                                <div className="font-bold">
                                  ข้อห้าม (Category 4): ห้ามใช้ฮอร์โมนคุมกำเนิดทุกชนิด (COC, POP, DMPA, Implant)
                                </div>
                                <div className="text-[#16563C] font-semibold">
                                  ทางเลือกปลอดภัย (Cat 1): ห่วงทองแดง (Copper IUD) หรือวิธีไม่ใช้ฮอร์โมน
                                </div>
                              </div>
                            }
                          >
                            <div>
                              • <strong>ความเสี่ยงสำคัญ:</strong> ฮอร์โมนในยาคุมจะกระตุ้นการเจริญเติบโตของเซลล์มะเร็งเต้านม
                            </div>
                            <div>
                              • <strong>ข้อห้าม (Category 4):</strong> ห้ามใช้ฮอร์โมนคุมกำเนิดทุกชนิด (COC, POP, DMPA, Implant)
                            </div>
                            <div className="text-[#16563C]">
                              • <strong>ทางเลือกที่ใช้ได้ปลอดภัย (Category 1):</strong> ห่วงอนามัยชนิดห่วงทองแดง (Copper IUD) หรือวิธีคุมกำเนิดแบบไม่ใช้ฮอร์โมน (เช่น ถุงยางอนามัย, ทำหมัน)
                            </div>
                          </ClinicalDisclosure>
                        </div>
                      )}
                    </div>

                    {/* 3. ลิ่มเลือดอุดตัน / หลอดเลือดสมอง / หัวใจ */}
                    <div className="px-3.5 py-3 space-y-2.5">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          checked={!state.redFlagNone && state.redFlagVteStrokeIhd}
                          className="w-4 h-4 mt-0.5 accent-[#8F1D1D] shrink-0"
                          id="rf-3"
                          onChange={(e) =>
                            mutateState((prev) => ({
                              ...prev,
                              redFlagNone: false,
                              redFlagVteStrokeIhd: e.target.checked,
                            }))
                          }
                          type="checkbox"
                        />
                        <span className="text-[13.5px] font-semibold text-[#8F1D1D] leading-snug">
                          3. ลิ่มเลือดอุดตัน / หลอดเลือดสมอง / หัวใจ (DVT / PE / Stroke / IHD)
                        </span>
                      </label>
                      {!state.redFlagNone && state.redFlagVteStrokeIhd && (
                        <div className="pl-7">
                          <ClinicalDisclosure
                            tone="danger"
                            detailLabel="ดูรายละเอียดความเสี่ยงและข้อปฏิบัติ"
                            hideLabel="ซ่อนรายละเอียด"
                            summary={
                              <div className="space-y-0.5">
                                <div className="font-bold">
                                  ข้อห้าม (Category 4): ห้ามใช้ยาคุมชนิดฮอร์โมนรวมทุกชนิด (COC)
                                </div>
                                <div className="text-[#16563C] font-semibold">
                                  ทางเลือกปลอดภัย: Copper IUD (ประเมินยาละลายลิ่มเลือดร่วมด้วย)
                                </div>
                              </div>
                            }
                          >
                            <div>
                              • <strong>ความเสี่ยงสำคัญ:</strong> เสี่ยงต่อการเกิดลิ่มเลือดอุดตันหลอดเลือดซ้ำจนเป็นอันตรายถึงแก่ชีวิต
                            </div>
                            <div>
                              • <strong>ข้อห้าม (Category 4):</strong> ห้ามใช้ยาคุมชนิดฮอร์โมนรวมทุกชนิด (COC)
                            </div>
                            <div className="text-[#16563C]">
                              • <strong>ทางเลือกที่ใช้ได้ปลอดภัย:</strong> Copper IUD (ต้องประเมินเรื่องยาละลายลิ่มเลือดร่วมด้วย)
                            </div>
                            <div className="text-[#7D490D] font-semibold">
                              • ถ้าต้องการใช้วิธี POP, DMPA, Implant ควรอยู่ในดุลยพินิจของแพทย์
                            </div>
                          </ClinicalDisclosure>
                        </div>
                      )}
                    </div>

                    {/* 4. ความดันโลหิตสูงรุนแรง >= 160/100 */}
                    <div className="px-3.5 py-3 space-y-2.5">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          checked={
                            (!state.redFlagNone && state.redFlagSevereHypertension) ||
                            evaluation.bpSevereWarning
                          }
                          className="w-4 h-4 mt-0.5 accent-[#8F1D1D] shrink-0"
                          id="rf-4"
                          onChange={(e) =>
                            mutateState((prev) => ({
                              ...prev,
                              redFlagNone: false,
                              redFlagSevereHypertension: e.target.checked,
                            }))
                          }
                          type="checkbox"
                        />
                        <span className="text-[13.5px] font-semibold text-[#8F1D1D] leading-snug">
                          4. ความดันโลหิตสูงรุนแรง (Severe Hypertension: SBP ≥ 160 หรือ DBP ≥ 100 mmHg)
                        </span>
                      </label>
                      {((!state.redFlagNone && state.redFlagSevereHypertension) ||
                        evaluation.bpSevereWarning) && (
                        <div className="pl-7">
                          <ClinicalDisclosure
                            tone="danger"
                            detailLabel="ดูรายละเอียดความเสี่ยงและข้อปฏิบัติ"
                            hideLabel="ซ่อนรายละเอียด"
                            summary={
                              <div className="space-y-0.5">
                                <div className="font-bold">
                                  ข้อห้าม (Category 4): ห้ามใช้ยาคุมชนิดฮอร์โมนรวมทุกชนิด (COC)
                                </div>
                                <div className="text-[#16563C] font-semibold">
                                  ทางเลือกปลอดภัย (Cat 1/2): Implant, POP, Copper IUD
                                </div>
                              </div>
                            }
                          >
                            <div>
                              • <strong>ความเสี่ยงสำคัญ:</strong> เสี่ยงต่อ Stroke, Myocardial Infarction (กล้ามเนื้อหัวใจตาย) และหลอดเลือดแตก/อุดตัน
                            </div>
                            <div>
                              • <strong>ข้อห้าม (Category 4):</strong> ห้ามใช้ยาคุมชนิดฮอร์โมนรวมทุกชนิด (COC)
                            </div>
                            <div>
                              • <strong>ข้อควรปฏิบัติทันที:</strong> ให้นั่งพัก 10–15 นาที แล้ววัดความดันซ้ำ หากยังสูงอยู่ ห้ามจ่ายยาคุมชนิดรวม (COC)
                            </div>
                            <div className="text-[#16563C]">
                              • <strong>ทางเลือกที่ใช้ได้ปลอดภัย (Category 1/2):</strong> ยาฝังคุมกำเนิด (Implant), ยาคุมฮอร์โมนเดี่ยว (POP), ห่วงอนามัยชนิดห่วงทองแดง (Copper IUD)
                            </div>
                            <div className="text-[#7D490D] font-semibold">
                              • ถ้าเลือกวิธี DMPA ควรอยู่ในดุลยพินิจของแพทย์ • การส่งต่อ: ส่งต่อพบแพทย์เพื่อพิจารณา ปรับ/รับยาลดความดันโลหิต
                            </div>
                          </ClinicalDisclosure>
                        </div>
                      )}
                    </div>

                    {/* 5. เลือดออกผิดปกติทางช่องคลอดไม่ทราบสาเหตุ */}
                    <div className="px-3.5 py-3 space-y-2.5">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          checked={!state.redFlagNone && state.redFlagUnexplainedBleedingOrPid}
                          className="w-4 h-4 mt-0.5 accent-[#8F1D1D] shrink-0"
                          id="rf-5"
                          onChange={(e) =>
                            mutateState((prev) => ({
                              ...prev,
                              redFlagNone: false,
                              redFlagUnexplainedBleedingOrPid: e.target.checked,
                            }))
                          }
                          type="checkbox"
                        />
                        <span className="text-[13.5px] font-semibold text-[#8F1D1D] leading-snug">
                          5. เลือดออกผิดปกติทางช่องคลอดโดยไม่ทราบสาเหตุ (Unexplained Vaginal Bleeding)
                        </span>
                      </label>
                      {!state.redFlagNone && state.redFlagUnexplainedBleedingOrPid && (
                        <div className="pl-7">
                          <ClinicalDisclosure
                            tone="danger"
                            detailLabel="ดูรายละเอียดความเสี่ยงและข้อปฏิบัติ"
                            hideLabel="ซ่อนรายละเอียด"
                            summary={
                              <div className="space-y-0.5">
                                <div className="font-bold">
                                  ข้อห้าม (Category 4/3): ห้ามใส่ IUD และหลีกเลี่ยง DMPA / Implant จนกว่าจะหาสาเหตุพบ
                                </div>
                                <div className="text-[#16563C] font-semibold">
                                  วิธีชั่วคราว: ถุงยางอนามัย และส่งต่อสูตินรีแพทย์
                                </div>
                              </div>
                            }
                          >
                            <div>
                              • <strong>ความเสี่ยงสำคัญ:</strong> อาจเป็นอาการแสดงของ มะเร็งปากมดลูก, มะเร็งโพรงมดลูก, การตั้งครรภ์นอกมดลูก (Ectopic Pregnancy) หรือการติดเชื้อรุนแรง
                            </div>
                            <div>
                              • <strong>ข้อห้าม (Category 4/3):</strong> ห้ามใส่ห่วงอนามัย (IUD) ทุกชนิดเด็ดขาด และหลีกเลี่ยงการเริ่มฮอร์โมนชนิดยาว (DMPA / Implant) จนกว่าจะหาสาเหตุพบ
                            </div>
                            <div>
                              • <strong>ข้อควรปฏิบัติ &amp; การส่งต่อ:</strong> ตรวจตั้งครรภ์ (UPT) เบื้องต้น และต้องส่งต่อพบสูตินรีแพทย์เพื่อตรวจทางสูตินรีเวช (Pelvic Exam / Ultrasound) หาสาเหตุของการเลือดออกก่อนเสมอ
                            </div>
                            <div className="text-[#16563C]">
                              • <strong>วิธีคุมกำเนิดชั่วคราว:</strong> แนะนำใช้ถุงยางอนามัยในระหว่างรอผลการตรวจหาสาเหตุ
                            </div>
                          </ClinicalDisclosure>
                        </div>
                      )}
                    </div>

                    {/* 6. หลังคลอดบุตร (Postpartum Period) */}
                    <div className="px-3.5 py-3 space-y-2.5">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          checked={!state.redFlagNone && state.redFlagPostpartum}
                          className="w-4 h-4 mt-0.5 accent-[#8F1D1D] shrink-0"
                          id="rf-6"
                          onChange={(e) =>
                            mutateState((prev) => ({
                              ...prev,
                              redFlagNone: false,
                              redFlagPostpartum: e.target.checked,
                              postpartumPeriod: e.target.checked ? 'lt_21_days' : 'none',
                            }))
                          }
                          type="checkbox"
                        />
                        <span className="text-[13.5px] font-semibold text-[#8F1D1D] leading-snug">
                          6. หลังคลอดบุตร (Postpartum Period): &lt; 21 วัน / 21–42 วัน / ≥ 6 สัปดาห์
                        </span>
                      </label>

                      {!state.redFlagNone && state.redFlagPostpartum && (
                        <div className="pl-7 space-y-2.5">
                          <div className="grid grid-cols-3 gap-2">
                            {[
                              { val: 'lt_21_days' as const, label: '< 21 วัน' },
                              { val: '21_to_42_days' as const, label: '21–42 วัน' },
                              { val: 'gte_6_weeks_bf' as const, label: '≥ 6 สัปดาห์' },
                            ].map((p) => (
                              <button
                                key={p.val}
                                type="button"
                                onClick={() => updateState('postpartumPeriod', p.val)}
                                className={`py-2 px-2 rounded-lg text-[12px] font-bold border cursor-pointer transition-colors ${
                                  state.postpartumPeriod === p.val
                                    ? 'bg-[#9e2d50] text-white border-[#9e2d50]'
                                    : 'bg-white text-[#241419] border-[#dcbfc4] hover:bg-[#fcf8f9]'
                                }`}
                              >
                                {p.label}
                              </button>
                            ))}
                          </div>

                          <ClinicalDisclosure
                            tone={state.postpartumPeriod === 'gte_6_weeks_bf' ? 'warning' : 'danger'}
                            detailLabel="ดูรายละเอียดความเสี่ยงและข้อปฏิบัติ"
                            hideLabel="ซ่อนรายละเอียด"
                            summary={
                              <div className="space-y-0.5">
                                <div className="font-bold">
                                  {state.postpartumPeriod === 'lt_21_days' &&
                                    'ช่วง < 21 วันหลังคลอด: Category 4 ห้ามใช้ยาคุมชนิดฮอร์โมนรวมทุกชนิด (COC)'}
                                  {state.postpartumPeriod === '21_to_42_days' &&
                                    'ช่วง 21–42 วันหลังคลอด: Category 3/4 หลีกเลี่ยงยาคุมชนิดฮอร์โมนรวม (COC)'}
                                  {state.postpartumPeriod === 'gte_6_weeks_bf' &&
                                    'ช่วงหลัง 42 วันหลังคลอด (ให้นมบุตร): Category 3 หลีกเลี่ยงยาคุมชนิดฮอร์โมนรวม (COC)'}
                                </div>
                                <div className="text-[#16563C] font-semibold">
                                  วิธีที่แนะนำ: Implant, DMPA, POP
                                  {state.postpartumPeriod === 'gte_6_weeks_bf' ? ' หรือ Cu-IUD' : ''}
                                </div>
                              </div>
                            }
                          >
                            <div>
                              • <strong>ความเสี่ยงสำคัญ:</strong> ช่วง &lt; 21 วันหลังคลอดมีความเสี่ยงลิ่มเลือดอุดตัน (VTE) สูงตามธรรมชาติ และฮอร์โมนเอสโตรเจนกดการสร้างน้ำนม (Suppression of Lactation)
                            </div>
                            <div>
                              • <strong>ข้อห้าม:</strong>{' '}
                              {state.postpartumPeriod === 'lt_21_days' &&
                                'ช่วง < 21 วันหลังคลอด: Category 4 ห้ามใช้ยาคุมชนิดฮอร์โมนรวมทุกชนิด (COC) (ไม่ว่าจะให้นมบุตรหรือไม่ก็ตาม)'}
                              {state.postpartumPeriod === '21_to_42_days' &&
                                'ช่วง 21–42 วันหลังคลอด (ให้/ไม่ให้นมบุตร): Category 3/4 ยังคงหลีกเลี่ยงยาคุมชนิดฮอร์โมนรวม (COC)'}
                              {state.postpartumPeriod === 'gte_6_weeks_bf' &&
                                'ช่วงหลัง 42 วันหลังคลอด (6 สัปดาห์) (ให้นมบุตร): Category 3 ยังคงหลีกเลี่ยงยาคุมชนิดฮอร์โมนรวม (COC)'}
                            </div>
                            <div className="text-[#16563C]">
                              • <strong>วิธีที่แนะนำ:</strong> ยาฝังคุมกำเนิด (Implant), ยาฉีด (DMPA), หรือยาคุมฮอร์โมนเดี่ยว (POP)
                              {state.postpartumPeriod === 'gte_6_weeks_bf' ? ' หรือห่วงอนามัย (Cu-IUD)' : ''}
                            </div>
                          </ClinicalDisclosure>
                        </div>
                      )}
                    </div>

                    {/* 7. ไม่มีภาวะเสี่ยงสูง */}
                    <label
                      className={`flex items-center gap-3 px-3.5 py-3 cursor-pointer min-h-[48px] transition-colors ${
                        state.redFlagNone ? 'bg-[#F2F8F5]' : 'hover:bg-[#fcf8f9]'
                      }`}
                    >
                      <input
                        checked={state.redFlagNone}
                        className="w-4 h-4 accent-[#16563C] shrink-0"
                        onChange={(e) =>
                          mutateState((prev) => ({
                            ...prev,
                            redFlagNone: e.target.checked,
                            redFlagMigraineAura: false,
                            redFlagBreastCancer: false,
                            redFlagVteStrokeIhd: false,
                            redFlagSevereHypertension: false,
                            redFlagUnexplainedBleedingOrPid: false,
                            redFlagPostpartum: false,
                            postpartumPeriod: 'none',
                            redFlagHeavySmokingOver35: false,
                            redFlagEnzymeInducingDrugs: false,
                            ...(e.target.checked && prev.redFlagMigraineAura
                              ? { hasMigraine: false }
                              : {}),
                          }))
                        }
                        type="checkbox"
                      />
                      <span className="text-[13.5px] font-bold text-[#16563C]">
                        7. ไม่มีภาวะเสี่ยงสูงข้างต้น
                      </span>
                    </label>
                  </div>

                  {/* Red Flag Summary Box */}
                  <div
                    className={
                      rfChecked
                        ? 'p-3.5 rounded-xl bg-[#FDF3F3] border border-[#f0c7c7] flex flex-col gap-2.5 text-[#8F1D1D] text-[13px]'
                        : 'p-3.5 rounded-xl bg-[#F2F8F5] border border-[#cce3d7] flex items-center justify-between text-[#16563C] text-[13px]'
                    }
                    id="rf-status-box"
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <div className="flex items-center gap-2">
                        <MaterialIcon name="shield" className="w-[18px] h-[18px] shrink-0" />
                        <span id="rf-status-text">
                          {rfChecked ? (
                            <>
                              <strong>เตือน:</strong> พบภาวะเสี่ยงสูงเร่งด่วน! ข้อห้ามใช้ (Cat 4)
                            </>
                          ) : (
                            <>
                              <strong>ผลการตรวจ:</strong> ไม่พบภาวะเสี่ยงสูง
                            </>
                          )}
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded bg-white border shrink-0 ${
                          rfChecked ? 'border-[#f0c7c7] text-[#8F1D1D]' : 'border-[#cce3d7] text-[#16563C]'
                        }`}
                      >
                        {rfChecked ? 'พบความเสี่ยง' : 'ปลอดภัย'}
                      </span>
                    </div>
                    {rfChecked && (
                      <button
                        className="w-full py-2.5 px-3 rounded-xl bg-[#8F1D1D] hover:bg-[#751616] text-white font-bold text-[13px] cursor-pointer transition-colors"
                        onClick={() => goToStep(5)}
                        type="button"
                      >
                        พบภาวะเสี่ยงสูง (Short cut) ➔ ข้ามไปดูผลประเมิน 5 วิธี (ขั้นตอนที่ 5)
                      </button>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* ================= STEP 4: โรคและยา ================= */}
            {currentStep === 4 && (
              <Step4Comorbidities
                state={state}
                age={age}
                sbp={sbp}
                dbp={dbp}
                bpIsStage2={bpIsStage2}
                step4SubError={step4SubError}
                setStep4SubError={setStep4SubError}
                updateState={updateState}
                mutateState={mutateState}
                selectMethodAndGoStep6={selectMethodAndGoStep6}
              />
            )}

            {/* ================= STEP 5: ผลประเมิน 5 วิธี ================= */}
            {currentStep === 5 && (
              <Step5Evaluation
                state={state}
                evaluation={evaluation}
                allMethodsCat1={allMethodsCat1}
                age={age}
                sbp={sbp}
                dbp={dbp}
                bmi={bmi}
                bmiSubText={bmiSubText}
                hasAgeCat2={hasAgeCat2}
                ageOnlySummaryText={ageOnlySummaryText}
                bpIsStage1={bpIsStage1}
                bpIsStage2={bpIsStage2}
                smkSummaryText={smkSummaryText}
                smkSubText={smkSubText}
                isHeavySmokerOver35={isHeavySmokerOver35}
                selectMethodAndGoStep6={selectMethodAndGoStep6}
              />
            )}

            {/* ================= STEP 6: คำแนะนำคลินิก ================= */}
            {currentStep === 6 && (
              <section className="step-panel flex flex-col gap-4" id="step-panel-6">
                <div className="bg-white rounded-2xl border border-[#ebd9df] p-4 sm:p-5 flex flex-col gap-4">
                  {/* Step 6 Header */}
                  <div className="flex items-center gap-3 pb-3.5 border-b border-[#f2e4e9] no-print">
                    <div className="w-9 h-9 rounded-xl bg-[#fff0f3] text-[#9e2d50] flex items-center justify-center font-bold text-[15px] border border-[#f5cbd6] shrink-0">
                      6
                    </div>
                    <div>
                      <h2 className="text-[17px] font-bold text-[#241419] leading-snug">
                        คำแนะนำคลินิก &amp; บันทึกเวชระเบียน
                      </h2>
                      <p className="text-[12.5px] text-[#664e56] mt-0.5">
                        Clinical Guidance &amp; Case Record
                      </p>
                    </div>
                  </div>

                  {/* Quick Top Method Switcher Bar */}
                  <div className="space-y-1.5 no-print">
                    <span className="text-[12px] font-semibold text-[#664e56] block">
                      สลับดูคำแนะนำคลินิกตามวิธีคุมกำเนิด:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {STEP6_METHOD_OPTIONS.map((opt) => {
                        const cat = evaluation.methods[opt.id].finalCategory;
                        const st = getCategoryStyle(cat);
                        const isSelected = state.selectedMethod === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateState('selectedMethod', opt.id)}
                            className={`px-2.5 py-1.5 rounded-xl border text-[12px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#9e2d50] text-white border-[#9e2d50]'
                                : 'bg-[#fcf8f9] text-[#241419] border-[#ebd9df] hover:bg-[#fff0f3]'
                            }`}
                          >
                            <span>{opt.shortLabel}</span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10.5px] font-bold tabular-nums ${
                                isSelected ? 'bg-white/20 text-white' : st.pillClass
                              }`}
                            >
                              Cat {cat}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Clinical Guidance Sheet (Single-layer, divided cleanly) */}
                  <div className="rounded-xl border border-[#ebd9df] overflow-hidden divide-y divide-[#f2e4e9]">
                    <div className={`p-4 space-y-1.5 ${selectedMethodCatStyle.boxClass}`}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 font-bold text-[14.5px]">
                          <MaterialIcon
                            name={selectedMethodCatStyle.iconName}
                            className="w-5 h-5 shrink-0"
                          />
                          <span>เมื่อคลิกเลือก: {selectedMethodInfo.shortName}</span>
                        </div>
                        <span className="text-[11.5px] font-bold px-2.5 py-0.5 rounded-md bg-white/90 border border-current shrink-0">
                          {selectedMethodCatStyle.shortText}
                        </span>
                      </div>
                      <div className="text-[13.5px] font-bold">
                        {selectedMethodCatStyle.titleText}
                      </div>
                      <div className="text-[12.5px] font-semibold">
                        แนวทางปฏิบัติ: {selectedMethodCatStyle.actionText}
                      </div>
                    </div>

                    {selectedMethodEval.finalCategory === 3 && (
                      <div className="px-4 py-3 bg-[#fff7f9] text-[#9e2d50] text-[12.5px] font-bold">
                        • แจ้งเตือนระบบ: ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                      </div>
                    )}

                    {selectedMethodEval.reasons.length > 0 && (
                      <div className="p-4 bg-white text-[#241419] text-[13px] leading-relaxed space-y-2">
                        <strong className="block text-[#9e2d50] text-[13px]">
                          ข้อห้ามใช้ / เหตุผล:
                        </strong>
                        <ul className="space-y-2 list-disc pl-5">
                          {selectedMethodEval.reasons.map((r, idx) => (
                            <li key={idx}>
                              <strong>
                                {r.conditionTitle} (Cat {r.category}):
                              </strong>{' '}
                              <span className="text-[#4d3840]">{r.reasonText}</span>
                              {r.actionNotice && (
                                <span className="block text-[#9e2d50] font-semibold mt-0.5 text-[12.5px]">
                                  ({r.actionNotice})
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {selectedMethodEval.finalCategory >= 3 && (
                      <div className="p-4 bg-[#F2F8F5] text-[#16563C] text-[12.5px] space-y-2">
                        <div>
                          <strong>วิธีทางเลือกที่แนะนำ (Cat 1, Cat 2):</strong>{' '}
                          {evaluation.recommendedSafeMethods.length > 0
                            ? evaluation.recommendedSafeMethods
                                .map(
                                  (id) =>
                                    `${CONTRACEPTIVE_METHODS[id].code} (Cat ${evaluation.methods[id].finalCategory})`
                                )
                                .join(', ')
                            : 'ถุงยางอนามัย หรือส่งต่อพบแพทย์'}
                        </div>
                        {evaluation.recommendedSafeMethods.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 no-print">
                            {evaluation.recommendedSafeMethods.map((altId) => (
                              <button
                                key={altId}
                                type="button"
                                onClick={() => updateState('selectedMethod', altId)}
                                className="px-2.5 py-1 rounded-lg bg-white border border-[#cce3d7] text-[#16563C] hover:bg-[#e5f3eb] text-[12px] font-bold cursor-pointer transition-colors"
                              >
                                ดูคำแนะนำ {CONTRACEPTIVE_METHODS[altId].code} (Cat{' '}
                                {evaluation.methods[altId].finalCategory})
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Global Alerts + Quick Start */}
                  {evaluation.globalClinicalAlerts.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-[#FCF7F0] border border-[#edd7b8] text-[#7D490D] text-[12.5px] leading-relaxed space-y-1.5">
                      <strong className="block text-[#9e2d50]">
                        ข้อควรระวังและการแจ้งเตือนเพิ่มเติม:
                      </strong>
                      <ul className="list-disc pl-5 space-y-1">
                        {evaluation.globalClinicalAlerts.map((alertText, idx) => (
                          <li key={idx}>{alertText}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="p-3.5 rounded-xl bg-[#fff8fa] border border-[#f0dce2] space-y-1">
                    <div className="flex items-center gap-1.5 text-[#9e2d50] font-bold text-[13.5px]">
                      <MaterialIcon name="bolt" className="w-[18px] h-[18px]" />
                      <span>แนวทาง Quick Start ({evaluation.pregnancyStatus.summaryTitle}):</span>
                    </div>
                    <p className="text-[12.5px] text-[#5c434b] leading-relaxed">
                      {evaluation.pregnancyStatus.summaryDetail}
                    </p>
                  </div>

                  {/* Printable Medical Record Card */}
                  <div className="rounded-xl border border-[#dcbfc4] p-4 bg-white space-y-3.5 text-[12.5px] print-container">
                    <div className="flex justify-between items-center pb-2.5 border-b border-[#f0dce2]">
                      <strong className="text-[14px] text-[#241419]">
                        แบบบันทึกการส่งมอบบริการ
                      </strong>
                      <span className="text-[11px] text-[#765660] font-medium">
                        สปสช.-รพ.สต.-FP01
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[#5c434b]">
                      <div>
                        <span className="text-[11.5px] block">อายุ</span>
                        <strong className="text-[#241419] text-[13.5px] tabular-nums" id="rec-age">
                          {age} ปี
                        </strong>
                      </div>
                      <div>
                        <span className="text-[11.5px] block">ความดัน</span>
                        <strong className="text-[#241419] text-[13.5px] tabular-nums" id="rec-bp">
                          {sbp}/{dbp} mmHg
                        </strong>
                      </div>
                      <div>
                        <span className="text-[11.5px] block">BMI</span>
                        <strong className="text-[#241419] text-[13px] tabular-nums">
                          {bmi.toFixed(1)} kg/m² ({bmiSubText})
                        </strong>
                      </div>
                      <div>
                        <span className="text-[11.5px] block">หลังคลอด</span>
                        <strong className="text-[#241419] text-[13px]">
                          {state.redFlagPostpartum
                            ? THAI_ENUM_LABELS.postpartumPeriod[state.postpartumPeriod]
                            : 'ปกติ'}
                        </strong>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#cce3d7] bg-[#F2F8F5]/60 overflow-hidden">
                      <div className="px-3.5 py-2.5 border-b border-[#cce3d7] bg-[#F2F8F5]">
                        <strong className="text-[#16563C] text-[12.5px]">
                          วิธีที่ผู้รับบริการตัดสินใจเลือก (คลิกสลับเพื่อดูคำแนะนำ):
                        </strong>
                      </div>
                      <div className="divide-y divide-[#e3efe8] bg-white">
                        {STEP6_METHOD_OPTIONS.map((opt) => {
                          const cat = evaluation.methods[opt.id].finalCategory;
                          const st = getCategoryStyle(cat);
                          const isSelected = state.selectedMethod === opt.id;
                          return (
                            <label
                              key={opt.id}
                              className={`flex items-center justify-between gap-2 px-3.5 py-2.5 cursor-pointer transition-colors ${
                                isSelected ? 'bg-[#F2F8F5]' : 'hover:bg-[#fcf8f9]'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <input
                                  checked={isSelected}
                                  className="accent-[#9e2d50]"
                                  name="final-method"
                                  onChange={() => updateState('selectedMethod', opt.id)}
                                  type="radio"
                                />
                                <span
                                  className={
                                    isSelected
                                      ? 'font-bold text-[#16563C] text-[13px]'
                                      : 'text-[13px] text-[#241419]'
                                  }
                                >
                                  {opt.fullLabel}
                                </span>
                              </div>
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-bold shrink-0 tabular-nums ${st.pillClass}`}
                              >
                                Cat {cat}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-1 no-print">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="h-11 px-3 rounded-xl bg-[#9e2d50] hover:bg-[#832240] text-white font-bold text-[13px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <MaterialIcon name="print" className="w-[18px] h-[18px]" />
                        <span>พิมพ์ใบสรุป/ส่งตัว</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleMockSaveHis}
                        className="h-11 px-3 rounded-xl bg-[#fff0f3] hover:bg-[#ffe1e8] text-[#9e2d50] border border-[#f5cbd6] font-bold text-[13px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <MaterialIcon name="save" className="w-[18px] h-[18px]" />
                        <span>บันทึกลงระบบ HIS</span>
                      </button>
                    </div>

                    {hisSavedPayload && (
                      <div className="p-3 rounded-xl bg-[#E7F3ED] border border-[#cce3d7] text-[#16563C] text-[12px] font-semibold no-print">
                        บันทึกข้อมูลส่งออกระบบ HIS (JHCIS / HOSxP) เรียบร้อยแล้ว
                      </div>
                    )}

                    <div className="pt-2 border-t border-[#f3e6ea] text-right">
                      <span className="block text-[12px] text-[#5c434b] font-medium">
                        ผู้ให้คำปรึกษา: พว. ชนิดา สุขสมบัติ
                      </span>
                      <span className="text-[11px] text-[#765660]">พยาบาลวิชาชีพชำนาญการ</span>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Footer */}
            <footer className="w-full text-center py-2 text-[11.5px] text-[#765660] no-print">
              <div>อ้างอิงเกณฑ์ทางการแพทย์: WHO Medical Eligibility Criteria (WHO MEC), 6th Ed.</div>
            </footer>
          </main>

          {/* SECONDARY COLUMN: STICKY CLINICAL SUMMARY SIDEBAR (Desktop lg+) */}
          <DesktopSummarySidebar
            state={state}
            evaluation={evaluation}
            metrics={summaryMetrics}
            onSelectMethod={selectMethodAndGoStep6}
          />
        </div>
      </div>

      {/* Sticky Bottom Action Bar (Aligned cleanly with main column on Desktop) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#eddce2] px-3.5 sm:px-4 py-2.5 shadow-[0_-4px_16px_rgba(36,20,25,0.05)] no-print">
        <div className="max-w-5xl mx-auto lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6">
          <div className="flex items-center gap-2.5">
            <button
              className="h-11 px-3.5 rounded-xl border border-[#e5ccd3] bg-white text-[#564145] hover:bg-[#fff0f3] flex items-center justify-center gap-1.5 shrink-0 active:scale-95 transition-all cursor-pointer"
              id="btn-prev"
              onClick={handlePrevStep}
              style={{ display: currentStep === 1 ? 'none' : 'flex' }}
              title="ย้อนกลับ"
              type="button"
            >
              <MaterialIcon name="arrow_back" className="w-[18px] h-[18px]" />
              <span className="hidden sm:inline text-[13px] font-semibold">ย้อนกลับ</span>
            </button>
            <button
              className="flex-1 h-11 px-4 rounded-xl bg-[#9e2d50] hover:bg-[#832240] active:scale-[0.99] text-white font-bold text-[13.5px] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              id="btn-next"
              onClick={handleNextStep}
              type="button"
            >
              <span className="truncate" id="btn-next-text">
                {STEP_TITLES[currentStep] || 'ถัดไป'}
              </span>
              <MaterialIcon name="arrow_forward" className="w-[18px] h-[18px] shrink-0" />
            </button>
          </div>
          <div className="hidden lg:flex items-center justify-end text-[12px] text-[#765660]">
            ขั้นตอนที่ {currentStep} จาก 6 · {STEP_NAV[currentStep - 1]?.title}
          </div>
        </div>
      </div>

      {/* Back-up Protection Popup */}
      {showBackupPopup && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4 backdrop-blur-xs no-print">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-2xl p-5 shadow-2xl flex flex-col gap-4 border border-[#ebd9df]">
            <div className="flex items-center gap-2 pb-2.5 border-b border-[#f2e4e9]">
              <MaterialIcon name="verified_user" className="w-5 h-5 text-[#9e2d50]" />
              <h3 className="text-[15.5px] font-bold text-[#241419]">
                คำแนะนำการใช้วิธีสำรอง (Back-up Protection)
              </h3>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FCF7F0] border border-[#edd7b8] text-[#7D490D] text-[13px] leading-relaxed space-y-2">
              <p>
                ให้ใช้วิธีงดมีเพศสัมพันธ์หรือใช้ถุงยางอนามัยควบคู่ไปด้วยอย่างน้อย 7 วันแรก หลังเริ่มคุมกำเนิด
              </p>
              <p>
                และนัดผู้รับบริการ 4 (2–4) สัปดาห์เพื่อตรวจ Urine Pregnancy Test (UPT) ซ้ำอีกครั้งเพื่อยืนยันการไม่ตั้งครรภ์อย่างแน่นอน
              </p>
            </div>
            <button
              className="w-full h-11 rounded-xl bg-[#9e2d50] hover:bg-[#832240] text-white font-bold text-[13.5px] active:scale-95 transition-all cursor-pointer"
              onClick={() => {
                setShowBackupPopup(false);
                goToStep(3);
              }}
              type="button"
            >
              รับทราบและดำเนินการต่อ
            </button>
          </div>
        </div>
      )}

      {/* WHO MEC Legend Modal */}
      {showStandardRef && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4 backdrop-blur-xs transition-opacity no-print"
          id="mec-modal"
        >
          <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-2xl p-5 shadow-2xl flex flex-col gap-4 max-h-[85vh] overflow-y-auto border border-[#ebd9df]">
            <div className="flex items-center justify-between pb-3 border-b border-[#f2e4e9]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#9e2d50] text-white flex items-center justify-center">
                  <MaterialIcon name="menu_book" className="w-[18px] h-[18px]" />
                </div>
                <h3 className="text-[16px] font-bold text-[#241419]">เกณฑ์ WHO MEC 6th Edition</h3>
              </div>
              <button
                className="w-8 h-8 rounded-lg hover:bg-[#fff0f3] flex items-center justify-center text-[#564145] cursor-pointer"
                onClick={() => setShowStandardRef(false)}
                aria-label="ปิดหน้าต่าง"
                type="button"
              >
                <MaterialIcon name="close" className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-2.5 text-[13px] leading-relaxed">
              <div className="p-3.5 rounded-xl bg-[#fff8fa] border border-[#f0dce2] text-[#241419] space-y-1">
                <strong className="block font-bold text-[#9e2d50]">
                  1. ใช้มาตรฐานอ้างอิง: WHO Medical Eligibility Criteria (MEC) (6th ed.)
                </strong>
                <span>
                  แกนหลักของระบบใช้เกณฑ์ WHO MEC for Contraceptive Use ซึ่งจัดกลุ่มความปลอดภัยไว้ 4 ระดับ:
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F2F8F5] border border-[#cce3d7] text-[#16563C]">
                <strong className="block font-bold">
                  Category 1: ใช้ได้ไม่มีข้อห้าม (Use method in any circumstances)
                </strong>
                <span>Green Light (Cat 1–2): เจ้าหน้าที่จ่ายยา/ให้บริการที่ รพ.สต. ได้เลยทันที</span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F1F7F9] border border-[#cde0e7] text-[#1A505D]">
                <strong className="block font-bold">
                  Category 2: ข้อดีมากกว่าความเสี่ยง ใช้ได้แต่ควรติดตามผล (Generally use)
                </strong>
                <span>Green Light (Cat 1–2): ให้บริการที่ รพ.สต. ได้เลย พร้อมให้คำแนะนำเพิ่มเติม</span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FCF7F0] border border-[#edd7b8] text-[#7D490D]">
                <strong className="block font-bold">
                  Category 3: ความเสี่ยงมากกว่าข้อดี ไม่แนะนำ เว้นแต่ไม่มีทางเลือกอื่นและแพทย์ประเมินแล้ว (Theoretical or proven risks usually outweigh advantages)
                </strong>
                <span>
                  Yellow Alert (Cat 3): ส่งต่อปรึกษาแพทย์ Telemedicine / ทบทวนพิเศษก่อนให้บริการ
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FDF3F3] border border-[#f0c7c7] text-[#8F1D1D]">
                <strong className="block font-bold">
                  Category 4: ห้ามใช้เด็ดขาด เป็นอันตรายต่อชีวิต/สุขภาพ (Unacceptable health risk)
                </strong>
                <span>
                  Red Stop (Cat 4): ห้ามให้บริการวิธีนี้เด็ดขาด ระบบจะกรองออกทันที / ส่งต่อ รพ.ชุมชน
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#fcf8f9] border border-[#ebd9df] text-[#241419] space-y-1">
                <strong className="block font-bold text-[#9e2d50]">คำนิยามวิธีการคุมกำเนิด:</strong>
                <div>
                  • <strong>COC/CHC:</strong> ยาเม็ดคุมกำเนิดชนิดรวม (Combined Oral Contraceptives)
                </div>
                <div>
                  • <strong>DMPA:</strong> ยาฉีดคุมกำเนิดชนิดฮอร์โมนเดี่ยว (Depot Medroxyprogesterone Acetate)
                </div>
                <div>
                  • <strong>Implant:</strong> ยาฝังคุมกำเนิด (Progestin-only Implant - Etonogestrel / Levonorgestrel)
                </div>
                <div>
                  • <strong>POP:</strong> ยาเม็ดคุมกำเนิดชนิดฮอร์โมนเดี่ยว (Progestin-Only Pill)
                </div>
                <div>
                  • <strong>Cu-IUD / LNG-IUD:</strong> ห่วงอนามัยชนิดห่วงทองแดง / ห่วงอนามัยเคลือบฮอร์โมน
                </div>
              </div>
            </div>

            <button
              className="w-full h-11 mt-1 rounded-xl bg-[#9e2d50] hover:bg-[#832240] text-white font-bold text-[13.5px] active:scale-95 transition-all cursor-pointer"
              onClick={() => setShowStandardRef(false)}
              type="button"
            >
              เข้าใจแล้ว
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
