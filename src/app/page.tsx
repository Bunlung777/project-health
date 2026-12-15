'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  CONTRACEPTIVE_METHODS,
  ContraceptiveMethodId,
  MecCategory,
  THAI_ENUM_LABELS,
} from '@/domain/mec';
import { CLINICAL_BOUNDS } from '@/lib/validation/assessment-validator';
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
  'ดำเนินการต่อ: คัดกรองการตั้งครรภ์',
  'ดำเนินการต่อ: ภาวะเสี่ยงสูง (Red Flags)',
  'ดำเนินการต่อ: โรคประจำตัวและยาที่ใช้',
  'ดูผลการประเมิน 5 วิธี',
  'ดูคำแนะนำคลินิกและเวชระเบียน',
  'เริ่มประเมินเคสใหม่',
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
    clinicalWarnings,
    showBackupPopup,
    setShowBackupPopup,
    hisSavedPayload,
    handleMockSaveHis,
    resetForm,
  } = useAssessmentWizard();

  const stepperContainerRef = useRef<HTMLDivElement | null>(null);
  const stepNavRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const [step4SubError, setStep4SubError] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    const container = stepperContainerRef.current;
    const activeNav = stepNavRefs.current[currentStep];
    if (container && activeNav) {
      const targetLeft =
        activeNav.offsetLeft - container.clientWidth / 2 + activeNav.offsetWidth / 2;
      container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
    window.scrollTo({ top: 0 });
  }, [currentStep]);

  const age = typeof state.age === 'number' ? state.age : 28;
  const sbp = typeof state.sbp === 'number' ? state.sbp : 118;
  const dbp = typeof state.dbp === 'number' ? state.dbp : 76;
  const cigs = typeof state.cigarettesPerDay === 'number' ? state.cigarettesPerDay : 0;
  const bmi = evaluation.bmiInfo.bmi ?? 22.0;

  // Field-level inline validation bounds
  const ageOutOfRange =
    typeof state.age === 'number' &&
    (state.age < CLINICAL_BOUNDS.age.min || state.age > CLINICAL_BOUNDS.age.max);
  const weightOutOfRange =
    typeof state.weightKg === 'number' &&
    (state.weightKg < CLINICAL_BOUNDS.weightKg.min ||
      state.weightKg > CLINICAL_BOUNDS.weightKg.max);
  const heightOutOfRange =
    typeof state.heightCm === 'number' &&
    (state.heightCm < CLINICAL_BOUNDS.heightCm.min ||
      state.heightCm > CLINICAL_BOUNDS.heightCm.max);
  const bpInverted =
    typeof state.sbp === 'number' && typeof state.dbp === 'number' && state.dbp >= state.sbp;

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

    // Step 3 Red Flags acts as a short cut directly to Step 5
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
      setShowResetConfirm(true);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      goToStep(currentStep - 1);
    }
  };

  const confirmResetAll = () => {
    setShowResetConfirm(false);
    resetForm();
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
      ? 'ปกติ (18.5–22.9)'
      : bmi <= 24.9
      ? 'น้ำหนักเกิน'
      : bmi < 30
      ? 'โรคอ้วนระดับ 1'
      : 'โรคอ้วน ≥ 30';

  const liveBmiLabelText =
    bmi < 18.5
      ? `BMI ${bmi.toFixed(1)} kg/m² — น้อยกว่าเกณฑ์`
      : bmi <= 22.9
      ? `BMI ${bmi.toFixed(1)} kg/m² — สมส่วน`
      : bmi <= 24.9
      ? `BMI ${bmi.toFixed(1)} kg/m² — น้ำหนักเกิน`
      : bmi < 30
      ? `BMI ${bmi.toFixed(1)} kg/m² — โรคอ้วนระดับ 1`
      : `BMI ${bmi.toFixed(1)} kg/m² — โรคอ้วน ≥ 30 (เฝ้าระวังความเสี่ยงหลอดเลือด)`;

  // BP labels
  const bpIsStage2 = sbp >= 160 || dbp >= 100;
  const bpIsStage1 = !bpIsStage2 && (sbp >= 140 || dbp >= 90);

  const bpSubText = bpIsStage2
    ? 'HT Stage 2 (สูงมาก)'
    : bpIsStage1
    ? 'HT Stage 1 (สูง)'
    : 'ปกติ';

  const liveBpLabelText = bpIsStage2
    ? `BP ${sbp}/${dbp} mmHg — สูงระดับ 2 (ห้ามใช้ COC Cat 4)`
    : bpIsStage1 && age >= 35
    ? `BP ${sbp}/${dbp} mmHg — สูงระดับ 1 ร่วมกับอายุ ≥ 35 ปี (COC Cat 3/4)`
    : bpIsStage1
    ? `BP ${sbp}/${dbp} mmHg — สูงระดับ 1 (COC Cat 3)`
    : `ความดันโลหิต ${sbp}/${dbp} mmHg — อยู่ในเกณฑ์ปกติ`;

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
    <div className="bg-[#F4F5F7] text-[#1B212A] antialiased min-h-screen flex flex-col pb-24">
      {/* Clinical Header: Scrolls cleanly on Mobile (< lg), Sticky on Desktop (lg+) */}
      <header className="relative lg:sticky lg:top-0 z-40 bg-white border-b border-[#E2E6EC] no-print">
        <div className="h-[3px] w-full bg-[#9E2D50]" />
        <div className="max-w-6xl mx-auto px-3.5 sm:px-4 py-2.5">
          {/* Mobile & Tablet (< lg): Balanced 2-Row Layout */}
          <div className="flex flex-col gap-2 lg:hidden">
            {/* Row 1: Partner Logos Left + Action Buttons Right (Zero dead space) */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src="/images/logo-loei-hospital.png"
                  alt="โรงพยาบาลเลย กระทรวงสาธารณสุข"
                  width={227}
                  height={62}
                  className="h-6 sm:h-7 w-auto object-contain shrink-0"
                />
                <span className="w-px h-5 bg-[#E2E6EC] shrink-0" aria-hidden="true" />
                <img
                  src="/images/logo-lru.png"
                  alt="มหาวิทยาลัยราชภัฏเลย"
                  width={418}
                  height={98}
                  className="h-6 sm:h-7 w-auto object-contain shrink-0"
                />
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  className="clinical-btn-secondary h-8 w-8 sm:w-auto px-0 sm:px-2.5 text-[12px]"
                  onClick={() => setShowResetConfirm(true)}
                  title="เริ่มประเมินเคสใหม่"
                  aria-label="เริ่มประเมินเคสใหม่"
                  type="button"
                >
                  <MaterialIcon name="restart_alt" className="w-4 h-4 text-[#4E5968]" />
                  <span className="hidden sm:inline">เคสใหม่</span>
                </button>
                <button
                  className="clinical-btn-pink-subtle h-8 px-2.5 text-[12px]"
                  onClick={() => setShowStandardRef(true)}
                  type="button"
                >
                  <MaterialIcon name="menu_book" className="w-3.5 h-3.5" />
                  <span>MEC</span>
                </button>
              </div>
            </div>

            {/* Row 2: Full-width System Title (Never truncated on 390px) */}
            <div className="pt-2 border-t border-[#F0F2F5] flex items-baseline justify-between gap-2">
              <div className="min-w-0">
                <h1 className="text-[14.5px] sm:text-[15.5px] font-bold text-[#1B212A] leading-snug">
                  ระบบสนับสนุนการตัดสินใจเลือกวิธีคุมกำเนิด
                </h1>
                <p className="text-[11.5px] text-[#4E5968] leading-snug mt-0.5">
                  หน่วยบริการปฐมภูมิ (รพ.สต.) · WHO MEC 6th Edition
                </p>
              </div>
            </div>
          </div>

          {/* Desktop (lg+): Clean Single-Row Enterprise Header */}
          <div className="hidden lg:flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex items-center gap-2.5 shrink-0">
                <img
                  src="/images/logo-loei-hospital.png"
                  alt="โรงพยาบาลเลย กระทรวงสาธารณสุข"
                  width={227}
                  height={62}
                  className="h-8 w-auto object-contain"
                />
                <span className="w-px h-6 bg-[#E2E6EC] shrink-0" aria-hidden="true" />
                <img
                  src="/images/logo-lru.png"
                  alt="มหาวิทยาลัยราชภัฏเลย"
                  width={418}
                  height={98}
                  className="h-8 w-auto object-contain"
                />
              </div>

              <span className="w-px h-8 bg-[#E2E6EC] shrink-0" aria-hidden="true" />

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-[15.5px] font-bold text-[#1B212A] truncate leading-tight">
                    ระบบสนับสนุนการตัดสินใจเลือกวิธีคุมกำเนิด
                  </h1>
                  <span className="hidden xl:inline-flex items-center px-2 py-0.5 rounded-[5px] text-[11px] font-semibold bg-[#FDF5F7] text-[#9E2D50] border border-[#E3B8C5] shrink-0">
                    รพ.สต.
                  </span>
                </div>
                <p className="text-[12px] text-[#4E5968] truncate leading-tight mt-0.5">
                  หน่วยบริการปฐมภูมิ · WHO MEC 6th Edition
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                className="clinical-btn-secondary h-9 px-3 text-[12.5px]"
                onClick={() => setShowResetConfirm(true)}
                title="เริ่มประเมินเคสใหม่"
                type="button"
              >
                <MaterialIcon name="restart_alt" className="w-4 h-4 text-[#4E5968]" />
                <span>เคสใหม่</span>
              </button>
              <button
                className="clinical-btn-pink-subtle h-9 px-3 text-[12.5px]"
                onClick={() => setShowStandardRef(true)}
                type="button"
              >
                <MaterialIcon name="menu_book" className="w-4 h-4" />
                <span>เกณฑ์ WHO MEC</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Structured Clinical Stepper Navigation (Stitch Mobile 6-Segment + Pill Chips / Desktop 6-Col Pills) */}
      <nav
        aria-label="ขั้นตอนการประเมิน"
        className="w-full bg-white border-b border-[#E2E6EC] sticky top-0 lg:top-[58px] z-30 shadow-[0_1px_2px_rgba(16,24,40,0.04)] no-print"
      >
        <div className="max-w-6xl mx-auto px-3.5 sm:px-4 py-2.5">
          {/* Mobile (< md): Step Indicator + 6-Segment Bar + Clean Scrollable Pill Chips */}
          <div className="md:hidden space-y-2">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-semibold text-[#1B212A]">
                ขั้นตอนที่ {currentStep} จาก 6 · {STEP_NAV[currentStep - 1]?.title}
              </span>
              <span className="text-[11.5px] font-bold text-[#9E2D50] tabular-nums">
                {currentStep}/6
              </span>
            </div>

            <div className="grid grid-cols-6 gap-1.5" aria-hidden="true">
              {STEP_NAV.map((item) => (
                <div
                  key={item.step}
                  className={`h-1.5 rounded-full transition-colors ${
                    item.step <= currentStep ? 'bg-[#9E2D50]' : 'bg-[#E2E6EC]'
                  }`}
                />
              ))}
            </div>

            <div
              ref={stepperContainerRef}
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth pt-0.5"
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
                    className={`step-nav-item inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] border text-[12px] shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#FDF5F7] border-[#9E2D50] text-[#9E2D50] font-semibold'
                        : isCompleted
                        ? 'bg-[#ECFDF3] border-[#A7E3C1] text-[#14532D] font-medium'
                        : 'bg-[#F4F5F7] border-[#E2E6EC] text-[#4E5968] font-medium'
                    }`}
                    id={`step-nav-${item.step}`}
                    onClick={() => goToStep(item.step)}
                    type="button"
                  >
                    <span
                      className={`w-4 h-4 rounded-full inline-flex items-center justify-center text-[10px] font-bold shrink-0 tabular-nums ${
                        isActive
                          ? 'bg-[#9E2D50] text-white'
                          : isCompleted
                          ? 'bg-[#14532D] text-white'
                          : 'bg-[#CBD2DC] text-[#1B212A]'
                      }`}
                      id={`step-icon-${item.step}`}
                    >
                      {isCompleted ? (
                        <MaterialIcon name="check" className="w-2.5 h-2.5" />
                      ) : (
                        item.step
                      )}
                    </span>
                    <span id={`step-title-${item.step}`}>{item.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tablet / Desktop (md+): Stitch 6-Column Solid Pill Stepper */}
          <ol className="hidden md:grid md:grid-cols-6 gap-2">
            {STEP_NAV.map((item) => {
              const isActive = item.step === currentStep;
              const isCompleted = item.step < currentStep;
              return (
                <li key={item.step}>
                  <button
                    type="button"
                    onClick={() => goToStep(item.step)}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-[8px] border text-[13px] transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#9E2D50] border-[#9E2D50] text-white font-semibold shadow-xs'
                        : isCompleted
                        ? 'bg-[#ECFDF3] border-[#A7E3C1] text-[#14532D] font-semibold hover:bg-[#DCFCE7]'
                        : 'bg-[#F8F9FB] border-[#E2E6EC] text-[#4E5968] font-medium hover:bg-[#FDF5F7] hover:border-[#E3B8C5] hover:text-[#9E2D50]'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 tabular-nums ${
                        isActive
                          ? 'bg-white text-[#9E2D50]'
                          : isCompleted
                          ? 'bg-[#14532D] text-white'
                          : 'bg-white text-[#4E5968] border border-[#CBD2DC]'
                      }`}
                    >
                      {isCompleted ? (
                        <MaterialIcon name="check" className="w-3 h-3" />
                      ) : (
                        item.step
                      )}
                    </span>
                    <span className="truncate">{item.title}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </nav>

      {/* Main Responsive Workspace: 1-Col Mobile/Tablet, 2-Col Desktop (lg+) */}
      <div className="w-full max-w-6xl mx-auto px-3.5 sm:px-4 pt-3.5 sm:pt-5 flex flex-col gap-3.5 sm:gap-4 flex-1">
        {/* Compact Collapsible Summary Bar on Mobile & Tablet (< lg) */}
        <MobileSummaryBar currentStep={currentStep} state={state} metrics={summaryMetrics} />

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6 lg:items-start">
          {/* PRIMARY WORKSPACE COLUMN */}
          <main className="w-full min-w-0 flex flex-col gap-4">
            {/* ================= STEP 1: ข้อมูลทั่วไปและสัญญาณชีพ ================= */}
            {currentStep === 1 && (
              <section className="step-panel flex flex-col gap-4" id="step-panel-1">
                {/* Page Header Card */}
                <div className="clinical-panel p-4 sm:p-6 space-y-5 sm:space-y-6">
                  <div className="pb-3.5 border-b border-[#E2E6EC] space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-[18px] sm:text-[22px] font-bold text-[#1B212A] leading-snug">
                        ข้อมูลทั่วไปและสัญญาณชีพ
                      </h2>
                      <span className="text-[11.5px] text-[#687385] shrink-0">
                        <span className="text-[#DC2626] font-semibold">*</span> จำเป็น
                      </span>
                    </div>
                    <p className="text-[13px] sm:text-[13.5px] text-[#4E5968] leading-relaxed">
                      บันทึกข้อมูลพื้นฐาน ประจำเดือน สัญญาณชีพ การสูบบุหรี่ และภาวะหลังคลอด เพื่อประเมินตามเกณฑ์ WHO MEC
                    </p>
                  </div>

                  {/* Global Clinical Bounds Warning Banner (if any physiological bound violated) */}
                  {clinicalWarnings.length > 0 && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-[8px] bg-[#FEF2F2] border border-[#FCA5A5] text-[#991B1B] text-[13px] space-y-1"
                    >
                      <div className="font-semibold flex items-center gap-1.5">
                        <MaterialIcon name="warning" className="w-4 h-4 shrink-0" />
                        <span>พบค่าที่อยู่นอกเกณฑ์มาตรฐาน กรุณาตรวจสอบข้อมูลอีกครั้ง:</span>
                      </div>
                      <ul className="list-disc pl-5 space-y-0.5 text-[12.5px]">
                        {clinicalWarnings.map((w, i) => (
                          <li key={i}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Section 1 & 2: General Info & Menstrual / Reproductive History */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                      {/* Section: General Patient Information */}
                      <div className="space-y-2">
                        <h3 className="text-[13.5px] font-bold text-[#9E2D50]">
                          ข้อมูลทั่วไปผู้รับบริการ
                        </h3>
                        <div>
                          <label
                            className="block text-[13.5px] font-semibold text-[#1B212A] mb-1.5"
                            htmlFor="input-age"
                          >
                            อายุผู้รับบริการ (ปีบริบูรณ์){' '}
                            <span className="text-[#DC2626]">*</span>
                          </label>
                          <div className="relative">
                            <input
                              className={`clinical-input pr-12 tabular-nums ${
                                ageOutOfRange ? 'clinical-input-error' : ''
                              }`}
                              id="input-age"
                              max={65}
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
                            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-[#687385] pointer-events-none">
                              ปี
                            </span>
                          </div>
                          {ageOutOfRange && (
                            <p className="text-[12px] text-[#991B1B] mt-1">
                              กรุณาตรวจสอบค่าอายุ (ช่วงมาตรฐาน {CLINICAL_BOUNDS.age.min}–
                              {CLINICAL_BOUNDS.age.max} ปี)
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Section: Menstrual and Reproductive Information */}
                      <div className="space-y-2">
                        <h3 className="text-[13.5px] font-bold text-[#9E2D50]">
                          ข้อมูลประจำเดือนและอนามัยเจริญพันธุ์
                        </h3>
                        <div>
                          <label
                            className="block text-[13.5px] font-semibold text-[#1B212A] mb-1.5"
                            htmlFor="input-lmp"
                          >
                            วันแรกของประจำเดือนรอบล่าสุด (LMP){' '}
                            <span className="text-[#DC2626]">*</span>
                          </label>
                          <input
                            className="clinical-input tabular-nums"
                            id="input-lmp"
                            onChange={(e) => updateState('lmpDate', e.target.value)}
                            type="date"
                            value={state.lmpDate}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Age-only WHO MEC 6th Ed. Summary */}
                    <ClinicalDisclosure
                      id="hint-age-mec"
                      tone={hasAgeCat2 || age >= 35 ? 'info' : 'safe'}
                      detailLabel="ดูรายละเอียดเกณฑ์ตามช่วงอายุ"
                      hideLabel="ซ่อนรายละเอียด"
                      summary={
                        <div className="font-semibold">
                          เกณฑ์อายุอย่างเดียว (WHO MEC 6th Ed.): {ageOnlySummaryText}
                        </div>
                      }
                    >
                      <div>
                        {age < 18 && 'อายุ < 18 ปี: DMPA(2), Cu-IUD(2) · '}
                        {age >= 18 && age < 20 && 'อายุ 18–19 ปี: Cu-IUD(2), DMPA(1) · '}
                        {age >= 40 && age <= 45 && 'อายุ 40–45 ปี: COC(2), DMPA(1) · '}
                        {age > 45 && 'อายุ > 45 ปี: COC(2), DMPA(2) · '}
                        {age >= 35
                          ? 'อายุ ≥ 35 ปี: ระบบจะล็อกเงื่อนไข "อายุ ≥ 35 ปี" อัตโนมัติทุกจุดในหน้าโรคประจำตัวเพื่อป้องกันความผิดพลาด'
                          : 'POP(1) และ Implant(1) ใช้ได้ทุกช่วงอายุ'}
                      </div>
                    </ClinicalDisclosure>
                  </div>

                  {/* Section 3: Vital Signs & Calculated BMI (Stitch 2-col Mobile / 3-col Desktop) */}
                  <div className="space-y-3.5 pt-5 border-t border-[#E2E6EC]">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[15px] sm:text-[16px] font-bold text-[#1B212A]">
                        สัญญาณชีพและค่าดัชนีมวลกาย
                      </h3>
                      <span className="text-[11.5px] font-medium text-[#687385] shrink-0">
                        เกณฑ์เอเชีย
                      </span>
                    </div>

                    {/* Anthropometrics Row: 2-col Weight & Height on Mobile + Read-only BMI Bar; 3-col on sm+ */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                      <div>
                        <label
                          className="block text-[13px] font-semibold text-[#1B212A] mb-1.5"
                          htmlFor="input-weight"
                        >
                          น้ำหนัก
                        </label>
                        <div className="relative">
                          <input
                            className={`clinical-input pr-10 tabular-nums ${
                              weightOutOfRange ? 'clinical-input-error' : ''
                            }`}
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
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-[#687385] pointer-events-none">
                            กก.
                          </span>
                        </div>
                        {weightOutOfRange && (
                          <p className="text-[11.5px] text-[#991B1B] mt-1">
                            {CLINICAL_BOUNDS.weightKg.min}–{CLINICAL_BOUNDS.weightKg.max} กก.
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          className="block text-[13px] font-semibold text-[#1B212A] mb-1.5"
                          htmlFor="input-height"
                        >
                          ส่วนสูง
                        </label>
                        <div className="relative">
                          <input
                            className={`clinical-input pr-10 tabular-nums ${
                              heightOutOfRange ? 'clinical-input-error' : ''
                            }`}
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
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-[#687385] pointer-events-none">
                            ซม.
                          </span>
                        </div>
                        {heightOutOfRange && (
                          <p className="text-[11.5px] text-[#991B1B] mt-1">
                            {CLINICAL_BOUNDS.heightCm.min}–{CLINICAL_BOUNDS.heightCm.max} ซม.
                          </p>
                        )}
                      </div>

                      {/* Calculated Read-only BMI Field (Full-width bar on mobile, 3rd col on sm+) */}
                      <div className="col-span-2 sm:col-span-1">
                        <label
                          className="block text-[13px] font-semibold text-[#1B212A] mb-1.5"
                          htmlFor="calc-bmi-readonly"
                        >
                          ดัชนีมวลกาย (BMI){' '}
                          <span className="text-[11px] font-normal text-[#687385]">
                            (อัตโนมัติ)
                          </span>
                        </label>
                        <div
                          id="calc-bmi-readonly"
                          aria-readonly="true"
                          className="h-[44px] px-3.5 rounded-[8px] border border-[#E2E6EC] bg-[#F4F5F7] flex items-center justify-between gap-2 tabular-nums"
                        >
                          <span className="text-[14.5px] font-bold text-[#1B212A]">
                            {evaluation.bmiInfo.bmi !== null
                              ? `${evaluation.bmiInfo.bmi.toFixed(1)} kg/m²`
                              : '—'}
                          </span>
                          <span
                            className={`text-[11.5px] font-semibold px-2 py-0.5 rounded-[5px] truncate ${
                              bmi >= 30
                                ? 'bg-[#FFF7ED] text-[#9A3412] border border-[#FDBA74]'
                                : 'bg-[#ECFDF3] text-[#14532D] border border-[#A7E3C1]'
                            }`}
                          >
                            {bmiSubText}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Blood Pressure Row: 2-Column Side-by-Side on Mobile & Desktop */}
                    <div className="grid grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <label
                          className="block text-[13px] font-semibold text-[#1B212A] mb-1.5"
                          htmlFor="input-sbp"
                        >
                          ความดันตัวบน (SBP)
                        </label>
                        <div className="relative">
                          <input
                            className={`clinical-input pr-14 tabular-nums ${
                              bpInverted ? 'clinical-input-error' : ''
                            }`}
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
                          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-[#687385] pointer-events-none">
                            mmHg
                          </span>
                        </div>
                      </div>

                      <div>
                        <label
                          className="block text-[13px] font-semibold text-[#1B212A] mb-1.5"
                          htmlFor="input-dbp"
                        >
                          ความดันตัวล่าง (DBP)
                        </label>
                        <div className="relative">
                          <input
                            className={`clinical-input pr-14 tabular-nums ${
                              bpInverted ? 'clinical-input-error' : ''
                            }`}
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
                          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-[#687385] pointer-events-none">
                            mmHg
                          </span>
                        </div>
                      </div>
                    </div>
                    {bpInverted && (
                      <p className="text-[12px] text-[#991B1B] -mt-1.5">
                        ค่าความดันตัวล่าง (DBP) ต้องน้อยกว่าตัวบน (SBP) กรุณาตรวจสอบอีกครั้ง
                      </p>
                    )}

                    {/* Live BMI & BP Clinical Status Callouts */}
                    <div className="space-y-2.5">
                      <ClinicalDisclosure
                        tone={hasBmiCombinedRisk ? 'warning' : bmi >= 25 ? 'warning' : 'safe'}
                        summary={
                          <div className="flex items-start gap-2.5">
                            <MaterialIcon
                              name={bmi >= 30 ? 'warning' : 'check_circle'}
                              className="w-4 h-4 mt-0.5 shrink-0"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <span
                                className="font-semibold block leading-snug tabular-nums"
                                id="live-bmi-label"
                              >
                                {liveBmiLabelText}
                              </span>
                              {hasBmiCombinedRisk ? (
                                <div className="space-y-1.5">
                                  <div className="font-semibold">
                                    ผลประเมิน: COC(3) POP(2) DMPA(2) Implant(2) Cu-IUD(1)
                                  </div>
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-semibold text-[#9E2D50]">
                                      CAT 3: ไม่แนะนำ/ไม่ควรใช้วิธี COC (ส่งต่อปรึกษาแพทย์ หรือ Teleconsult)
                                    </span>
                                    <button
                                      className="px-2.5 py-1 rounded-[6px] bg-[#9E2D50] text-white text-[12px] font-semibold cursor-pointer hover:bg-[#832240] transition-colors"
                                      onClick={() => selectMethodAndGoStep6('COC')}
                                      type="button"
                                    >
                                      ดูผลส่วนที่ 5 (CAT 3)
                                    </button>
                                  </div>
                                </div>
                              ) : bmi >= 30 ? (
                                <span className="text-[12.5px] font-semibold block">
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
                            <MaterialIcon
                              name={
                                bpIsStage2
                                  ? 'block'
                                  : bpIsStage1
                                  ? 'warning'
                                  : 'check_circle'
                              }
                              className="w-4 h-4 mt-0.5 shrink-0"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <span
                                className="font-semibold block leading-snug tabular-nums"
                                id="live-bp-label"
                              >
                                {liveBpLabelText}
                              </span>
                              {(bpIsStage2 || bpIsStage1) && (
                                <div className="space-y-1 text-[12.5px]">
                                  <div className="text-[#991B1B] font-semibold">
                                    ความดันโลหิตสูง แนะนำนั่งพักอย่างน้อย 15 นาที แล้ววัดความดันซ้ำ หากคงค่าเดิมให้สงสัยว่าเป็นความดันโลหิตสูง
                                  </div>
                                  {bpIsStage2 ? (
                                    <>
                                      <div className="font-semibold">
                                        ผลประเมิน: COC(4) POP(2) DMPA(3) Implant(2) Cu-IUD(1)
                                      </div>
                                      <div className="font-semibold text-[#9A3412]">
                                        แจ้งเตือน (เมื่อเลือก DMPA): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                                      </div>
                                    </>
                                  ) : age >= 35 ? (
                                    <>
                                      <div className="font-semibold">
                                        ผลประเมิน (ความดันสูง + อายุ ≥ 35 ปี): COC(3/4) POP(2) DMPA(3) Implant(2) Cu-IUD(1)
                                      </div>
                                      <div className="font-semibold text-[#9A3412]">
                                        แจ้งเตือน (เมื่อเลือก DMPA / CAT 3): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                                      </div>
                                    </>
                                  ) : (
                                    <>
                                      <div className="font-semibold">
                                        ผลประเมิน: COC(3) POP(1) DMPA(2) Implant(1) Cu-IUD(1)
                                      </div>
                                      <div className="font-semibold text-[#9E2D50]">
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

                  {/* Section 4: Risk Factors (Smoking — Stitch Segmented Choice + Clean Expandable Input) */}
                  <div className="space-y-2.5 pt-5 border-t border-[#E2E6EC]">
                    <h3 className="text-[15px] sm:text-[16px] font-bold text-[#1B212A]">
                      ปัจจัยเสี่ยงจากการสูบบุหรี่
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5">
                      <label
                        className={`flex items-center justify-center gap-2 h-[44px] px-3 rounded-[8px] border text-[13.5px] cursor-pointer transition-colors ${
                          state.smokingStatus === 'none'
                            ? 'border-[#9E2D50] bg-[#FDF5F7] text-[#9E2D50] font-semibold'
                            : 'border-[#CBD2DC] bg-white text-[#4E5968] font-medium hover:bg-[#F8F9FB]'
                        }`}
                      >
                        <input
                          checked={state.smokingStatus === 'none'}
                          className="sr-only"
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
                        <span>ไม่สูบบุหรี่</span>
                      </label>

                      <label
                        className={`flex items-center justify-center gap-2 h-[44px] px-3 rounded-[8px] border text-[13.5px] cursor-pointer transition-colors ${
                          state.smokingStatus === 'smoker'
                            ? 'border-[#9E2D50] bg-[#FDF5F7] text-[#9E2D50] font-semibold'
                            : 'border-[#CBD2DC] bg-white text-[#4E5968] font-medium hover:bg-[#F8F9FB]'
                        }`}
                      >
                        <input
                          checked={state.smokingStatus === 'smoker'}
                          className="sr-only"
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
                        <span>สูบบุหรี่ (ระบุ)</span>
                      </label>
                    </div>

                    {state.smokingStatus === 'smoker' && (
                      <div className="pt-0.5">
                        <label
                          className="block text-[12.5px] font-semibold text-[#1B212A] mb-1"
                          htmlFor="input-cigarettes"
                        >
                          จำนวนบุหรี่ที่สูบต่อวัน
                        </label>
                        <div className="relative">
                          <input
                            aria-label="จำนวนบุหรี่ (มวน/วัน)"
                            className="clinical-input pr-20 tabular-nums"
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
                            placeholder="ระบุจำนวน"
                            type="number"
                            value={state.cigarettesPerDay}
                          />
                          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[12.5px] text-[#687385] pointer-events-none">
                            มวน/วัน
                          </span>
                        </div>
                      </div>
                    )}

                    {state.smokingStatus === 'smoker' && (
                      <ClinicalDisclosure
                        id="hint-smoking"
                        tone={isHeavySmokerOver35 ? 'danger' : 'warning'}
                        summary={
                          <div className="space-y-1.5">
                            <div className="font-semibold">ผลประเมิน: {smkSubText}</div>
                            {isLightSmokerOver35 && (
                              <div className="font-semibold text-[#9E2D50]">
                                แจ้งเตือน (เมื่อเลือก COC): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                              </div>
                            )}
                            {isHeavySmokerOver35 && (
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-bold text-[#991B1B]">
                                  CAT 4: ห้ามใช้วิธี COC โดยเด็ดขาด
                                </span>
                                <button
                                  className="clinical-btn-danger h-8 px-2.5 text-[12px]"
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

                  {/* Section 5: Postpartum & Breastfeeding (Stitch Clean Spaced Radio Cards) */}
                  <div className="space-y-2.5 pt-5 border-t border-[#E2E6EC]">
                    <h3 className="text-[15px] sm:text-[16px] font-bold text-[#1B212A]">
                      ภาวะหลังคลอดและการให้นมบุตร
                    </h3>
                    <div className="space-y-2">
                      {[
                        {
                          checked: !state.redFlagPostpartum || state.postpartumPeriod === 'none',
                          value: 'none',
                          label: 'ไม่ได้เพิ่งคลอดบุตร / ปกติ',
                          onChange: () =>
                            mutateState((prev) => ({
                              ...prev,
                              redFlagPostpartum: false,
                              postpartumPeriod: 'none',
                            })),
                        },
                        {
                          checked:
                            state.redFlagPostpartum && state.postpartumPeriod === '21_to_42_days',
                          value: 'bf',
                          label: 'ไม่ให้/ให้นมบุตร (หลังคลอด < 6 สัปดาห์ / 21–42 วัน)',
                          onChange: () =>
                            mutateState((prev) => ({
                              ...prev,
                              redFlagNone: false,
                              redFlagPostpartum: true,
                              postpartumPeriod: '21_to_42_days',
                            })),
                        },
                        {
                          checked:
                            state.redFlagPostpartum && state.postpartumPeriod === 'lt_21_days',
                          value: 'bottle',
                          label: 'หลังคลอด < 21 วัน (< 3 สัปดาห์)(ไม่ให้/ให้นมบุตร)',
                          onChange: () =>
                            mutateState((prev) => ({
                              ...prev,
                              redFlagNone: false,
                              redFlagPostpartum: true,
                              postpartumPeriod: 'lt_21_days',
                            })),
                        },
                        {
                          checked:
                            state.redFlagPostpartum && state.postpartumPeriod === 'gte_6_weeks_bf',
                          value: 'bf6w',
                          label: 'ให้นมบุตร (หลังคลอด ≥ 6 สัปดาห์)',
                          onChange: () =>
                            mutateState((prev) => ({
                              ...prev,
                              redFlagNone: false,
                              redFlagPostpartum: true,
                              postpartumPeriod: 'gte_6_weeks_bf',
                            })),
                        },
                      ].map((opt) => (
                        <label
                          key={opt.value}
                          className={`flex items-center gap-3 px-3.5 py-3 rounded-[8px] border cursor-pointer min-h-[46px] transition-colors ${
                            opt.checked
                              ? 'border-[#9E2D50] bg-[#FDF5F7]'
                              : 'border-[#E2E6EC] bg-white hover:bg-[#F8F9FB]'
                          }`}
                        >
                          <input
                            checked={opt.checked}
                            className="w-4 h-4 shrink-0"
                            name="postpartum-status"
                            onChange={opt.onChange}
                            type="radio"
                            value={opt.value}
                          />
                          <span
                            className={`text-[13.5px] sm:text-[14px] leading-snug ${
                              opt.checked
                                ? 'font-semibold text-[#9E2D50]'
                                : 'font-medium text-[#1B212A]'
                            }`}
                          >
                            {opt.label}
                          </span>
                        </label>
                      ))}
                    </div>

                    {state.redFlagPostpartum && state.postpartumPeriod !== 'none' && (
                      <ClinicalDisclosure
                        tone={state.postpartumPeriod === 'gte_6_weeks_bf' ? 'warning' : 'danger'}
                        summary={
                          <div className="font-semibold">
                            {state.postpartumPeriod === 'lt_21_days' &&
                              'ผลประเมิน: COC(4) ห้ามใช้เด็ดขาด · แนะนำ Implant, DMPA, POP'}
                            {state.postpartumPeriod === '21_to_42_days' &&
                              'ผลประเมิน: COC(4) ตัดออกจากระบบทันที · แนะนำ POP, DMPA, Implant'}
                            {state.postpartumPeriod === 'gte_6_weeks_bf' &&
                              'ผลประเมิน: COC(3) หลีกเลี่ยง COC · แนะนำ POP, DMPA, Implant หรือ Cu-IUD'}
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
                </div>
              </section>
            )}

            {/* ================= STEP 2: การคัดกรองการไม่ตั้งครรภ์ ================= */}
            {currentStep === 2 && (
              <section className="step-panel flex flex-col gap-4" id="step-panel-2">
                <div className="clinical-panel p-5 sm:p-6 flex flex-col gap-4">
                  <div className="pb-4 border-b border-[#E2E6EC]">
                    <h2 className="text-[20px] sm:text-[22px] font-bold text-[#1B212A] leading-tight">
                      คัดกรองการไม่ตั้งครรภ์ 6 ข้อ
                    </h2>
                    <p className="text-[13.5px] text-[#4E5968] mt-1">
                      หากผู้รับบริการเข้าเกณฑ์อย่างน้อย 1 ข้อ สามารถมั่นใจว่าไม่ตั้งครรภ์และเริ่มคุมกำเนิดได้ทันที (Quick Start)
                    </p>
                  </div>

                  <div className="rounded-[8px] border border-[#E2E6EC] bg-white divide-y divide-[#E2E6EC] overflow-hidden">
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
                        sub: 'รับประทานยาตรงเวลา / ยาฉีดยังไม่หมดฤทธิ์',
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
                          className={`flex items-start gap-3 px-4 py-3.5 cursor-pointer transition-colors ${
                            checked ? 'bg-[#FDF5F7]' : 'hover:bg-[#F8F9FB]'
                          }`}
                        >
                          <input
                            checked={checked}
                            className="w-4 h-4 mt-1 shrink-0"
                            id={item.ckId}
                            onChange={() => handleTogglePreg(item.id)}
                            type="checkbox"
                          />
                          <div>
                            <span className="text-[14px] font-semibold text-[#1B212A] block leading-snug">
                              {item.title}
                            </span>
                            <span className="text-[12.5px] text-[#687385] block mt-0.5">
                              {item.sub}
                            </span>
                          </div>
                        </label>
                      );
                    })}

                    <label
                      className={`flex items-start gap-3 px-4 py-3.5 cursor-pointer transition-colors ${
                        state.pregnancyNoneOfSix || state.pregnancyCriteriaSelected.length === 0
                          ? 'bg-[#FFF7ED]'
                          : 'hover:bg-[#F8F9FB]'
                      }`}
                    >
                      <input
                        checked={
                          state.pregnancyNoneOfSix || state.pregnancyCriteriaSelected.length === 0
                        }
                        className="w-4 h-4 mt-1 shrink-0"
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
                        <span className="text-[14px] font-semibold text-[#1B212A] block leading-snug">
                          ไม่ใช่ทั้ง 6 ข้อ (ตรวจปัสสาวะประเมินภาวะตั้งครรภ์ UPT)
                        </span>
                        <span className="text-[12.5px] text-[#4E5968] block mt-0.5">
                          หากไม่เข้าเกณฑ์ทั้ง 6 ข้อ ให้ระบุผลตรวจปัสสาวะ UPT ด้านล่าง
                        </span>
                      </div>
                    </label>
                  </div>

                  {/* UPT Evaluation Block */}
                  {!anyPreg && (
                    <div className="p-4 rounded-[8px] bg-[#F8F9FB] border border-[#E2E6EC] space-y-3.5 text-[13.5px]">
                      <strong className="text-[#1B212A] block">
                        ผลตรวจปัสสาวะประเมินภาวะตั้งครรภ์ (Urine Pregnancy Test - UPT)
                      </strong>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label
                          className={`flex items-center gap-2.5 px-3.5 h-[46px] rounded-[8px] border cursor-pointer transition-colors ${
                            state.uptResult === 'negative'
                              ? 'border-[#9E2D50] bg-[#FDF5F7]'
                              : 'border-[#CBD2DC] bg-white hover:bg-[#F8F9FB]'
                          }`}
                        >
                          <input
                            checked={state.uptResult === 'negative'}
                            className="w-4 h-4"
                            name="upt-res"
                            onChange={() => updateState('uptResult', 'negative')}
                            type="radio"
                          />
                          <span className="font-semibold text-[#1B212A]">ผลเป็นลบ (Negative)</span>
                        </label>
                        <label
                          className={`flex items-center gap-2.5 px-3.5 h-[46px] rounded-[8px] border cursor-pointer transition-colors ${
                            state.uptResult === 'positive'
                              ? 'border-[#DC2626] bg-[#FEF2F2]'
                              : 'border-[#CBD2DC] bg-white hover:bg-[#F8F9FB]'
                          }`}
                        >
                          <input
                            checked={state.uptResult === 'positive'}
                            className="w-4 h-4 accent-[#991B1B]"
                            name="upt-res"
                            onChange={() => updateState('uptResult', 'positive')}
                            type="radio"
                          />
                          <span className="font-semibold text-[#991B1B]">ผลเป็นบวก (Positive)</span>
                        </label>
                      </div>

                      {state.uptResult === 'positive' && (
                        <div className="p-3.5 rounded-[8px] bg-[#FEF2F2] border border-[#FCA5A5] text-[#991B1B] text-[13px] font-semibold">
                          ผลตรวจเป็นบวก (ตั้งครรภ์) — แนะนำการฝากครรภ์ (ANC) และงดจ่ายยาคุมกำเนิดทุกชนิด
                        </div>
                      )}

                      {state.uptResult === 'negative' && (
                        <div className="space-y-3 pt-1">
                          <div className="p-3 rounded-[8px] bg-[#FFF7ED] border border-[#FDBA74] text-[13px] text-[#9A3412] font-semibold">
                            แจ้งเตือน: ไม่สามารถยืนยันการไม่ตั้งครรภ์ 100% — ประเมินเพศสัมพันธ์ช่วง 5 วันที่ผ่านมา
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <label
                              className={`flex items-center gap-2.5 px-3.5 h-[44px] rounded-[8px] border cursor-pointer transition-colors ${
                                state.unprotectedSex5Days === 'no'
                                  ? 'border-[#9E2D50] bg-[#FDF5F7]'
                                  : 'border-[#CBD2DC] bg-white'
                              }`}
                            >
                              <input
                                checked={state.unprotectedSex5Days === 'no'}
                                className="w-4 h-4"
                                name="sex5d"
                                onChange={() => {
                                  updateState('unprotectedSex5Days', 'no');
                                  setShowBackupPopup(true);
                                }}
                                type="radio"
                              />
                              <span className="text-[13px] font-medium">ไม่มีเพศสัมพันธ์ใน 5 วัน</span>
                            </label>
                            <label
                              className={`flex items-center gap-2.5 px-3.5 h-[44px] rounded-[8px] border cursor-pointer transition-colors ${
                                state.unprotectedSex5Days === 'yes'
                                  ? 'border-[#9E2D50] bg-[#FDF5F7]'
                                  : 'border-[#CBD2DC] bg-white'
                              }`}
                            >
                              <input
                                checked={state.unprotectedSex5Days === 'yes'}
                                className="w-4 h-4"
                                name="sex5d"
                                onChange={() => updateState('unprotectedSex5Days', 'yes')}
                                type="radio"
                              />
                              <span className="text-[13px] font-medium">
                                มีเพศสัมพันธ์ไม่ป้องกันใน 5 วัน
                              </span>
                            </label>
                          </div>
                          {state.unprotectedSex5Days === 'yes' ? (
                            <div className="p-3.5 rounded-[8px] bg-[#FEF2F2] border border-[#FCA5A5] text-[#991B1B] text-[13px] space-y-1">
                              <div className="font-semibold">
                                ผลประเมิน: พิจารณาให้ยาคุมกำเนิดฉุกเฉิน (Emergency Contraception)
                              </div>
                              <div>
                                ร่วมกับใช้วิธีสำรอง (งดมีเพศสัมพันธ์หรือใช้ถุงยางอนามัย) อย่างน้อย 7 วันแรก และนัดตรวจ UPT ซ้ำใน 4 (2–4) สัปดาห์
                              </div>
                            </div>
                          ) : (
                            <div className="p-3.5 rounded-[8px] bg-[#FFF7ED] border border-[#FDBA74] text-[#9A3412] text-[13px] space-y-2">
                              <div className="font-semibold">
                                ผลประเมิน: ใช้วิธีสำรอง (Back-up protection) อย่างน้อย 7 วันแรก + นัดตรวจ UPT ซ้ำใน 4 (2–4) สัปดาห์
                              </div>
                              <button
                                className="clinical-btn-primary h-9 px-3 text-[12.5px]"
                                onClick={() => setShowBackupPopup(true)}
                                type="button"
                              >
                                แสดงคำแนะนำวิธีสำรอง
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <div
                    className={`p-3.5 rounded-[8px] border flex items-start gap-2.5 text-[13px] leading-relaxed ${
                      anyPreg
                        ? 'bg-[#ECFDF3] border-[#A7E3C1] text-[#14532D]'
                        : 'bg-[#FFF7ED] border-[#FDBA74] text-[#9A3412]'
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

            {/* ================= STEP 3: สัญญาณเตือน (Red Flags 6 ข้อ) ================= */}
            {currentStep === 3 && (
              <section className="step-panel flex flex-col gap-4" id="step-panel-3">
                <div className="clinical-panel p-5 sm:p-6 flex flex-col gap-4">
                  <div className="pb-4 border-b border-[#E2E6EC]">
                    <h2 className="text-[20px] sm:text-[22px] font-bold text-[#1B212A] leading-tight">
                      คัดกรองภาวะเสี่ยงสูง (Red Flags 6 ข้อ)
                    </h2>
                    <p className="text-[13.5px] text-[#4E5968] mt-1">
                      หากพบข้อใดข้อหนึ่งจะเป็นข้อห้ามใช้เด็ดขาด (Category 4) และสามารถข้ามไปยังหน้าผลประเมินได้ทันที
                    </p>
                  </div>

                  <div className="rounded-[8px] border border-[#E2E6EC] bg-white divide-y divide-[#E2E6EC] overflow-hidden">
                    {/* 1. ไมเกรนมีออร่า */}
                    <div
                      className={`px-4 py-3.5 space-y-2.5 transition-colors ${
                        !state.redFlagNone && state.redFlagMigraineAura ? 'bg-[#FEF2F2]/50' : ''
                      }`}
                    >
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          checked={!state.redFlagNone && state.redFlagMigraineAura}
                          className="w-4 h-4 mt-0.5 accent-[#991B1B] shrink-0"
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
                        <span className="text-[14px] font-semibold text-[#1B212A] leading-snug">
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
                                <div className="font-semibold">
                                  ข้อห้าม (Category 4): ห้ามใช้ยาคุมชนิดรวมทุกรูปแบบ (COC)
                                </div>
                                <div className="text-[#14532D] font-semibold">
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
                            <div className="text-[#14532D]">
                              • <strong>ทางเลือกที่ใช้ได้ปลอดภัย (Category 1):</strong> ห่วงอนามัยชนิดห่วงทองแดง (Copper IUD)
                            </div>
                            <div className="text-[#9A3412] font-semibold">
                              • ถ้าต้องการใช้วิธี POP, DMPA, Implant ควรอยู่ในดุลยพินิจของแพทย์
                            </div>
                          </ClinicalDisclosure>
                        </div>
                      )}
                    </div>

                    {/* 2. มะเร็งเต้านมปัจจุบัน */}
                    <div
                      className={`px-4 py-3.5 space-y-2.5 transition-colors ${
                        !state.redFlagNone && state.redFlagBreastCancer ? 'bg-[#FEF2F2]/50' : ''
                      }`}
                    >
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          checked={!state.redFlagNone && state.redFlagBreastCancer}
                          className="w-4 h-4 mt-0.5 accent-[#991B1B] shrink-0"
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
                        <span className="text-[14px] font-semibold text-[#1B212A] leading-snug">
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
                                <div className="font-semibold">
                                  ข้อห้าม (Category 4): ห้ามใช้ฮอร์โมนคุมกำเนิดทุกชนิด (COC, POP, DMPA, Implant)
                                </div>
                                <div className="text-[#14532D] font-semibold">
                                  ทางเลือกปลอดภัย (Cat 1): ห่วงอนามัยทองแดง (Cu-IUD) หรือถุงยางอนามัย
                                </div>
                              </div>
                            }
                          >
                            <div>
                              • <strong>ความเสี่ยงสำคัญ:</strong> ฮอร์โมนเพศ (ทั้งเอสโตรเจนและโปรเจสติน) อาจกระตุ้นการเจริญเติบโตของเซลล์มะเร็งเต้านมได้
                            </div>
                            <div>
                              • <strong>ข้อห้าม (Category 4):</strong> ห้ามใช้ฮอร์โมนคุมกำเนิดทุกชนิด (COC, POP, DMPA, Implant)
                            </div>
                            <div className="text-[#14532D]">
                              • <strong>ทางเลือกที่ใช้ได้ปลอดภัย (Category 1):</strong> ห่วงอนามัยชนิดห่วงทองแดง (Copper IUD) หรือวิธีไม่ใช้ฮอร์โมน เช่น ถุงยางอนามัย
                            </div>
                          </ClinicalDisclosure>
                        </div>
                      )}
                    </div>

                    {/* 3. ประวัติลิ่มเลือดอุดตัน/Stroke/IHD */}
                    <div
                      className={`px-4 py-3.5 space-y-2.5 transition-colors ${
                        !state.redFlagNone && state.redFlagVteStrokeIhd ? 'bg-[#FEF2F2]/50' : ''
                      }`}
                    >
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          checked={!state.redFlagNone && state.redFlagVteStrokeIhd}
                          className="w-4 h-4 mt-0.5 accent-[#991B1B] shrink-0"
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
                        <span className="text-[14px] font-semibold text-[#1B212A] leading-snug">
                          3. ประวัติหรือกำลังเป็น ลิ่มเลือดอุดตัน / หลอดเลือดสมอง / หัวใจขาดเลือด (DVT / PE / Stroke / IHD)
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
                                <div className="font-semibold">
                                  ข้อห้าม (Category 4): ห้ามใช้ยาคุมชนิดฮอร์โมนรวม (COC) เด็ดขาด
                                </div>
                                <div className="text-[#14532D] font-semibold">
                                  ทางเลือกปลอดภัย (Cat 1): ห่วงอนามัยชนิดห่วงทองแดง (Copper IUD)
                                </div>
                              </div>
                            }
                          >
                            <div>
                              • <strong>ความเสี่ยงสำคัญ:</strong> เพิ่มความเสี่ยงต่อภาวะลิ่มเลือดอุดตันซ้ำ เส้นเลือดสมองตีบ หรือกล้ามเนื้อหัวใจตายเฉียบพลันถึงแก่ชีวิต
                            </div>
                            <div className="text-[#9A3412] font-semibold">
                              • POP, DMPA, Implant จัดอยู่ในกลุ่ม Category 3 ควรปรึกษาแพทย์ก่อนพิจารณาใช้
                            </div>
                          </ClinicalDisclosure>
                        </div>
                      )}
                    </div>

                    {/* 4. ความดันโลหิตสูงรุนแรง */}
                    <div
                      className={`px-4 py-3.5 space-y-2.5 transition-colors ${
                        !state.redFlagNone && state.redFlagSevereHypertension
                          ? 'bg-[#FEF2F2]/50'
                          : ''
                      }`}
                    >
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          checked={!state.redFlagNone && state.redFlagSevereHypertension}
                          className="w-4 h-4 mt-0.5 accent-[#991B1B] shrink-0"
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
                        <span className="text-[14px] font-semibold text-[#1B212A] leading-snug">
                          4. ความดันโลหิตสูงรุนแรง (Severe Hypertension: SBP ≥ 160 หรือ DBP ≥ 100 mmHg)
                        </span>
                      </label>
                      {!state.redFlagNone && state.redFlagSevereHypertension && (
                        <div className="pl-7">
                          <ClinicalDisclosure
                            tone="danger"
                            detailLabel="ดูรายละเอียดความเสี่ยงและข้อปฏิบัติ"
                            hideLabel="ซ่อนรายละเอียด"
                            summary={
                              <div className="space-y-0.5">
                                <div className="font-semibold">
                                  ข้อห้าม (Category 4): ห้ามใช้ยาคุมชนิดฮอร์โมนรวม (COC) เด็ดขาด
                                </div>
                                <div className="text-[#14532D] font-semibold">
                                  ทางเลือกปลอดภัย (Cat 1–2): Cu-IUD (Cat 1), POP / Implant (Cat 2)
                                </div>
                              </div>
                            }
                          >
                            <div>
                              • <strong>ความเสี่ยงสำคัญ:</strong> เสี่ยงต่อเส้นเลือดสมองตีบ/แตก (Stroke) หรือกล้ามเนื้อหัวใจตายเฉียบพลัน (MI)
                            </div>
                            <div className="text-[#9A3412] font-semibold">
                              • นั่งพัก 10–15 นาทีแล้ววัดซ้ำ พร้อมส่งต่อพบแพทย์เพื่อควบคุมความดันโลหิต (DMPA จัดเป็น Cat 3)
                            </div>
                          </ClinicalDisclosure>
                        </div>
                      )}
                    </div>

                    {/* 5. เลือดออกผิดปกติทางช่องคลอด */}
                    <div
                      className={`px-4 py-3.5 space-y-2.5 transition-colors ${
                        !state.redFlagNone && state.redFlagUnexplainedBleedingOrPid
                          ? 'bg-[#FEF2F2]/50'
                          : ''
                      }`}
                    >
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          checked={!state.redFlagNone && state.redFlagUnexplainedBleedingOrPid}
                          className="w-4 h-4 mt-0.5 accent-[#991B1B] shrink-0"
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
                        <span className="text-[14px] font-semibold text-[#1B212A] leading-snug">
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
                                <div className="font-semibold">
                                  ข้อห้าม (Category 4/3): ห้ามใส่ IUD และหลีกเลี่ยง DMPA / Implant จนกว่าจะหาสาเหตุพบ
                                </div>
                                <div className="text-[#14532D] font-semibold">
                                  วิธีชั่วคราว: ถุงยางอนามัย และส่งต่อสูตินรีแพทย์
                                </div>
                              </div>
                            }
                          >
                            <div>
                              • <strong>ความเสี่ยงสำคัญ:</strong> อาจเป็นอาการแสดงของมะเร็งปากมดลูก มะเร็งโพรงมดลูก การตั้งครรภ์นอกมดลูก หรือการติดเชื้อรุนแรง
                            </div>
                            <div>
                              • <strong>ข้อควรปฏิบัติ &amp; การส่งต่อ:</strong> ตรวจ UPT เบื้องต้นและส่งต่อพบสูตินรีแพทย์เพื่อตรวจภายใน/อัลตราซาวด์หาสาเหตุก่อนเสมอ
                            </div>
                            <div className="text-[#14532D]">
                              • <strong>วิธีคุมกำเนิดชั่วคราว:</strong> แนะนำใช้ถุงยางอนามัยระหว่างรอผลตรวจ
                            </div>
                          </ClinicalDisclosure>
                        </div>
                      )}
                    </div>

                    {/* 6. หลังคลอดบุตร */}
                    <div
                      className={`px-4 py-3.5 space-y-2.5 transition-colors ${
                        !state.redFlagNone && state.redFlagPostpartum ? 'bg-[#FEF2F2]/50' : ''
                      }`}
                    >
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          checked={!state.redFlagNone && state.redFlagPostpartum}
                          className="w-4 h-4 mt-0.5 accent-[#991B1B] shrink-0"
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
                        <span className="text-[14px] font-semibold text-[#1B212A] leading-snug">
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
                                className={`py-2 px-2 rounded-[6px] text-[12.5px] font-semibold border cursor-pointer transition-colors ${
                                  state.postpartumPeriod === p.val
                                    ? 'bg-[#9E2D50] text-white border-[#9E2D50]'
                                    : 'bg-white text-[#1B212A] border-[#CBD2DC] hover:bg-[#F8F9FB]'
                                }`}
                              >
                                {p.label}
                              </button>
                            ))}
                          </div>

                          <ClinicalDisclosure
                            tone={
                              state.postpartumPeriod === 'gte_6_weeks_bf' ? 'warning' : 'danger'
                            }
                            detailLabel="ดูรายละเอียดความเสี่ยงและข้อปฏิบัติ"
                            hideLabel="ซ่อนรายละเอียด"
                            summary={
                              <div className="space-y-0.5">
                                <div className="font-semibold">
                                  {state.postpartumPeriod === 'lt_21_days' &&
                                    'ช่วง < 21 วันหลังคลอด: Category 4 ห้ามใช้ยาคุมชนิดฮอร์โมนรวมทุกชนิด (COC)'}
                                  {state.postpartumPeriod === '21_to_42_days' &&
                                    'ช่วง 21–42 วันหลังคลอด: Category 3/4 หลีกเลี่ยงยาคุมชนิดฮอร์โมนรวม (COC)'}
                                  {state.postpartumPeriod === 'gte_6_weeks_bf' &&
                                    'ช่วงหลัง 42 วันหลังคลอด (ให้นมบุตร): Category 3 หลีกเลี่ยงยาคุมชนิดฮอร์โมนรวม (COC)'}
                                </div>
                                <div className="text-[#14532D] font-semibold">
                                  วิธีที่แนะนำ: Implant, DMPA, POP
                                  {state.postpartumPeriod === 'gte_6_weeks_bf' ? ' หรือ Cu-IUD' : ''}
                                </div>
                              </div>
                            }
                          >
                            <div>
                              • <strong>ความเสี่ยงสำคัญ:</strong> ช่วง &lt; 21 วันหลังคลอดมีความเสี่ยงลิ่มเลือดอุดตัน (VTE) สูงตามธรรมชาติ และฮอร์โมนเอสโตรเจนกดการสร้างน้ำนม
                            </div>
                            <div className="text-[#14532D]">
                              • <strong>วิธีที่แนะนำ:</strong> ยาฝังคุมกำเนิด (Implant), ยาฉีด (DMPA), หรือยาคุมฮอร์โมนเดี่ยว (POP)
                              {state.postpartumPeriod === 'gte_6_weeks_bf'
                                ? ' หรือห่วงอนามัย (Cu-IUD)'
                                : ''}
                            </div>
                          </ClinicalDisclosure>
                        </div>
                      )}
                    </div>

                    {/* 7. ไม่มีภาวะเสี่ยงสูง */}
                    <label
                      className={`flex items-center gap-3 px-4 py-3.5 cursor-pointer transition-colors ${
                        state.redFlagNone ? 'bg-[#ECFDF3]' : 'hover:bg-[#F8F9FB]'
                      }`}
                    >
                      <input
                        checked={state.redFlagNone}
                        className="w-4 h-4 accent-[#14532D] shrink-0"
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
                      <span className="text-[14px] font-semibold text-[#14532D]">
                        7. ไม่มีภาวะเสี่ยงสูงข้างต้น
                      </span>
                    </label>
                  </div>

                  {/* Red Flag Summary Banner */}
                  <div
                    className={
                      rfChecked
                        ? 'p-4 rounded-[8px] bg-[#FEF2F2] border border-[#FCA5A5] flex flex-col gap-3 text-[#991B1B] text-[13.5px]'
                        : 'p-3.5 rounded-[8px] bg-[#ECFDF3] border border-[#A7E3C1] flex items-center justify-between text-[#14532D] text-[13.5px]'
                    }
                    id="rf-status-box"
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <div className="flex items-center gap-2">
                        <MaterialIcon name="shield" className="w-[18px] h-[18px] shrink-0" />
                        <span id="rf-status-text">
                          {rfChecked ? (
                            <>
                              <strong>เตือน:</strong> พบภาวะเสี่ยงสูงเร่งด่วน มีข้อห้ามใช้ (Category 4)
                            </>
                          ) : (
                            <>
                              <strong>ผลการตรวจ:</strong> ไม่พบภาวะเสี่ยงสูง
                            </>
                          )}
                        </span>
                      </div>
                      <span
                        className={`text-[11.5px] font-semibold px-2.5 py-0.5 rounded-[5px] bg-white border shrink-0 ${
                          rfChecked
                            ? 'border-[#FCA5A5] text-[#991B1B]'
                            : 'border-[#A7E3C1] text-[#14532D]'
                        }`}
                      >
                        {rfChecked ? 'พบความเสี่ยง' : 'ปลอดภัย'}
                      </span>
                    </div>
                    {rfChecked && (
                      <button
                        className="w-full h-10 px-4 rounded-[8px] bg-[#991B1B] hover:bg-[#7F1D1D] text-white font-semibold text-[13px] cursor-pointer transition-colors"
                        onClick={() => goToStep(5)}
                        type="button"
                      >
                        ข้ามไปดูผลประเมิน 5 วิธีทันที (ขั้นตอนที่ 5)
                      </button>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* ================= STEP 4: โรคประจำตัวและการใช้ยา ================= */}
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

            {/* ================= STEP 6: คำแนะนำคลินิก & บันทึกเวชระเบียน ================= */}
            {currentStep === 6 && (
              <section className="step-panel flex flex-col gap-4" id="step-panel-6">
                <div className="clinical-panel p-5 sm:p-6 flex flex-col gap-5">
                  <div className="pb-4 border-b border-[#E2E6EC] no-print">
                    <h2 className="text-[20px] sm:text-[22px] font-bold text-[#1B212A] leading-tight">
                      คำแนะนำคลินิกและบันทึกเวชระเบียน
                    </h2>
                    <p className="text-[13.5px] text-[#4E5968] mt-1">
                      ตรวจสอบรายละเอียดทางการแพทย์ของวิธีที่เลือก พร้อมพิมพ์ใบสรุปส่งตัวหรือส่งออกระบบ HIS
                    </p>
                  </div>

                  {/* Quick Method Switcher */}
                  <div className="space-y-2 no-print">
                    <span className="text-[12.5px] font-semibold text-[#4E5968] block">
                      สลับดูคำแนะนำตามวิธีคุมกำเนิด:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {STEP6_METHOD_OPTIONS.map((opt) => {
                        const cat = evaluation.methods[opt.id].finalCategory;
                        const st = getCategoryStyle(cat);
                        const isSelected = state.selectedMethod === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateState('selectedMethod', opt.id)}
                            className={`px-3 py-2 rounded-[8px] border text-[13px] font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#9E2D50] text-white border-[#9E2D50]'
                                : 'bg-white text-[#1B212A] border-[#CBD2DC] hover:bg-[#FDF5F7] hover:border-[#E3B8C5]'
                            }`}
                          >
                            <span>{opt.shortLabel}</span>
                            <span
                              className={`px-1.5 py-0.5 rounded-[5px] text-[11px] font-semibold tabular-nums ${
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

                  {/* Clinical Verdict & Rationale Panel */}
                  <div className="rounded-[8px] border border-[#E2E6EC] overflow-hidden divide-y divide-[#E2E6EC]">
                    <div className={`p-4 space-y-1.5 ${selectedMethodCatStyle.boxClass}`}>
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 font-bold text-[15px]">
                          <MaterialIcon
                            name={selectedMethodCatStyle.iconName}
                            className="w-5 h-5 shrink-0"
                          />
                          <span>วิธีที่เลือก: {selectedMethodInfo.shortName}</span>
                        </div>
                        <span className="text-[12px] font-semibold px-2.5 py-0.5 rounded-[6px] bg-white border border-current shrink-0">
                          {selectedMethodCatStyle.shortText}
                        </span>
                      </div>
                      <div className="text-[14px] font-semibold">
                        {selectedMethodCatStyle.titleText}
                      </div>
                      <div className="text-[13px] font-medium">
                        แนวทางปฏิบัติ: {selectedMethodCatStyle.actionText}
                      </div>
                    </div>

                    {selectedMethodEval.finalCategory === 3 && (
                      <div className="px-4 py-3 bg-[#FFF7ED] text-[#9A3412] text-[13px] font-semibold">
                        แจ้งเตือนระบบ: ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                      </div>
                    )}

                    {selectedMethodEval.reasons.length > 0 && (
                      <div className="p-4 bg-white text-[#1B212A] text-[13.5px] leading-relaxed space-y-2">
                        <strong className="block text-[#9E2D50] text-[13.5px]">
                          ข้อห้ามใช้ / เหตุผลทางการแพทย์:
                        </strong>
                        <ul className="space-y-2 list-disc pl-5">
                          {selectedMethodEval.reasons.map((r, idx) => (
                            <li key={idx}>
                              <strong>
                                {r.conditionTitle} (Cat {r.category}):
                              </strong>{' '}
                              <span className="text-[#4E5968]">{r.reasonText}</span>
                              {r.actionNotice && (
                                <span className="block text-[#9A3412] font-semibold mt-0.5 text-[12.5px]">
                                  ({r.actionNotice})
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {selectedMethodEval.finalCategory >= 3 && (
                      <div className="p-4 bg-[#ECFDF3] text-[#14532D] text-[13px] space-y-2.5">
                        <div>
                          <strong>วิธีทางเลือกที่ปลอดภัย (Cat 1–2):</strong>{' '}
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
                          <div className="flex flex-wrap gap-2 no-print">
                            {evaluation.recommendedSafeMethods.map((altId) => (
                              <button
                                key={altId}
                                type="button"
                                onClick={() => updateState('selectedMethod', altId)}
                                className="px-3 py-1.5 rounded-[6px] bg-white border border-[#A7E3C1] text-[#14532D] hover:bg-[#DCFCE7] text-[12.5px] font-semibold cursor-pointer transition-colors"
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
                    <div className="p-4 rounded-[8px] bg-[#FFF7ED] border border-[#FDBA74] text-[#9A3412] text-[13px] leading-relaxed space-y-1.5">
                      <strong className="block">ข้อควรระวังและการแจ้งเตือนเพิ่มเติม:</strong>
                      <ul className="list-disc pl-5 space-y-1">
                        {evaluation.globalClinicalAlerts.map((alertText, idx) => (
                          <li key={idx}>{alertText}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="p-4 rounded-[8px] bg-[#FDF5F7] border border-[#E3B8C5] space-y-1">
                    <div className="flex items-center gap-1.5 text-[#9E2D50] font-semibold text-[13.5px]">
                      <MaterialIcon name="bolt" className="w-4 h-4 shrink-0" />
                      <span>แนวทาง Quick Start ({evaluation.pregnancyStatus.summaryTitle})</span>
                    </div>
                    <p className="text-[13px] text-[#4E5968] leading-relaxed">
                      {evaluation.pregnancyStatus.summaryDetail}
                    </p>
                  </div>

                  {/* Formal Printable Medical Record Card */}
                  <div className="font-record rounded-[8px] border border-[#CBD2DC] p-5 bg-white space-y-4 text-[13.5px] print-container">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E6EC]">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2.5">
                          <img
                            src="/images/logo-loei-hospital.png"
                            alt="โรงพยาบาลเลย กระทรวงสาธารณสุข"
                            width={227}
                            height={62}
                            className="h-7 w-auto object-contain"
                          />
                          <span className="w-px h-5 bg-[#E2E6EC]" aria-hidden="true" />
                          <img
                            src="/images/logo-lru.png"
                            alt="มหาวิทยาลัยราชภัฏเลย"
                            width={418}
                            height={98}
                            className="h-7 w-auto object-contain"
                          />
                        </div>
                        <strong className="text-[15.5px] text-[#1B212A] block">
                          แบบบันทึกการส่งมอบบริการวางแผนครอบครัว
                        </strong>
                      </div>
                      <span className="text-[12px] text-[#4E5968] font-medium bg-[#F8F9FB] border border-[#E2E6EC] px-2.5 py-0.5 rounded-[5px] shrink-0">
                        สปสช.-รพ.สต.-FP01
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F8F9FB] border border-[#E2E6EC] rounded-[8px] p-3.5 text-[#4E5968]">
                      <div>
                        <span className="text-[12px] block">อายุ</span>
                        <strong className="text-[#1B212A] text-[14.5px] tabular-nums" id="rec-age">
                          {age} ปี
                        </strong>
                      </div>
                      <div>
                        <span className="text-[12px] block">ความดันโลหิต</span>
                        <strong className="text-[#1B212A] text-[14.5px] tabular-nums" id="rec-bp">
                          {sbp}/{dbp} mmHg
                        </strong>
                      </div>
                      <div>
                        <span className="text-[12px] block">ดัชนีมวลกาย (BMI)</span>
                        <strong className="text-[#1B212A] text-[14px] tabular-nums">
                          {bmi.toFixed(1)} kg/m² ({bmiSubText})
                        </strong>
                      </div>
                      <div>
                        <span className="text-[12px] block">ภาวะหลังคลอด</span>
                        <strong className="text-[#1B212A] text-[14px]">
                          {state.redFlagPostpartum
                            ? THAI_ENUM_LABELS.postpartumPeriod[state.postpartumPeriod]
                            : 'ปกติ'}
                        </strong>
                      </div>
                    </div>

                    <div className="rounded-[8px] border border-[#E2E6EC] overflow-hidden">
                      <div className="px-4 py-2.5 border-b border-[#E2E6EC] bg-[#F8F9FB]">
                        <strong className="text-[#1B212A] text-[13px]">
                          วิธีคุมกำเนิดที่ผู้รับบริการตัดสินใจเลือก:
                        </strong>
                      </div>
                      <div className="divide-y divide-[#E2E6EC] bg-white">
                        {STEP6_METHOD_OPTIONS.map((opt) => {
                          const cat = evaluation.methods[opt.id].finalCategory;
                          const st = getCategoryStyle(cat);
                          const isSelected = state.selectedMethod === opt.id;
                          return (
                            <label
                              key={opt.id}
                              className={`flex items-center justify-between gap-2 px-4 py-2.5 cursor-pointer transition-colors ${
                                isSelected ? 'bg-[#FDF5F7]' : 'hover:bg-[#F8F9FB]'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <input
                                  checked={isSelected}
                                  className="w-4 h-4"
                                  name="final-method"
                                  onChange={() => updateState('selectedMethod', opt.id)}
                                  type="radio"
                                />
                                <span
                                  className={
                                    isSelected
                                      ? 'font-semibold text-[#9E2D50] text-[13.5px]'
                                      : 'text-[13.5px] text-[#1B212A]'
                                  }
                                >
                                  {opt.fullLabel}
                                </span>
                              </div>
                              <span
                                className={`px-2 py-0.5 rounded-[5px] text-[11.5px] font-semibold shrink-0 tabular-nums ${st.pillClass}`}
                              >
                                Cat {cat}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 no-print">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="clinical-btn-primary w-full"
                      >
                        <MaterialIcon name="print" className="w-[18px] h-[18px]" />
                        <span>พิมพ์ใบสรุป / ใบส่งตัว</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleMockSaveHis}
                        className="clinical-btn-pink-subtle h-11 w-full"
                      >
                        <MaterialIcon name="save" className="w-[18px] h-[18px]" />
                        <span>บันทึกลงระบบ HIS</span>
                      </button>
                    </div>

                    {hisSavedPayload && (
                      <div className="p-3.5 rounded-[8px] bg-[#ECFDF3] border border-[#A7E3C1] text-[#14532D] text-[13px] font-semibold flex items-center gap-2 no-print">
                        <MaterialIcon name="check_circle" className="w-4 h-4 shrink-0" />
                        <span>บันทึกข้อมูลส่งออกระบบ HIS (JHCIS / HOSxP) เรียบร้อยแล้ว</span>
                      </div>
                    )}

                    <div className="pt-3 border-t border-[#E2E6EC] text-right">
                      <span className="block text-[13px] text-[#1B212A] font-semibold">
                        ผู้ให้คำปรึกษา: พว. ชนิดา สุขสมบัติ
                      </span>
                      <span className="text-[12px] text-[#687385]">พยาบาลวิชาชีพชำนาญการ</span>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Official Footer */}
            <footer className="w-full text-center py-2 text-[12px] text-[#687385] no-print">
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

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E2E6EC] px-4 py-2.5 shadow-[0_-2px_10px_rgba(16,24,40,0.05)] no-print">
        <div className="max-w-6xl mx-auto lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6">
          <div className="flex items-center gap-3">
            <button
              className="clinical-btn-secondary h-11 px-4 shrink-0"
              id="btn-prev"
              onClick={handlePrevStep}
              style={{ display: currentStep === 1 ? 'none' : 'inline-flex' }}
              title="ย้อนกลับ"
              type="button"
            >
              <MaterialIcon name="arrow_back" className="w-4 h-4" />
              <span className="hidden sm:inline">ย้อนกลับ</span>
            </button>
            <button
              className="clinical-btn-primary flex-1"
              id="btn-next"
              onClick={handleNextStep}
              type="button"
            >
              <span className="truncate" id="btn-next-text">
                {STEP_TITLES[currentStep] || 'ดำเนินการต่อ'}
              </span>
              <MaterialIcon name="arrow_forward" className="w-4 h-4 shrink-0" />
            </button>
          </div>
          <div className="hidden lg:flex items-center justify-end text-[12.5px] text-[#4E5968] font-medium tabular-nums">
            ขั้นตอนที่ {currentStep} จาก 6 · {STEP_NAV[currentStep - 1]?.title}
          </div>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 no-print"
        >
          <div className="bg-white w-full max-w-md rounded-[10px] p-5 shadow-xl border border-[#E2E6EC] space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#E2E6EC]">
              <MaterialIcon name="restart_alt" className="w-5 h-5 text-[#9E2D50] shrink-0" />
              <h3 id="reset-dialog-title" className="text-[16px] font-bold text-[#1B212A]">
                ยืนยันการเริ่มประเมินเคสใหม่
              </h3>
            </div>
            <p className="text-[13.5px] text-[#4E5968] leading-relaxed">
              ข้อมูลที่บันทึกไว้ในแบบประเมินปัจจุบันจะถูกล้างทั้งหมดเพื่อเริ่มต้นคัดกรองผู้รับบริการรายใหม่ ต้องการดำเนินการต่อหรือไม่?
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="clinical-btn-secondary"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={confirmResetAll}
                className="clinical-btn-primary h-10 px-4"
              >
                ล้างข้อมูลและเริ่มเคสใหม่
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Back-up Protection Modal */}
      {showBackupPopup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="backup-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 no-print"
        >
          <div className="bg-white w-full max-w-md rounded-[10px] p-5 shadow-xl border border-[#E2E6EC] space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#E2E6EC]">
              <MaterialIcon name="verified_user" className="w-5 h-5 text-[#9E2D50] shrink-0" />
              <h3 id="backup-dialog-title" className="text-[16px] font-bold text-[#1B212A]">
                คำแนะนำการใช้วิธีสำรอง (Back-up Protection)
              </h3>
            </div>
            <div className="p-3.5 rounded-[8px] bg-[#FFF7ED] border border-[#FDBA74] text-[#9A3412] text-[13.5px] leading-relaxed space-y-2">
              <p>
                ให้ใช้วิธีงดมีเพศสัมพันธ์หรือใช้ถุงยางอนามัยควบคู่ไปด้วยอย่างน้อย 7 วันแรกหลังเริ่มคุมกำเนิด
              </p>
              <p>
                และนัดผู้รับบริการ 4 (2–4) สัปดาห์เพื่อตรวจ Urine Pregnancy Test (UPT) ซ้ำอีกครั้งเพื่อยืนยันการไม่ตั้งครรภ์อย่างแน่นอน
              </p>
            </div>
            <button
              className="clinical-btn-primary w-full"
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

      {/* WHO MEC 6th Edition Standard Reference Modal */}
      {showStandardRef && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mec-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 no-print"
          id="mec-modal"
        >
          <div className="bg-white w-full max-w-xl rounded-[10px] p-5 shadow-xl flex flex-col gap-4 max-h-[85vh] overflow-y-auto border border-[#E2E6EC]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E6EC]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[8px] bg-[#9E2D50] text-white flex items-center justify-center">
                  <MaterialIcon name="menu_book" className="w-[18px] h-[18px]" />
                </div>
                <h3 id="mec-modal-title" className="text-[16px] font-bold text-[#1B212A]">
                  เกณฑ์มาตรฐาน WHO MEC 6th Edition
                </h3>
              </div>
              <button
                className="w-8 h-8 rounded-[6px] hover:bg-[#F1F3F6] flex items-center justify-center text-[#4E5968] cursor-pointer"
                onClick={() => setShowStandardRef(false)}
                aria-label="ปิดหน้าต่าง"
                type="button"
              >
                <MaterialIcon name="close" className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-2.5 text-[13px] leading-relaxed">
              <div className="p-3.5 rounded-[8px] bg-[#FDF5F7] border border-[#E3B8C5] text-[#1B212A] space-y-1">
                <strong className="block font-semibold text-[#9E2D50]">
                  1. มาตรฐานอ้างอิง: WHO Medical Eligibility Criteria (MEC) 6th Edition
                </strong>
                <span className="text-[#4E5968]">
                  จัดกลุ่มความปลอดภัยของการใช้แต่ละวิธีคุมกำเนิดออกเป็น 4 ระดับ:
                </span>
              </div>

              <div className="p-3.5 rounded-[8px] bg-[#ECFDF3] border border-[#A7E3C1] text-[#14532D]">
                <strong className="block font-semibold">
                  Category 1: ใช้ได้ไม่มีข้อห้าม (Use method in any circumstances)
                </strong>
                <span>เจ้าหน้าที่ รพ.สต. จ่ายยา/ให้บริการได้ทันที</span>
              </div>

              <div className="p-3.5 rounded-[8px] bg-[#EFFAF8] border border-[#B2DFD8] text-[#115E59]">
                <strong className="block font-semibold">
                  Category 2: ข้อดีมากกว่าความเสี่ยง ใช้ได้แต่ควรติดตามผล (Generally use)
                </strong>
                <span>ให้บริการที่ รพ.สต. ได้ พร้อมให้คำแนะนำและติดตามผลเพิ่มเติม</span>
              </div>

              <div className="p-3.5 rounded-[8px] bg-[#FFF7ED] border border-[#FDBA74] text-[#9A3412]">
                <strong className="block font-semibold">
                  Category 3: ความเสี่ยงมากกว่าข้อดี ไม่แนะนำ เว้นแต่แพทย์ประเมินแล้ว
                </strong>
                <span>ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult) ก่อนให้บริการ</span>
              </div>

              <div className="p-3.5 rounded-[8px] bg-[#FEF2F2] border border-[#FCA5A5] text-[#991B1B]">
                <strong className="block font-semibold">
                  Category 4: ห้ามใช้เด็ดขาด เป็นอันตรายต่อสุขภาพ (Unacceptable health risk)
                </strong>
                <span>ห้ามให้บริการวิธีนี้เด็ดขาด พิจารณาทางเลือกอื่นหรือส่งต่อ รพ.ชุมชน</span>
              </div>

              <div className="p-3.5 rounded-[8px] bg-[#F8F9FB] border border-[#E2E6EC] text-[#1B212A] space-y-1">
                <strong className="block font-semibold text-[#9E2D50]">
                  คำนิยามวิธีการคุมกำเนิดทั้ง 5 วิธี:
                </strong>
                <div>
                  • <strong>COC/CHC:</strong> ยาเม็ดคุมกำเนิดชนิดรวม (Combined Oral Contraceptives)
                </div>
                <div>
                  • <strong>POP:</strong> ยาเม็ดคุมกำเนิดชนิดฮอร์โมนเดี่ยว (Progestin-Only Pill)
                </div>
                <div>
                  • <strong>DMPA:</strong> ยาฉีดคุมกำเนิดชนิดฮอร์โมนเดี่ยว (Depot Medroxyprogesterone Acetate)
                </div>
                <div>
                  • <strong>Implant:</strong> ยาฝังคุมกำเนิด (Progestin-only Implant)
                </div>
                <div>
                  • <strong>Cu-IUD / LNG-IUD:</strong> ห่วงอนามัยชนิดห่วงทองแดง / ห่วงอนามัยเคลือบฮอร์โมน
                </div>
              </div>
            </div>

            <button
              className="clinical-btn-primary w-full"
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
