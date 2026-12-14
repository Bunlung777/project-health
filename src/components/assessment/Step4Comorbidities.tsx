'use client';

import React, { useMemo, useState } from 'react';
import { ContraceptiveMethodId, PatientAssessmentState } from '@/domain/mec';
import {
  AccordionSection,
  ClinicalDisclosure,
  MaterialIcon,
} from './ClinicalPrimitives';

interface Step4ComorbiditiesProps {
  state: PatientAssessmentState;
  age: number;
  sbp: number;
  dbp: number;
  bpIsStage2: boolean;
  step4SubError: boolean;
  setStep4SubError: (val: boolean) => void;
  updateState: <K extends keyof PatientAssessmentState>(
    key: K,
    value: PatientAssessmentState[K]
  ) => void;
  mutateState: (updater: (prev: PatientAssessmentState) => PatientAssessmentState) => void;
  selectMethodAndGoStep6: (methodId: ContraceptiveMethodId) => void;
}

type GroupKey = 'cardio' | 'metabolic' | 'hepatic_breast' | 'neuro_meds';

interface DiseaseEntry {
  id: string;
  group: GroupKey;
  keywords: string;
  checked: boolean;
  hasMissingSub?: boolean;
  render: () => React.ReactNode;
}

const GROUP_META: { key: GroupKey; title: string; subtitle: string }[] = [
  {
    key: 'cardio',
    title: 'หัวใจและหลอดเลือด',
    subtitle: 'ความดันโลหิตสูง, ลิ่มเลือดอุดตัน (DVT), หัวใจขาดเลือด (IHD), Stroke, ลิ้นหัวใจ (VHD)',
  },
  {
    key: 'metabolic',
    title: 'เมตาบอลิซึม ไต และต่อมไร้ท่อ',
    subtitle: 'เบาหวาน (DM), ไขมันในเลือดสูง, ไตเรื้อรัง (CKD), ไทรอยด์, ธาลัสซีเมีย',
  },
  {
    key: 'hepatic_breast',
    title: 'ตับ ถุงน้ำดี และเต้านม',
    subtitle: 'ไวรัสตับอักเสบ, ตับแข็ง (Cirrhosis), นิ่วในถุงน้ำดี, ก้อนเนื้อที่เต้านม',
  },
  {
    key: 'neuro_meds',
    title: 'ระบบประสาท ภูมิคุ้มกัน และยาที่ใช้ประจำ',
    subtitle: 'ไมเกรน, โรคพุ่มพวง (SLE), ลมชัก/ยากันชัก, ยาวัณโรค Rifampicin',
  },
];

export function Step4Comorbidities({
  state,
  age,
  sbp,
  dbp,
  bpIsStage2,
  step4SubError,
  setStep4SubError,
  updateState,
  mutateState,
  selectMethodAndGoStep6,
}: Step4ComorbiditiesProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openGroups, setOpenGroups] = useState<Record<GroupKey, boolean>>({
    cardio: true,
    metabolic: false,
    hepatic_breast: false,
    neuro_meds: false,
  });

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const toggleGroup = (key: GroupKey) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allOpen = GROUP_META.every((g) => openGroups[g.key]);
  const toggleAllGroups = () => {
    const next = !allOpen;
    setOpenGroups({
      cardio: next,
      metabolic: next,
      hepatic_breast: next,
      neuro_meds: next,
    });
  };

  const diseases: DiseaseEntry[] = [
    /* ===================== GROUP 1: CARDIO ===================== */
    {
      id: 'htn',
      group: 'cardio',
      keywords: 'ความดันโลหิตสูง hypertension bp htn หลอดเลือด stroke tia mi ihd dvt pe',
      checked: state.hasHypertension,
      render: () => (
        <div className="px-3.5 py-3 space-y-2.5">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              checked={state.hasHypertension}
              className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
              onChange={(e) => updateState('hasHypertension', e.target.checked)}
              type="checkbox"
            />
            <span className="text-[13.5px] font-semibold text-[#241419] leading-snug">
              ความดันโลหิตสูง{' '}
              <span className="font-normal text-[#664e56] tabular-nums">
                (BP ปัจจุบัน: {sbp}/{dbp} mmHg)
              </span>
            </span>
          </label>

          {state.hasHypertension && (
            <div className="pl-6 space-y-2 text-[12.5px]">
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    checked={state.htnLevel === 'lt_160_90'}
                    className="w-4 h-4 accent-[#9e2d50]"
                    name="htn-lvl"
                    onChange={() => updateState('htnLevel', 'lt_160_90')}
                    type="radio"
                  />
                  <span>&lt; 160/90 (SBP 140–159 หรือ DBP 90–99)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    checked={state.htnLevel === 'gte_160_90'}
                    className="w-4 h-4 accent-[#9e2d50]"
                    name="htn-lvl"
                    onChange={() => updateState('htnLevel', 'gte_160_90')}
                    type="radio"
                  />
                  <span>≥ 160/90 mmHg</span>
                </label>
                <label className="flex items-center flex-wrap gap-2 pt-0.5 text-[#241419] opacity-90 cursor-not-allowed">
                  <input
                    checked={state.htnAgeOver35}
                    className="w-4 h-4 accent-[#9e2d50]"
                    disabled
                    readOnly
                    type="checkbox"
                  />
                  <span className="font-medium">
                    อายุ ≥ 35 ปี (ไม่ว่าความดันจะเท่าไหร่ก็ตาม)
                  </span>
                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#fff0f3] text-[#9e2d50] border border-[#f5cbd6] font-semibold">
                    ล็อกตามอายุหน้า 1
                  </span>
                </label>
              </div>

              <div className="pt-1 space-y-1.5">
                <div className="font-bold text-[#9e2d50] text-[12px]">
                  มีโรคร่วมหลอดเลือด (Vascular disease):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {[
                    {
                      k: 'htnVascularStrokeTia' as const,
                      l: 'โรคหลอดเลือดสมองตีบ/แตก (Stroke/TIA)',
                    },
                    {
                      k: 'htnVascularMiIhd' as const,
                      l: 'โรคกล้ามเนื้อหัวใจขาดเลือด (MI/IHD)',
                    },
                    {
                      k: 'htnVascularDvt' as const,
                      l: 'ลิ่มเลือดอุดตันในหลอดเลือดดำลึก (DVT)',
                    },
                    { k: 'htnVascularPe' as const, l: 'ลิ่มเลือดอุดตันในปอด (PE)' },
                  ].map((v) => (
                    <label key={v.k} className="flex items-center gap-2 cursor-pointer">
                      <input
                        checked={state[v.k]}
                        className="w-4 h-4 accent-[#9e2d50] shrink-0"
                        onChange={(e) => updateState(v.k, e.target.checked)}
                        type="checkbox"
                      />
                      <span>{v.l}</span>
                    </label>
                  ))}
                </div>
              </div>

              {state.htnVascularStrokeTia ||
              state.htnVascularMiIhd ||
              state.htnVascularDvt ||
              state.htnVascularPe ? (
                <ClinicalDisclosure
                  tone="danger"
                  summary={
                    <div className="space-y-1">
                      <div className="font-bold">
                        ผลประเมิน: COC(4) POP(2) DMPA(3) Implant(2) Cu-IUD(1)
                      </div>
                      <div className="font-semibold text-[#7D490D]">
                        แจ้งเตือน (เมื่อเลือก DMPA): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                      </div>
                    </div>
                  }
                >
                  <div>
                    เหตุผล: หลอดเลือดเดิมมีภาวะเสื่อมและตีบอยู่แล้ว พอได้รับฮอร์โมนในยาคุมรวมจะยิ่งทำให้เลือดข้นและแข็งตัวง่ายขึ้น เสี่ยงต่อการเกิดอัมพฤกษ์/หัวใจวายซ้ำซ้อนขึ้นมาอย่างทันที
                  </div>
                </ClinicalDisclosure>
              ) : state.htnLevel === 'gte_160_90' || bpIsStage2 ? (
                <ClinicalDisclosure
                  tone="danger"
                  summary={
                    <div className="space-y-1">
                      <div className="font-bold">
                        ผลประเมิน: COC(4) POP(2) DMPA(3) Implant(2) Cu-IUD(1)
                      </div>
                      <div className="font-semibold text-[#7D490D]">
                        แจ้งเตือน (เมื่อเลือก DMPA): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                      </div>
                    </div>
                  }
                >
                  <div>
                    เหตุผล: ฮอร์โมนเอสโตรเจนในยาคุมจะส่งผลให้ความดันโลหิตสูงขึ้นอีก และทำให้เลือดแข็งตัวง่ายขึ้น ซึ่งจะไปซ้ำเติมหลอดเลือดที่กำลังมีปัญหา และเพิ่มความเสี่ยงรุนแรงต่อการเกิดเส้นเลือดสมองตีบ/แตก หรือหัวใจวายเฉียบพลันได้
                  </div>
                </ClinicalDisclosure>
              ) : state.htnAgeOver35 ? (
                <ClinicalDisclosure
                  tone="danger"
                  summary={
                    <div className="space-y-1">
                      <div className="font-bold">
                        ผลประเมิน: COC(3/4) POP(2) DMPA(3) Implant(2) Cu-IUD(1)
                      </div>
                      <div className="font-semibold text-[#7D490D]">
                        แจ้งเตือน (เมื่อเลือก DMPA / CAT 3): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                      </div>
                    </div>
                  }
                >
                  <div>
                    เหตุผล: ผู้ที่เป็นความดันโลหิตสูงร่วมกับอายุ ≥ 35 ปี (ไม่ว่าความดันจะเท่าไหร่ก็ตาม) มีความเสี่ยงต่อโรคหลอดเลือดสมองและหัวใจสูงขึ้น ระบบจึงจัด COC เป็น CAT 4 (ห้ามใช้ที่ รพ.สต.)
                  </div>
                </ClinicalDisclosure>
              ) : (
                <ClinicalDisclosure
                  tone="warning"
                  summary={
                    <div className="space-y-1">
                      <div className="font-bold">
                        ผลประเมิน: COC(3) POP(1) DMPA(2) Implant(1) Cu-IUD(1)
                      </div>
                      <div className="font-semibold text-[#9e2d50]">
                        แจ้งเตือน (เมื่อเลือก COC): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                      </div>
                    </div>
                  }
                />
              )}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'dvt',
      group: 'cardio',
      keywords: 'ลิ่มเลือดอุดตัน ในหลอดเลือดดำลึก dvt pe vte',
      checked: state.hasDvt,
      render: () => (
        <div className="px-3.5 py-3 space-y-2.5">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              checked={state.hasDvt}
              className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
              onChange={(e) => updateState('hasDvt', e.target.checked)}
              type="checkbox"
            />
            <span className="text-[13.5px] font-semibold text-[#241419] leading-snug">
              ลิ่มเลือดอุดตันในหลอดเลือดดำลึก (DVT)
            </span>
          </label>
          {state.hasDvt && (
            <div className="pl-6">
              <ClinicalDisclosure
                tone="danger"
                summary={
                  <div className="font-bold">
                    ผลประเมิน: COC(4) POP(2) DMPA(
                    {state.hasDiabetes ? '3 (ร่วมกับเบาหวาน)' : '2'}) Implant(2) Cu-IUD(1)
                  </div>
                }
              >
                <div>
                  เหตุผล: ฮอร์โมนในยาคุมรวมจะไปกระตุ้นให้เลือดข้นและแข็งตัวเป็นก้อนง่ายขึ้น หากมีประวัติลิ่มเลือดอุดตันอยู่แล้ว จะยิ่งเสี่ยงให้ลิ่มเลือดหลุดไปอุดที่ปอดจนอันตรายถึงชีวิต จึงห้ามใช้เด็ดขาด
                </div>
              </ClinicalDisclosure>
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'ihd',
      group: 'cardio',
      keywords: 'เส้นเลือดหัวใจตีบ อุดตัน หัวใจขาดเลือด ischemic heart disease ihd',
      checked: state.hasIhd,
      render: () => (
        <div className="px-3.5 py-3 space-y-2.5">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              checked={state.hasIhd}
              className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
              id="cm-ihd"
              onChange={(e) => updateState('hasIhd', e.target.checked)}
              type="checkbox"
            />
            <span className="text-[13.5px] font-semibold text-[#241419] leading-snug">
              โรคเส้นเลือดหัวใจตีบ/อุดตัน (Ischemic heart disease: IHD){' '}
              <span className="font-normal text-[#664e56]">(กำลังเป็นอยู่/มีประวัติเคยเป็น)</span>
            </span>
          </label>
          {state.hasIhd && (
            <div className="pl-6">
              <ClinicalDisclosure
                tone="danger"
                summary={
                  <div className="space-y-1.5">
                    <div className="font-bold">
                      ผลประเมิน: COC(4) POP(3) DMPA(3) Implant(3) Cu-IUD(1)
                    </div>
                    <div className="font-semibold text-[#7D490D]">
                      แจ้งเตือน (เมื่อเลือก CAT 3): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                    </div>
                    <button
                      className="px-2.5 py-1 rounded-lg bg-[#8F1D1D] text-white text-[11.5px] font-bold cursor-pointer hover:bg-[#751616] transition-colors"
                      onClick={() => selectMethodAndGoStep6('COC')}
                      type="button"
                    >
                      ดูผลประเมิน COC (CAT 4)
                    </button>
                  </div>
                }
              >
                <div>
                  เหตุผล: ฮอร์โมนในยาคุมรวม กระตุ้นการแข็งตัวของเลือดและทำให้เลือดข้นแข็งตัวง่าย เพิ่มความเสี่ยงต่อการเกิด IHD ซ้ำสูงขึ้นอย่างมาก
                </div>
              </ClinicalDisclosure>
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'stroke',
      group: 'cardio',
      keywords: 'โรคหลอดเลือดสมองตีบ แตก stroke อัมพฤกษ์ อัมพาต',
      checked: state.hasStroke,
      render: () => (
        <div className="px-3.5 py-3 space-y-2.5">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              checked={state.hasStroke}
              className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
              onChange={(e) => updateState('hasStroke', e.target.checked)}
              type="checkbox"
            />
            <span className="text-[13.5px] font-semibold text-[#241419] leading-snug">
              โรคหลอดเลือดสมองตีบ/แตก (Stroke)
            </span>
          </label>
          {state.hasStroke && (
            <div className="pl-6">
              <ClinicalDisclosure
                tone="danger"
                summary={
                  <div className="space-y-1">
                    <div className="font-bold">
                      ผลประเมิน: COC(4) POP(3) DMPA(3) Implant(3) Cu-IUD(1)
                    </div>
                    <div className="font-semibold text-[#7D490D]">
                      แจ้งเตือน (CAT 3): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                    </div>
                  </div>
                }
              >
                <div>
                  เหตุผล: ฮอร์โมนในยาคุมรวมกระตุ้นการแข็งตัวของเลือดและทำให้เลือดข้นแข็งตัวง่าย เพิ่มความเสี่ยงต่อการเกิด Stroke ซ้ำสูงขึ้นอย่างมาก
                </div>
              </ClinicalDisclosure>
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'vhd',
      group: 'cardio',
      keywords: 'โรคลิ้นหัวใจ valvular heart disease vhd',
      checked: state.hasVhd,
      hasMissingSub: state.hasVhd && !state.vhdType,
      render: () => (
        <div
          className={`px-3.5 py-3 space-y-2.5 ${
            step4SubError && state.hasVhd && !state.vhdType ? 'bg-[#FDF3F3]' : ''
          }`}
          id="cm-vhd"
        >
          <label className="flex items-start justify-between gap-2.5 cursor-pointer">
            <div className="flex items-start gap-2.5">
              <input
                checked={state.hasVhd}
                className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
                onChange={(e) => {
                  const checked = e.target.checked;
                  setStep4SubError(false);
                  mutateState((prev) => ({
                    ...prev,
                    noComorbidities: checked ? false : prev.noComorbidities,
                    hasVhd: checked,
                    vhdType: checked ? prev.vhdType : '',
                  }));
                }}
                type="checkbox"
              />
              <div>
                <span className="text-[13.5px] font-semibold text-[#241419] block leading-snug">
                  โรคลิ้นหัวใจ (Valvular heart disease: VHD)
                </span>
                {state.hasVhd && (
                  <span className="text-[11.5px] text-[#9e2d50] font-medium">
                    (ถ้าเลือกข้อนี้ กรุณาเลือกข้อย่อยด้านล่างด้วย)
                  </span>
                )}
              </div>
            </div>
            {!state.hasVhd && (
              <span className="text-[11px] px-2 py-0.5 rounded bg-[#f7eef1] text-[#664e56] shrink-0">
                มีข้อย่อย
              </span>
            )}
          </label>
          {state.hasVhd && (
            <div className="pl-6 space-y-2 text-[12.5px]">
              <div className="space-y-1.5">
                {[
                  { val: 'uncomplicated' as const, l: 'ชนิดไม่มีภาวะแทรกซ้อน (Uncomplicated)' },
                  { val: 'complicated' as const, l: 'ชนิดมีภาวะแทรกซ้อน (Complicated)' },
                  { val: 'unknown' as const, l: 'ไม่ทราบชนิด' },
                ].map((v) => (
                  <label key={v.val} className="flex items-center gap-2 cursor-pointer">
                    <input
                      checked={state.vhdType === v.val}
                      className="w-4 h-4 accent-[#9e2d50]"
                      name="vhd-type"
                      onChange={() => {
                        setStep4SubError(false);
                        updateState('vhdType', v.val);
                      }}
                      type="radio"
                    />
                    <span>{v.l}</span>
                  </label>
                ))}
              </div>
              {!state.vhdType ? (
                <div className="p-2.5 rounded-xl bg-[#FDF3F3] border border-[#f0c7c7] text-[#8F1D1D] font-bold">
                  กรุณาเลือกข้อย่อยของโรคลิ้นหัวใจ (VHD) ก่อนดำเนินการต่อ
                </div>
              ) : state.vhdType === 'uncomplicated' ? (
                <ClinicalDisclosure
                  tone="safe"
                  summary={
                    <div className="font-bold">
                      ผลประเมิน: COC(2) POP(1) DMPA(1) Implant(1) Cu-IUD(1)
                    </div>
                  }
                />
              ) : state.vhdType === 'complicated' ? (
                <ClinicalDisclosure
                  tone="danger"
                  summary={
                    <div className="space-y-1.5">
                      <div className="font-bold">
                        ผลประเมิน: COC(4) POP(1) DMPA(1) Implant(1) Cu-IUD(2)
                      </div>
                      <button
                        className="px-2.5 py-1 rounded-lg bg-[#8F1D1D] text-white text-[11.5px] font-bold cursor-pointer hover:bg-[#751616] transition-colors"
                        onClick={() => selectMethodAndGoStep6('COC')}
                        type="button"
                      >
                        ดูผลประเมิน COC (CAT 4)
                      </button>
                    </div>
                  }
                >
                  <div>
                    เหตุผล: ฮอร์โมนในยาคุมรวม สามารถทำให้เกิดภาวะเลือดแข็งตัวง่ายซึ่งเป็นการเพิ่มความเสี่ยงซ้ำซ้อนจนอาจเป็นอันตรายถึงชีวิตได้
                  </div>
                </ClinicalDisclosure>
              ) : (
                <ClinicalDisclosure
                  tone="warning"
                  summary={
                    <div className="space-y-1">
                      <div className="font-bold">
                        ผลประเมิน: COC(3) POP(1) DMPA(1) Implant(1) Cu-IUD(2)
                      </div>
                      <div className="font-semibold text-[#9e2d50]">
                        แจ้งเตือน: ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                      </div>
                    </div>
                  }
                />
              )}
            </div>
          )}
        </div>
      ),
    },

    /* ===================== GROUP 2: METABOLIC ===================== */
    {
      id: 'dm',
      group: 'metabolic',
      keywords: 'เบาหวาน diabetes dm ไตเสื่อม จอตาเสื่อม เส้นประสาท neuropathy nephropathy retinopathy',
      checked: state.hasDiabetes,
      render: () => (
        <div className="px-3.5 py-3 space-y-2.5">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              checked={state.hasDiabetes}
              className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
              id="cm-dm"
              onChange={(e) => updateState('hasDiabetes', e.target.checked)}
              type="checkbox"
            />
            <span className="text-[13.5px] font-semibold text-[#241419] leading-snug">
              โรคเบาหวาน (DM)
            </span>
          </label>
          {state.hasDiabetes && (
            <div className="pl-6 space-y-2 text-[12.5px]">
              <div className="space-y-1.5">
                <label className="flex items-center flex-wrap gap-2 text-[#241419] opacity-90 cursor-not-allowed">
                  <input
                    checked={state.dmAgeOver35}
                    className="w-4 h-4 accent-[#9e2d50]"
                    disabled
                    readOnly
                    type="checkbox"
                  />
                  <span className="font-medium">อายุ ≥ 35 ปี</span>
                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#fff0f3] text-[#9e2d50] border border-[#f5cbd6] font-semibold">
                    ล็อกตามอายุหน้า 1
                  </span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {[
                    { k: 'dmOver20Years' as const, l: 'เป็นเบาหวานเกิน 20 ปี' },
                    {
                      k: 'dmVascularDisease' as const,
                      l: 'มีโรคร่วมหลอดเลือด (Vascular disease)',
                    },
                    { k: 'dmNephropathy' as const, l: 'ภาวะไตเสื่อม/ไตวาย (Nephropathy)' },
                    { k: 'dmRetinopathy' as const, l: 'ภาวะจอตาเสื่อม (Retinopathy)' },
                    {
                      k: 'dmNeuropathy' as const,
                      l: 'ภาวะเส้นประสาทเสื่อม/อักเสบ (Neuropathy)',
                    },
                  ].map((d) => (
                    <label key={d.k} className="flex items-center gap-2 cursor-pointer">
                      <input
                        checked={state[d.k]}
                        className="w-4 h-4 accent-[#9e2d50] shrink-0"
                        onChange={(e) => updateState(d.k, e.target.checked)}
                        type="checkbox"
                      />
                      <span>{d.l}</span>
                    </label>
                  ))}
                </div>
                <label
                  className={`flex items-center gap-2 pt-0.5 text-[#16563C] font-semibold ${
                    state.dmAgeOver35 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  <input
                    checked={state.dmNoComplications}
                    className="w-4 h-4 accent-[#16563C]"
                    disabled={state.dmAgeOver35}
                    onChange={(e) => {
                      if (e.target.checked) {
                        mutateState((prev) => ({
                          ...prev,
                          dmOver20Years: false,
                          dmVascularDisease: false,
                          dmNephropathy: false,
                          dmRetinopathy: false,
                          dmNeuropathy: false,
                          dmNoComplications: true,
                        }));
                      }
                    }}
                    type="checkbox"
                  />
                  <span>ไม่มีภาวะ/โรคร่วม</span>
                </label>
              </div>

              {!state.dmNoComplications ? (
                <ClinicalDisclosure
                  tone="danger"
                  summary={
                    <div className="space-y-1">
                      <div className="font-bold">
                        ผลประเมิน: COC(3/4) POP(2) DMPA(3) Implant(2) Cu-IUD(1)
                      </div>
                      <div className="font-semibold text-[#7D490D]">
                        แจ้งเตือน (CAT 3): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                      </div>
                    </div>
                  }
                >
                  <div>
                    เหตุผล: เนื่องจากฮอร์โมนในยาคุมจะไปเพิ่มความเสี่ยงต่อการเกิดอัมพฤกษ์ อัมพาต หัวใจวาย และลิ่มเลือดอุดตันตลอดจนซ้ำเติมภาวะหลอดเลือดที่เสื่อมอยู่แล้ว จึงอันตรายและไม่แนะนำให้ใช้
                  </div>
                  {state.dmOver20Years && (
                    <div>
                      เหตุผลเฉพาะประเด็น (เป็นเบาหวานเกิน 20 ปี): ถึงแม้ผู้รับบริการจะรู้สึกแข็งแรงดี หรือยังไม่เคยตรวจพบภาวะไตเสื่อม จอตาเสื่อม หรือชาปลายมือปลายเท้าก็ตาม แต่ในทางการแพทย์ ระยะเวลาการเป็นเบาหวานที่ยาวนานเกิน 20 ปี ส่งผลให้หลอดเลือดฝอยทั่วร่างกายผ่านการเสื่อมสภาพสะสมมาอย่างต่อเนื่องซึ่งจะเร่งให้เกิดภาวะแทรกซ้อนรุนแรงได้
                    </div>
                  )}
                </ClinicalDisclosure>
              ) : (
                <ClinicalDisclosure
                  tone="safe"
                  summary={
                    <div className="font-bold">
                      ผลประเมิน: COC(2) POP(2) DMPA(2) Implant(2) Cu-IUD(1)
                    </div>
                  }
                />
              )}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'dlp',
      group: 'metabolic',
      keywords: 'ไขมันในเลือดสูง dyslipidemia dlp cholesterol',
      checked: state.hasDyslipidemia,
      render: () => (
        <div className="px-3.5 py-3 space-y-2.5">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              checked={state.hasDyslipidemia}
              className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
              onChange={(e) => updateState('hasDyslipidemia', e.target.checked)}
              type="checkbox"
            />
            <span className="text-[13.5px] font-semibold text-[#241419] leading-snug">
              ภาวะไขมันในเลือดสูง
            </span>
          </label>
          {state.hasDyslipidemia && (
            <div className="pl-6 space-y-2 text-[12.5px]">
              <div className="space-y-1.5">
                <label className="flex items-center flex-wrap gap-2 text-[#241419] opacity-90 cursor-not-allowed">
                  <input
                    checked={state.dlpAgeOver35}
                    className="w-4 h-4 accent-[#9e2d50]"
                    disabled
                    readOnly
                    type="checkbox"
                  />
                  <span className="font-medium">อายุ ≥ 35 ปี (จากข้อด้านบน)</span>
                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#fff0f3] text-[#9e2d50] border border-[#f5cbd6] font-semibold">
                    ล็อกตามอายุหน้า 1
                  </span>
                </label>
                {[
                  { k: 'dlpDiabetes' as const, l: 'เบาหวาน (จากข้อด้านบน)' },
                  { k: 'dlpHypertension' as const, l: 'ความดันโลหิตสูง (จากข้อด้านบน)' },
                  { k: 'dlpSmoking' as const, l: 'สูบบุหรี่ (จากข้อด้านบน)' },
                ].map((dl) => (
                  <label key={dl.k} className="flex items-center gap-2 cursor-pointer">
                    <input
                      checked={state[dl.k]}
                      className="w-4 h-4 accent-[#9e2d50]"
                      onChange={(e) => updateState(dl.k, e.target.checked)}
                      type="checkbox"
                    />
                    <span>{dl.l}</span>
                  </label>
                ))}
                <label
                  className={`flex items-center gap-2 pt-0.5 text-[#16563C] font-semibold ${
                    state.dlpAgeOver35 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  <input
                    checked={state.dlpNoRiskFactors}
                    className="w-4 h-4 accent-[#16563C]"
                    disabled={state.dlpAgeOver35}
                    onChange={(e) => {
                      if (e.target.checked) {
                        mutateState((prev) => ({
                          ...prev,
                          dlpDiabetes: false,
                          dlpHypertension: false,
                          dlpSmoking: false,
                          dlpNoRiskFactors: true,
                        }));
                      }
                    }}
                    type="checkbox"
                  />
                  <span>ไม่มีภาวะ/โรคร่วม</span>
                </label>
              </div>
              {!state.dlpNoRiskFactors ? (
                <ClinicalDisclosure
                  tone="danger"
                  summary={
                    <div className="space-y-1">
                      <div className="font-bold">
                        ผลประเมิน: COC(3/4) POP(2) DMPA(3) Implant(2) Cu-IUD(1)
                      </div>
                      <div className="font-semibold text-[#7D490D]">
                        แจ้งเตือน (CAT 3): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                      </div>
                    </div>
                  }
                >
                  <div>
                    เหตุผล: ไขมันในเลือดสูง ส่งผลให้เกิดหลอดเลือดตีบ/อุดตันได้ง่ายอยู่แล้ว ฮอร์โมนในยาคุมจะไปกระตุ้นให้ไขมันในเลือดเพิ่มขึ้นเมื่อรวมกับปัจจัยเสี่ยงอื่นๆ จะทำให้เสี่ยงต่อการเกิดอัมพฤกษ์ อัมพาต หรือหัวใจวายเฉียบพลัน สูงกว่าคนทั่วไปหลายเท่าตัว
                  </div>
                </ClinicalDisclosure>
              ) : (
                <ClinicalDisclosure
                  tone="safe"
                  summary={
                    <div className="font-bold">
                      ผลประเมิน: COC(2) POP(2) DMPA(2) Implant(2) Cu-IUD(1)
                    </div>
                  }
                />
              )}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'ckd',
      group: 'metabolic',
      keywords: 'โรคไตเรื้อรัง ckd kidney renal',
      checked: state.hasCkd,
      render: () => (
        <div className="px-3.5 py-3 space-y-2.5">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              checked={state.hasCkd}
              className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
              onChange={(e) => updateState('hasCkd', e.target.checked)}
              type="checkbox"
            />
            <span className="text-[13.5px] font-semibold text-[#241419] leading-snug">
              โรคไตเรื้อรัง (CKD)
            </span>
          </label>
          {state.hasCkd && (
            <div className="pl-6">
              <ClinicalDisclosure
                tone="danger"
                summary={
                  <div className="font-bold">
                    ผลประเมิน: COC(3/4) POP(1/2) DMPA(1/2) Implant(1/2) Cu-IUD(1)
                  </div>
                }
              >
                <div>
                  เหตุผล: โรคไตเรื้อรังส่งผลให้หลอดเลือดเสื่อมและมีความดันโลหิตสูงอยู่แล้ว ฮอร์โมนในยาคุมรวมจะยิ่งทำให้ความดันโลหิตสูงขึ้น และกระตุ้นให้เลือดข้นแข็งตัวเป็นก้อนง่ายขึ้น เสี่ยงต่อลิ่มเลือดอุดตันซ้ำซ้อน
                </div>
              </ClinicalDisclosure>
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'thyroid',
      group: 'metabolic',
      keywords: 'โรคต่อมไทรอยด์ thyroid disorder simple goiter hyperthyroid hypothyroid',
      checked: state.hasThyroidDisorder,
      render: () => (
        <div className="px-3.5 py-3 space-y-2.5">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              checked={state.hasThyroidDisorder}
              className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
              id="cm-thyroid"
              onChange={(e) => updateState('hasThyroidDisorder', e.target.checked)}
              type="checkbox"
            />
            <span className="text-[13.5px] font-semibold text-[#241419] leading-snug">
              โรคต่อมไทรอยด์ (Thyroid disorder){' '}
              <span className="font-normal text-[#664e56]">
                (simple goiter/hyperthyroid/hypothyroid)
              </span>
            </span>
          </label>
          {state.hasThyroidDisorder && (
            <div className="pl-6">
              <ClinicalDisclosure
                tone="safe"
                summary={
                  <div className="font-bold">
                    ผลประเมิน: COC(1) POP(1) DMPA(1) Implant(1) Cu-IUD(1)
                  </div>
                }
              />
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'thalassemia',
      group: 'metabolic',
      keywords: 'โรคเลือดจางธาลัสซีเมีย thalassemia ซีด โลหิตจาง',
      checked: state.hasThalassemia,
      render: () => (
        <div className="px-3.5 py-3 space-y-2.5">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              checked={state.hasThalassemia}
              className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
              id="cm-thalassemia"
              onChange={(e) => updateState('hasThalassemia', e.target.checked)}
              type="checkbox"
            />
            <span className="text-[13.5px] font-semibold text-[#241419] leading-snug">
              โรคเลือดจางธาลัสซีเมีย (Thalassemia)
            </span>
          </label>
          {state.hasThalassemia && (
            <div className="pl-6">
              <ClinicalDisclosure
                tone="info"
                detailLabel="ดูหมายเหตุ (Cu-IUD Cat 2)"
                summary={
                  <div className="font-bold">
                    ผลประเมิน: COC(1) POP(1) DMPA(1) Implant(1) Cu-IUD(2)
                  </div>
                }
              >
                <div>
                  หมายเหตุ (Cu-IUD Cat 2): ห่วงอนามัยทองแดงอาจทำให้ประจำเดือนมามากขึ้น ควรติดตามอาการซีดเป็นระยะ
                </div>
              </ClinicalDisclosure>
            </div>
          )}
        </div>
      ),
    },

    /* ===================== GROUP 3: HEPATIC & BREAST ===================== */
    {
      id: 'hepatitis',
      group: 'hepatic_breast',
      keywords: 'พาหะไวรัสตับอักเสบ ตับอักเสบเรื้อรัง hepatitis viral',
      checked: state.hasViralHepatitisCarrier,
      render: () => (
        <div className="px-3.5 py-3 space-y-2.5">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              checked={state.hasViralHepatitisCarrier}
              className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
              onChange={(e) => updateState('hasViralHepatitisCarrier', e.target.checked)}
              type="checkbox"
            />
            <span className="text-[13.5px] font-semibold text-[#241419] leading-snug">
              พาหะไวรัสตับอักเสบ / ตับอักเสบเรื้อรังจากไวรัส
            </span>
          </label>
          {state.hasViralHepatitisCarrier && (
            <div className="pl-6">
              <ClinicalDisclosure
                tone="safe"
                summary={
                  <div className="font-bold">
                    ผลประเมิน: COC(1) POP(1) DMPA(1) Implant(1) Cu-IUD(1)
                  </div>
                }
              />
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'cirrhosis',
      group: 'hepatic_breast',
      keywords: 'โรคตับแข็ง cirrhosis mild compensated severe decompensated',
      checked: state.hasCirrhosis,
      hasMissingSub: state.hasCirrhosis && !state.cirrhosisSeverity,
      render: () => (
        <div
          className={`px-3.5 py-3 space-y-2.5 ${
            step4SubError && state.hasCirrhosis && !state.cirrhosisSeverity ? 'bg-[#FDF3F3]' : ''
          }`}
          id="cm-cirrhosis"
        >
          <label className="flex items-start justify-between gap-2.5 cursor-pointer">
            <div className="flex items-start gap-2.5">
              <input
                checked={state.hasCirrhosis}
                className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
                onChange={(e) => {
                  const checked = e.target.checked;
                  setStep4SubError(false);
                  mutateState((prev) => ({
                    ...prev,
                    noComorbidities: checked ? false : prev.noComorbidities,
                    hasCirrhosis: checked,
                    cirrhosisSeverity: checked ? prev.cirrhosisSeverity : '',
                  }));
                }}
                type="checkbox"
              />
              <div>
                <span className="text-[13.5px] font-semibold text-[#241419] block leading-snug">
                  โรคตับแข็ง (Cirrhosis)
                </span>
                {state.hasCirrhosis && (
                  <span className="text-[11.5px] text-[#9e2d50] font-medium">
                    (ถ้าเลือกข้อนี้ กรุณาเลือกข้อย่อยด้านล่างด้วย)
                  </span>
                )}
              </div>
            </div>
            {!state.hasCirrhosis && (
              <span className="text-[11px] px-2 py-0.5 rounded bg-[#f7eef1] text-[#664e56] shrink-0">
                มีข้อย่อย
              </span>
            )}
          </label>
          {state.hasCirrhosis && (
            <div className="pl-6 space-y-2 text-[12.5px]">
              <div className="space-y-1.5">
                {[
                  { val: 'mild_compensated' as const, l: 'Mild (Compensated)' },
                  { val: 'severe_decompensated' as const, l: 'Severe (Decompensated)' },
                  { val: 'unknown' as const, l: 'ไม่ทราบ' },
                ].map((c) => (
                  <label key={c.val} className="flex items-center gap-2 cursor-pointer">
                    <input
                      checked={state.cirrhosisSeverity === c.val}
                      className="w-4 h-4 accent-[#9e2d50]"
                      name="cirr-sev"
                      onChange={() => {
                        setStep4SubError(false);
                        updateState('cirrhosisSeverity', c.val);
                      }}
                      type="radio"
                    />
                    <span>{c.l}</span>
                  </label>
                ))}
              </div>
              {!state.cirrhosisSeverity ? (
                <div className="p-2.5 rounded-xl bg-[#FDF3F3] border border-[#f0c7c7] text-[#8F1D1D] font-bold">
                  กรุณาเลือกข้อย่อยของโรคตับแข็งก่อนดำเนินการต่อ
                </div>
              ) : state.cirrhosisSeverity === 'mild_compensated' ? (
                <ClinicalDisclosure
                  tone="safe"
                  summary={
                    <div className="font-bold">
                      ผลประเมิน: COC(1) POP(1) DMPA(1) Implant(1) Cu-IUD(1)
                    </div>
                  }
                />
              ) : state.cirrhosisSeverity === 'severe_decompensated' ? (
                <ClinicalDisclosure
                  tone="danger"
                  summary={
                    <div className="space-y-1">
                      <div className="font-bold">
                        ผลประเมิน: COC(4) POP(3) DMPA(3) Implant(3) Cu-IUD(1)
                      </div>
                      <div className="font-semibold text-[#7D490D]">
                        แจ้งเตือน (CAT 3): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                      </div>
                    </div>
                  }
                >
                  <div>
                    เหตุผล: เซลล์ตับเสียสภาพอย่างรุนแรง ไม่สามารถขจัดฮอร์โมนในยาคุมได้ ทำให้ฮอร์โมนคั่ง ส่งผลเสียต่อร่างกาย และฮอร์โมนยังไปซ้ำเติมกระบวนการสร้างโปรตีนและการแข็งตัวของเลือดที่ตับสร้างอยู่แล้วให้แย่ลง
                  </div>
                </ClinicalDisclosure>
              ) : (
                <ClinicalDisclosure
                  tone="warning"
                  summary={
                    <div className="font-bold">
                      แจ้งเตือน: ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult) เพื่อพิจารณาภาวะตับแข็งและเลือกวิธีการที่เหมาะสม
                    </div>
                  }
                />
              )}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'gallbladder',
      group: 'hepatic_breast',
      keywords: 'โรคนิ่วในถุงน้ำดี gall bladder stone cholecystectomy',
      checked: state.hasGallbladderStone,
      hasMissingSub: state.hasGallbladderStone && !state.gallbladderStoneType,
      render: () => (
        <div
          className={`px-3.5 py-3 space-y-2.5 ${
            step4SubError && state.hasGallbladderStone && !state.gallbladderStoneType
              ? 'bg-[#FDF3F3]'
              : ''
          }`}
          id="cm-gallbladder"
        >
          <label className="flex items-start justify-between gap-2.5 cursor-pointer">
            <div className="flex items-start gap-2.5">
              <input
                checked={state.hasGallbladderStone}
                className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
                onChange={(e) => {
                  const checked = e.target.checked;
                  setStep4SubError(false);
                  mutateState((prev) => ({
                    ...prev,
                    noComorbidities: checked ? false : prev.noComorbidities,
                    hasGallbladderStone: checked,
                    gallbladderStoneType: checked ? prev.gallbladderStoneType : '',
                  }));
                }}
                type="checkbox"
              />
              <div>
                <span className="text-[13.5px] font-semibold text-[#241419] block leading-snug">
                  โรคนิ่วในถุงน้ำดี (Gall bladder stone)
                </span>
                {state.hasGallbladderStone && (
                  <span className="text-[11.5px] text-[#9e2d50] font-medium">
                    (ถ้าเลือกข้อนี้ กรุณาเลือกข้อย่อยด้านล่างด้วย)
                  </span>
                )}
              </div>
            </div>
            {!state.hasGallbladderStone && (
              <span className="text-[11px] px-2 py-0.5 rounded bg-[#f7eef1] text-[#664e56] shrink-0">
                มีข้อย่อย
              </span>
            )}
          </label>
          {state.hasGallbladderStone && (
            <div className="pl-6 space-y-2 text-[12.5px]">
              <div className="space-y-1.5">
                {[
                  {
                    val: 'medically_treated' as const,
                    l: 'รักษาด้วยยา/ยังไม่ได้ผ่าตัดถุงน้ำดี (Medically treated)',
                  },
                  {
                    val: 'cholecystectomy' as const,
                    l: 'รักษาด้วยการผ่าตัดถุงน้ำดี (Cholecystectomy)',
                  },
                  { val: 'unknown' as const, l: 'ไม่ทราบ' },
                ].map((gb) => (
                  <label key={gb.val} className="flex items-center gap-2 cursor-pointer">
                    <input
                      checked={state.gallbladderStoneType === gb.val}
                      className="w-4 h-4 accent-[#9e2d50]"
                      name="gb-type"
                      onChange={() => {
                        setStep4SubError(false);
                        updateState('gallbladderStoneType', gb.val);
                      }}
                      type="radio"
                    />
                    <span>{gb.l}</span>
                  </label>
                ))}
              </div>
              {!state.gallbladderStoneType ? (
                <div className="p-2.5 rounded-xl bg-[#FDF3F3] border border-[#f0c7c7] text-[#8F1D1D] font-bold">
                  กรุณาเลือกข้อย่อยของโรคนิ่วในถุงน้ำดีก่อนดำเนินการต่อ
                </div>
              ) : state.gallbladderStoneType === 'medically_treated' ? (
                <ClinicalDisclosure
                  tone="warning"
                  summary={
                    <div className="space-y-1">
                      <div className="font-bold">
                        ผลประเมิน: COC(3) POP(2) DMPA(2) Implant(2) Cu-IUD(1)
                      </div>
                      <div className="font-semibold text-[#9e2d50]">
                        แจ้งเตือน (CAT 3): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                      </div>
                    </div>
                  }
                />
              ) : state.gallbladderStoneType === 'cholecystectomy' ? (
                <ClinicalDisclosure
                  tone="safe"
                  summary={
                    <div className="font-bold">
                      ผลประเมิน: COC(2) POP(2) DMPA(2) Implant(2) Cu-IUD(1)
                    </div>
                  }
                />
              ) : (
                <ClinicalDisclosure
                  tone="warning"
                  summary={
                    <div className="space-y-1">
                      <div className="font-bold">
                        ผลประเมิน: COC(3) POP(2) DMPA(2) Implant(2) Cu-IUD(1)
                      </div>
                      <div className="font-semibold text-[#9e2d50]">
                        แจ้งเตือน: ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                      </div>
                    </div>
                  }
                />
              )}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'breast',
      group: 'hepatic_breast',
      keywords: 'โรคก้อนเนื้อที่เต้านม มะเร็งเต้านม breast mass benign cancer',
      checked: state.hasBreastDisease,
      hasMissingSub: state.hasBreastDisease && !state.breastDiseaseType,
      render: () => (
        <div
          className={`px-3.5 py-3 space-y-2.5 ${
            step4SubError && state.hasBreastDisease && !state.breastDiseaseType
              ? 'bg-[#FDF3F3]'
              : ''
          }`}
          id="cm-breast"
        >
          <label className="flex items-start justify-between gap-2.5 cursor-pointer">
            <div className="flex items-start gap-2.5">
              <input
                checked={state.hasBreastDisease}
                className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
                onChange={(e) => {
                  const checked = e.target.checked;
                  setStep4SubError(false);
                  mutateState((prev) => ({
                    ...prev,
                    noComorbidities: checked ? false : prev.noComorbidities,
                    hasBreastDisease: checked,
                    breastDiseaseType: checked ? prev.breastDiseaseType : '',
                  }));
                }}
                type="checkbox"
              />
              <div>
                <span className="text-[13.5px] font-semibold text-[#241419] block leading-snug">
                  โรคก้อนเนื้อที่เต้านม
                </span>
                {state.hasBreastDisease && (
                  <span className="text-[11.5px] text-[#9e2d50] font-medium">
                    (ถ้าเลือกข้อนี้ กรุณาเลือกข้อย่อยด้านล่างด้วย)
                  </span>
                )}
              </div>
            </div>
            {!state.hasBreastDisease && (
              <span className="text-[11px] px-2 py-0.5 rounded bg-[#f7eef1] text-[#664e56] shrink-0">
                มีข้อย่อย
              </span>
            )}
          </label>
          {state.hasBreastDisease && (
            <div className="pl-6 space-y-2 text-[12.5px]">
              <div className="space-y-1.5">
                {[
                  {
                    val: 'undiagnosed_mass' as const,
                    l: 'ก้อนเนื้อที่ยังไม่ได้รับการวินิจฉัย',
                  },
                  {
                    val: 'benign' as const,
                    l: 'ก้อนเต้านมที่ไม่ใช่เนื้อร้าย/มะเร็ง',
                  },
                  { val: 'cancer' as const, l: 'มะเร็งเต้านม' },
                ].map((b) => (
                  <label key={b.val} className="flex items-center gap-2 cursor-pointer">
                    <input
                      checked={state.breastDiseaseType === b.val}
                      className="w-4 h-4 accent-[#9e2d50]"
                      name="breast-type"
                      onChange={() => {
                        setStep4SubError(false);
                        updateState('breastDiseaseType', b.val);
                      }}
                      type="radio"
                    />
                    <span>{b.l}</span>
                  </label>
                ))}
              </div>
              {!state.breastDiseaseType ? (
                <div className="p-2.5 rounded-xl bg-[#FDF3F3] border border-[#f0c7c7] text-[#8F1D1D] font-bold">
                  กรุณาเลือกข้อย่อยของโรคก้อนเนื้อที่เต้านมก่อนดำเนินการต่อ
                </div>
              ) : state.breastDiseaseType === 'undiagnosed_mass' ? (
                <ClinicalDisclosure
                  tone="safe"
                  summary={
                    <div className="font-bold">
                      ผลประเมิน: COC(2) POP(2) DMPA(2) Implant(2) Cu-IUD(1)
                    </div>
                  }
                />
              ) : state.breastDiseaseType === 'benign' ? (
                <ClinicalDisclosure
                  tone="safe"
                  summary={
                    <div className="font-bold">
                      ผลประเมิน: COC(1) POP(1) DMPA(1) Implant(1) Cu-IUD(1)
                    </div>
                  }
                />
              ) : (
                <ClinicalDisclosure
                  tone="danger"
                  summary={
                    <div className="font-bold">
                      ผลประเมิน: COC(4) POP(4) DMPA(4) Implant(4) Cu-IUD(1)
                    </div>
                  }
                >
                  <div>
                    เหตุผล: ฮอร์โมนที่มีอยู่ในยาคุมทุกชนิดทั้งยากิน ยาฉีด และยาฝัง เป็นตัวเร่งการเจริญเติบโตของเซลล์มะเร็งเต้านมได้
                  </div>
                </ClinicalDisclosure>
              )}
            </div>
          )}
        </div>
      ),
    },

    /* ===================== GROUP 4: NEURO, IMMUNE & MEDS ===================== */
    {
      id: 'migraine',
      group: 'neuro_meds',
      keywords: 'ปวดศีรษะไมเกรน migraine aura ออร่า',
      checked: state.hasMigraine,
      render: () => (
        <div className="px-3.5 py-3 space-y-2.5">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              checked={state.hasMigraine}
              className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
              onChange={(e) => updateState('hasMigraine', e.target.checked)}
              type="checkbox"
            />
            <span className="text-[13.5px] font-semibold text-[#241419] leading-snug">
              ปวดศีรษะไมเกรน (Migraine)
            </span>
          </label>
          {state.hasMigraine && (
            <div className="pl-6 space-y-2 text-[12.5px]">
              <div className="space-y-1.5">
                {[
                  { val: 'with_aura' as const, l: 'มีออร่า (Aura)', lockedOut: false },
                  {
                    val: 'without_aura_lt_35' as const,
                    l: 'ไม่มีออร่า + อายุ < 35 ปี',
                    lockedOut: age >= 35,
                  },
                  {
                    val: 'without_aura_gte_35' as const,
                    l: 'ไม่มีออร่า + อายุ ≥ 35 ปี',
                    lockedOut: age < 35,
                  },
                ].map((m) => (
                  <label
                    key={m.val}
                    className={`flex items-center flex-wrap gap-2 ${
                      m.lockedOut ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
                    }`}
                  >
                    <input
                      checked={state.migraineType === m.val}
                      className="w-4 h-4 accent-[#9e2d50]"
                      disabled={m.lockedOut}
                      name="mig-type"
                      onChange={() => updateState('migraineType', m.val)}
                      type="radio"
                    />
                    <span>{m.l}</span>
                    {m.val !== 'with_aura' && !m.lockedOut && (
                      <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#fff0f3] text-[#9e2d50] border border-[#f5cbd6] font-semibold">
                        ล็อกตามอายุหน้า 1 ({age} ปี)
                      </span>
                    )}
                  </label>
                ))}
              </div>
              {state.migraineType === 'with_aura' ? (
                <ClinicalDisclosure
                  tone="danger"
                  summary={
                    <div className="space-y-1">
                      <div className="font-bold">
                        ผลประเมิน: COC(4) POP(3) DMPA(3) Implant(3) Cu-IUD(1)
                      </div>
                      <div className="font-semibold text-[#7D490D]">
                        แจ้งเตือน (CAT 3): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                      </div>
                    </div>
                  }
                >
                  <div>
                    เหตุผล: อาการ Aura (เช่น ตาพร่ามัว เห็นแสงวูบวาบ ซิกแซก หรือชาตามมือ/หน้าก่อนปวดหัว) เกิดจากภาวะหลอดเลือดในสมองหดเกร็งชั่วคราว ผลของฮอร์โมนในยาคุมรวมจะทำให้เลือดข้นแข็งตัวง่ายขึ้น เมื่อนำมารวมกับภาวะหลอดเลือดสมองที่หดเกร็งอยู่แล้ว จะเกิดความเสี่ยงทำให้เกิดอัมพฤกษ์/อัมพาตจากเส้นเลือดสมองตีบอุดตัน (Ischemic Stroke) สูงขึ้นอย่างมาก
                  </div>
                </ClinicalDisclosure>
              ) : state.migraineType === 'without_aura_lt_35' ? (
                <ClinicalDisclosure
                  tone="warning"
                  summary={
                    <div className="space-y-1">
                      <div className="font-bold">
                        ผลประเมิน: COC(3) POP(2) DMPA(2) Implant(2) Cu-IUD(1)
                      </div>
                      <div className="font-semibold text-[#9e2d50]">
                        แจ้งเตือน (CAT 3): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                      </div>
                    </div>
                  }
                />
              ) : (
                <ClinicalDisclosure
                  tone="danger"
                  summary={
                    <div className="font-bold">
                      ผลประเมิน: COC(4) POP(2) DMPA(2) Implant(2) Cu-IUD(1)
                    </div>
                  }
                >
                  <div>
                    เหตุผล: เนื่องจากความเสื่อมของหลอดเลือดตามอายุที่มากขึ้นร่วมกับผลของฮอร์โมนในยาคุมจะเพิ่มความเสี่ยงต่อเส้นเลือดสมองตีบมากขึ้น
                  </div>
                </ClinicalDisclosure>
              )}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'sle',
      group: 'neuro_meds',
      keywords: 'โรคพุ่มพวง sle lupus ภูมิคุ้มกัน',
      checked: state.hasSle,
      render: () => (
        <div className="px-3.5 py-3 space-y-2.5">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              checked={state.hasSle}
              className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
              onChange={(e) => updateState('hasSle', e.target.checked)}
              type="checkbox"
            />
            <span className="text-[13.5px] font-semibold text-[#241419] leading-snug">
              โรคพุ่มพวง (SLE)
            </span>
          </label>
          {state.hasSle && (
            <div className="pl-6">
              <ClinicalDisclosure
                tone="danger"
                summary={
                  <div className="space-y-1">
                    <div className="font-bold">
                      ผลประเมิน: COC(4) POP(3) DMPA(3) Implant(3) Cu-IUD(1)
                    </div>
                    <div className="font-semibold text-[#7D490D]">
                      แจ้งเตือน (CAT 3): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                    </div>
                  </div>
                }
              >
                <div>
                  เพิ่มเติม: เนื่องจากโรค SLE มีภาวะ/เงื่อนไขที่ต้องพิจารณาหลายประการ จึงตั้งเงื่อนไขที่รุนแรงที่สุดที่อาจจะเกิดขึ้นไว้เป็นอันดับแรก
                </div>
                <div>
                  เหตุผล: ผู้ป่วย SLE ส่วนใหญ่มีสารสร้างลิ่มเลือดอุดตันในร่างกายอยู่แล้ว ฮอร์โมนในยาคุมรวมจะไปกระตุ้นให้เลือดข้นและแข็งตัวง่ายขึ้น เสี่ยงต่อการเกิดเส้นเลือดสมองตีบ (อัมพฤกษ์/อัมพาต) หรือลิ่มเลือดอุดตันในปอด นอกจากนั้นฮอร์โมนยังมีฤทธิ์กระตุ้นระบบภูมิคุ้มกันที่ผิดปกติ อาจส่งผลให้อาการของโรคพุ่มพวงกำเริบรุนแรงขึ้น หรือทำให้ไตอักเสบแย่ลง
                </div>
              </ClinicalDisclosure>
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'epilepsy',
      group: 'neuro_meds',
      keywords:
        'โรคลมชัก ยากันชัก epilepsy phenytoin carbamazepine barbiturate primidone topiramate oxcarbazepine',
      checked: state.hasEpilepsy,
      hasMissingSub: state.hasEpilepsy && !state.epilepsyDrugType,
      render: () => (
        <div
          className={`px-3.5 py-3 space-y-2.5 ${
            step4SubError && state.hasEpilepsy && !state.epilepsyDrugType ? 'bg-[#FDF3F3]' : ''
          }`}
          id="cm-epi"
        >
          <label className="flex items-start justify-between gap-2.5 cursor-pointer">
            <div className="flex items-start gap-2.5">
              <input
                checked={state.hasEpilepsy}
                className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
                onChange={(e) => {
                  const checked = e.target.checked;
                  setStep4SubError(false);
                  mutateState((prev) => ({
                    ...prev,
                    noComorbidities: checked ? false : prev.noComorbidities,
                    hasEpilepsy: checked,
                    epilepsyDrugType: checked ? prev.epilepsyDrugType : '',
                  }));
                }}
                type="checkbox"
              />
              <div>
                <span className="text-[13.5px] font-semibold text-[#241419] block leading-snug">
                  โรคลมชัก : ระบุยาที่ทานเพื่อป้องกันชัก
                </span>
                {state.hasEpilepsy && (
                  <span className="text-[11.5px] text-[#9e2d50] font-medium">
                    (ถ้าเลือกข้อนี้ กรุณาระบุกลุ่มยากันชักด้านล่างด้วย)
                  </span>
                )}
              </div>
            </div>
            {!state.hasEpilepsy && (
              <span className="text-[11px] px-2 py-0.5 rounded bg-[#f7eef1] text-[#664e56] shrink-0">
                มีข้อย่อย
              </span>
            )}
          </label>
          {state.hasEpilepsy && (
            <div className="pl-6 space-y-2 text-[12.5px]">
              <div className="space-y-1.5">
                {[
                  {
                    val: 'enzyme_inducer' as const,
                    l: 'Phenytoin / Carbamazepine / Barbiturate / Primidone / Topiramate / Oxcarbazepine',
                  },
                  { val: 'other_drugs' as const, l: 'ยาอื่นๆ ที่ไม่ใช่ข้อด้านบน' },
                  { val: 'unknown' as const, l: 'ไม่ทราบ' },
                ].map((ep) => (
                  <label key={ep.val} className="flex items-start gap-2 cursor-pointer">
                    <input
                      checked={state.epilepsyDrugType === ep.val}
                      className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
                      name="epi-type"
                      onChange={() => {
                        setStep4SubError(false);
                        updateState('epilepsyDrugType', ep.val);
                      }}
                      type="radio"
                    />
                    <span>{ep.l}</span>
                  </label>
                ))}
              </div>
              {!state.epilepsyDrugType ? (
                <div className="p-2.5 rounded-xl bg-[#FDF3F3] border border-[#f0c7c7] text-[#8F1D1D] font-bold">
                  กรุณาระบุกลุ่มยากันชักของโรคลมชักก่อนดำเนินการต่อ
                </div>
              ) : state.epilepsyDrugType === 'enzyme_inducer' ? (
                <ClinicalDisclosure
                  tone="warning"
                  summary={
                    <div className="space-y-1">
                      <div className="font-bold">
                        ผลประเมิน: COC(3) POP(3) DMPA(1) Implant(2) Cu-IUD(1)
                      </div>
                      <div className="font-semibold text-[#9e2d50]">
                        แจ้งเตือน (CAT 3): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                      </div>
                    </div>
                  }
                >
                  <div>
                    เหตุผล: ยากันชักข้างต้นจะไปลดฤทธิ์ของยาคุมกำเนิด ทำให้มีความเสี่ยงในการตั้งครรภ์
                  </div>
                </ClinicalDisclosure>
              ) : state.epilepsyDrugType === 'other_drugs' ? (
                <ClinicalDisclosure
                  tone="safe"
                  summary={
                    <div className="font-bold">
                      ผลประเมิน: COC(1) POP(1) DMPA(1) Implant(1) Cu-IUD(1)
                    </div>
                  }
                />
              ) : (
                <ClinicalDisclosure
                  tone="warning"
                  summary={
                    <div className="font-bold">
                      แจ้งเตือน: ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult) เพื่อพิจารณาเรื่องยากันชักและเลือกวิธีการคุมกำเนิดที่เหมาะสม
                    </div>
                  }
                />
              )}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'rifampicin',
      group: 'neuro_meds',
      keywords: 'ยารักษาวัณโรค rifampicin tb วัณโรค',
      checked: state.hasRifampicin,
      render: () => (
        <div className="px-3.5 py-3 space-y-2.5">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              checked={state.hasRifampicin}
              className="w-4 h-4 mt-0.5 accent-[#9e2d50] shrink-0"
              id="cm-rif"
              onChange={(e) => updateState('hasRifampicin', e.target.checked)}
              type="checkbox"
            />
            <span className="text-[13.5px] font-semibold text-[#241419] leading-snug">
              ยารักษาวัณโรค Rifampicin
            </span>
          </label>
          {state.hasRifampicin && (
            <div className="pl-6">
              <ClinicalDisclosure
                tone="warning"
                summary={
                  <div className="space-y-1">
                    <div className="font-bold">
                      ผลประเมิน: COC(3) POP(3) DMPA(1) Implant(2) Cu-IUD(1)
                    </div>
                    <div className="font-semibold text-[#9e2d50]">
                      แจ้งเตือน (CAT 3): ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)
                    </div>
                  </div>
                }
              >
                <div>
                  เหตุผล: ยา Rifampicin เร่งการสลายฮอร์โมนของยาคุมในเลือดอย่างรวดเร็ว ส่งผลให้ประสิทธิภาพการคุมกำเนิดลดลงอย่างมากจนเสี่ยงต่อการตั้งครรภ์ไม่พึงประสงค์ได้
                </div>
              </ClinicalDisclosure>
            </div>
          )}
        </div>
      ),
    },
  ];

  const totalSelectedCount = useMemo(
    () => diseases.filter((d) => d.checked).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state]
  );

  const filteredDiseases = isSearching
    ? diseases.filter((d) => d.keywords.toLowerCase().includes(normalizedQuery))
    : diseases;

  return (
    <section className="step-panel flex flex-col gap-4" id="step-panel-4">
      <div className="bg-white rounded-2xl border border-[#ebd9df] p-4 sm:p-5 flex flex-col gap-4">
        {/* Step Header */}
        <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#f2e4e9]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#fff0f3] text-[#9e2d50] flex items-center justify-center font-bold text-[15px] border border-[#f5cbd6] shrink-0">
              4
            </div>
            <div>
              <h2 className="text-[17px] font-bold text-[#241419] leading-snug">
                โรคประจำตัวและการใช้ยา
              </h2>
              <p className="text-[12.5px] text-[#664e56] mt-0.5">
                ตรวจผลกระทบต่อระดับฮอร์โมนและข้อห้ามใช้
              </p>
            </div>
          </div>
          {totalSelectedCount > 0 && (
            <span className="px-2.5 py-1 rounded-full text-[11.5px] font-bold bg-[#fff0f3] text-[#9e2d50] border border-[#f5cbd6] shrink-0 tabular-nums">
              เลือกแล้ว {totalSelectedCount} โรค
            </span>
          )}
        </div>

        {/* ไม่มีโรคประจำตัว */}
        <label
          className={`flex items-start gap-3 p-3.5 rounded-xl border transition-colors cursor-pointer ${
            state.noComorbidities
              ? 'border-[#16563C] bg-[#F2F8F5]'
              : 'border-[#ebd9df] bg-[#fcf8f9] hover:bg-[#fff5f7]'
          }`}
        >
          <input
            checked={state.noComorbidities}
            className="w-4 h-4 mt-0.5 accent-[#16563C] shrink-0"
            onChange={(e) => {
              const checked = e.target.checked;
              updateState('noComorbidities', checked);
              if (checked) {
                setTimeout(() => {
                  document
                    .getElementById('allergy-section')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 50);
              }
            }}
            type="checkbox"
          />
          <div>
            <strong className="text-[13.5px] text-[#241419] block">ไม่มีโรคประจำตัว</strong>
            <span className="text-[12px] text-[#664e56]">
              หากเลือกข้อนี้ ระบบจะล้างโรคประจำตัวและข้ามไปที่ประวัติแพ้ยาด้านล่าง
            </span>
          </div>
        </label>

        {/* Search & Expand/Collapse Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative flex-1">
            <MaterialIcon
              name="search"
              className="w-4 h-4 text-[#897175] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาโรคหรือยา เช่น เบาหวาน, ไมเกรน, ตับแข็ง, Rifampicin..."
              aria-label="ค้นหาโรคประจำตัวหรือยา"
              className="w-full h-10 pl-9 pr-8 rounded-xl border border-[#dcbfc4] bg-white text-[13px] text-[#241419] placeholder:text-[#897175] focus:outline-none focus:ring-2 focus:ring-[#9e2d50]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="ล้างคำค้นหา"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md text-[#765660] hover:bg-[#fff0f3] flex items-center justify-center cursor-pointer"
              >
                <MaterialIcon name="close" className="w-4 h-4" />
              </button>
            )}
          </div>
          {!isSearching && (
            <button
              type="button"
              onClick={toggleAllGroups}
              className="h-10 px-3 rounded-xl border border-[#ebd9df] bg-[#fcf8f9] hover:bg-[#fff0f3] text-[#765660] hover:text-[#9e2d50] text-[12px] font-semibold transition-colors shrink-0 cursor-pointer"
            >
              {allOpen ? 'ยุบทุกหมวด' : 'ขยายทุกหมวด'}
            </button>
          )}
        </div>

        {/* Categorized Disease Accordions (or Flat Search Results) */}
        {isSearching ? (
          filteredDiseases.length > 0 ? (
            <div className="rounded-xl border border-[#ebd9df] bg-white divide-y divide-[#f2e4e9] overflow-hidden">
              {filteredDiseases.map((d) => (
                <React.Fragment key={d.id}>{d.render()}</React.Fragment>
              ))}
            </div>
          ) : (
            <div className="p-5 rounded-xl border border-[#ebd9df] bg-[#fcf8f9] text-center space-y-2">
              <p className="text-[13px] text-[#664e56]">
                ไม่พบรายการโรคหรือยาที่ตรงกับ &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[12.5px] font-bold text-[#9e2d50] hover:underline cursor-pointer"
              >
                แสดงรายการทั้งหมดตามหมวดหมู่
              </button>
            </div>
          )
        ) : (
          <div className="space-y-2.5">
            {GROUP_META.map((group) => {
              const items = diseases.filter((d) => d.group === group.key);
              const selectedInGroup = items.filter((d) => d.checked).length;
              const hasValidationErr =
                step4SubError && items.some((d) => d.hasMissingSub);
              const isOpen = openGroups[group.key] || selectedInGroup > 0 || hasValidationErr;

              return (
                <AccordionSection
                  key={group.key}
                  title={group.title}
                  subtitle={group.subtitle}
                  open={isOpen}
                  onToggle={() => toggleGroup(group.key)}
                  badge={
                    selectedInGroup > 0 ? (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                          hasValidationErr
                            ? 'bg-[#FCEAEA] text-[#8F1D1D] border border-[#efc4c4]'
                            : 'bg-[#fff0f3] text-[#9e2d50] border border-[#f5cbd6]'
                        }`}
                      >
                        {hasValidationErr ? 'กรุณาเลือกข้อย่อย' : `เลือก ${selectedInGroup}`}
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#897175] tabular-nums">
                        {items.length} โรค
                      </span>
                    )
                  }
                >
                  <div className="divide-y divide-[#f2e4e9]">
                    {items.map((d) => (
                      <React.Fragment key={d.id}>{d.render()}</React.Fragment>
                    ))}
                  </div>
                </AccordionSection>
              );
            })}
          </div>
        )}

        {/* โรคประจำตัวอื่นๆ + ประวัติการแพ้ยา (Clean single divided block) */}
        <div className="rounded-xl border border-[#ebd9df] bg-white divide-y divide-[#f2e4e9]">
          <div className="p-3.5 space-y-1.5">
            <label className="block text-[13px] font-semibold text-[#241419]" htmlFor="input-other-diseases">
              โรคประจำตัวอื่นๆ (ระบุ):
            </label>
            <input
              id="input-other-diseases"
              className="w-full h-10 px-3 rounded-lg border border-[#dcbfc4] bg-white text-[13.5px] text-[#241419] focus:outline-none focus:ring-2 focus:ring-[#9e2d50]"
              onChange={(e) => updateState('otherDiseases', e.target.value)}
              placeholder="ระบุโรคประจำตัวอื่นๆ"
              type="text"
              value={state.otherDiseases}
            />
          </div>

          <div className="p-3.5 space-y-2" id="allergy-section">
            <strong className="text-[13px] text-[#241419] block">ประวัติการแพ้ยา:</strong>
            <div className="flex items-center gap-5 text-[13px]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  checked={state.hasDrugAllergy === 'none'}
                  className="w-4 h-4 accent-[#9e2d50]"
                  name="allergy"
                  onChange={() => updateState('hasDrugAllergy', 'none')}
                  type="radio"
                />
                <span>ไม่มี</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  checked={state.hasDrugAllergy === 'yes'}
                  className="w-4 h-4 accent-[#9e2d50]"
                  name="allergy"
                  onChange={() => updateState('hasDrugAllergy', 'yes')}
                  type="radio"
                />
                <span>มี (ระบุ)</span>
              </label>
            </div>
            {state.hasDrugAllergy === 'yes' && (
              <input
                className="w-full h-10 px-3 rounded-lg border border-[#dcbfc4] bg-white text-[13.5px] text-[#241419] focus:outline-none focus:ring-2 focus:ring-[#9e2d50]"
                onChange={(e) => updateState('drugAllergyDetail', e.target.value)}
                placeholder="ระบุชื่อยาที่แพ้"
                type="text"
                value={state.drugAllergyDetail}
              />
            )}
          </div>
        </div>

        {/* Bottom Status Strip */}
        <div className="p-3 rounded-xl bg-[#fff7f9] border border-[#f2dce2] text-[#7e2240] text-[12.5px] flex items-center gap-2">
          <MaterialIcon name="info" className="w-[18px] h-[18px] shrink-0 text-[#9e2d50]" />
          <span>
            {state.noComorbidities
              ? 'ไม่มีประวัติการใช้ยาหรือโรคแทรกซ้อน'
              : 'บันทึกข้อมูลโรคประจำตัวและยาที่ใช้เรียบร้อยแล้ว กดดำเนินการต่อเพื่อดูผลประเมิน'}
          </span>
        </div>
      </div>
    </section>
  );
}
