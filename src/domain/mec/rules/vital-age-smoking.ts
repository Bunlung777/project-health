import type { ApplyRuleFn, BmiCalculationResult, PatientAssessmentState } from '../types';

export function applyVitalAgeSmokingRules(
  state: PatientAssessmentState,
  bmiInfo: BmiCalculationResult,
  bpElevatedWarning: boolean,
  bpSevereWarning: boolean,
  applyRule: ApplyRuleFn,
  globalClinicalAlerts: string[]
): void {
  const ageNum = typeof state.age === 'number' ? state.age : 0;
  const sbpNum = typeof state.sbp === 'number' ? state.sbp : 0;
  const dbpNum = typeof state.dbp === 'number' ? state.dbp : 0;
  const cigsNum = typeof state.cigarettesPerDay === 'number' ? state.cigarettesPerDay : 0;

  // Properly gate Step 3 & Step 4 flags so stale flags never leak when redFlagNone/noComorbidities is checked
  const isSmoker =
    state.smokingStatus === 'smoker' || (!state.redFlagNone && state.redFlagHeavySmokingOver35);
  const hasHtnAny =
    bpElevatedWarning ||
    (!state.redFlagNone && state.redFlagSevereHypertension) ||
    (!state.noComorbidities && state.hasHypertension);
  const hasDmAny = !state.noComorbidities && state.hasDiabetes;

  // 0. Age-only WHO MEC 6th Ed. rules (Age alone without other conditions)
  if (typeof state.age === 'number' && ageNum > 0) {
    // COC: เริ่มมีประจำเดือน - < 40 ปี -> CAT 1, >= 40 ปี -> CAT 2
    if (ageNum >= 40) {
      applyRule(
        'COC',
        2,
        'ส่วนที่ 1: อายุผู้รับบริการ (≥ 40 ปี)',
        `อายุ ≥ 40 ปี (${ageNum} ปี)`,
        'ความเสี่ยงต่อโรคหัวใจและหลอดเลือดเพิ่มขึ้นตามอายุ แต่ยังสามารถใช้ยาคุมชนิดฮอร์โมนรวมได้โดยควรติดตามปัจจัยเสี่ยงทางหลอดเลือดเป็นระยะ'
      );
    }

    // POP: CAT 1 ทุกช่วงอายุ
    // Implant: CAT 1 ทุกช่วงอายุ

    // DMPA: เริ่มมีประจำเดือน - < 18 ปี -> CAT 2, 18-45 ปี -> CAT 1, > 45 ปี -> CAT 2
    if (ageNum < 18) {
      applyRule(
        'DMPA',
        2,
        'ส่วนที่ 1: อายุผู้รับบริการ (< 18 ปี)',
        `อายุ < 18 ปี (${ageNum} ปี)`,
        'การใช้ยาฉีด DMPA ในวัยรุ่นอายุน้อยกว่า 18 ปีอาจมีผลต่อการสะสมมวลกระดูก ใช้ได้แต่ควรติดตามผลและให้คำแนะนำเรื่องการดูแลมวลกระดูก'
      );
    } else if (ageNum > 45) {
      applyRule(
        'DMPA',
        2,
        'ส่วนที่ 1: อายุผู้รับบริการ (> 45 ปี)',
        `อายุ > 45 ปี (${ageNum} ปี)`,
        'การใช้ยาฉีด DMPA ในผู้ที่อายุมากกว่า 45 ปีอาจเพิ่มความเสี่ยงภาวะมวลกระดูกบาง ใช้ได้แต่ควรประเมินและติดตามความเสี่ยงกระดูกพรุนเป็นระยะ'
      );
    }

    // Cu-IUD: เริ่มมีประจำเดือน - < 20 ปี -> CAT 2, >= 20 ปี -> CAT 1
    if (ageNum < 20) {
      applyRule(
        'CU_IUD',
        2,
        'ส่วนที่ 1: อายุผู้รับบริการ (< 20 ปี)',
        `อายุ < 20 ปี (${ageNum} ปี)`,
        'ผู้รับบริการอายุน้อยกว่า 20 ปีมีความเสี่ยงต่อการหลุดของห่วงอนามัยสูงขึ้นเล็กน้อย สามารถใช้ได้อย่างปลอดภัยแต่ควรติดตามอาการและแนะนำการตรวจสายห่วง'
      );
    }
  }

  // 1. BMI >= 30 check
  if (bmiInfo.isObeseGte30) {
    const otherRiskFactors: string[] = [];
    if (ageNum >= 35) otherRiskFactors.push('อายุ ≥ 35 ปี');
    if (isSmoker) otherRiskFactors.push('สูบบุหรี่');
    if (hasHtnAny) otherRiskFactors.push('ความดันโลหิตสูง');
    if (hasDmAny) otherRiskFactors.push('เบาหวาน');

    if (otherRiskFactors.length > 0) {
      const joinedFactors = otherRiskFactors.join(', ');
      applyRule(
        'COC',
        3,
        'ส่วนที่ 1: ดัชนีมวลกาย (BMI ≥ 30) ร่วมกับปัจจัยเสี่ยง',
        `ภาวะอ้วน (BMI ${bmiInfo.bmi} kg/m²) ร่วมกับ (${joinedFactors})`,
        'เพราะน้ำหนักตัวที่มากร่วมกับปัจจัยเสี่ยงอื่นจะยิ่งเพิ่มความเสี่ยงทำให้เกิดลิ่มเลือดอุดตันในหลอดเลือด',
        'ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)'
      );
      applyRule(
        'POP',
        2,
        'ส่วนที่ 1: ดัชนีมวลกาย (BMI ≥ 30) ร่วมกับปัจจัยเสี่ยง',
        `ภาวะอ้วน (BMI ${bmiInfo.bmi} kg/m²) ร่วมกับ (${joinedFactors})`,
        'ใช้ได้อย่างปลอดภัย แต่ควรติดตามน้ำหนักตัวและปัจจัยเสี่ยงทางหลอดเลือด'
      );
      applyRule(
        'DMPA',
        2,
        'ส่วนที่ 1: ดัชนีมวลกาย (BMI ≥ 30) ร่วมกับปัจจัยเสี่ยง',
        `ภาวะอ้วน (BMI ${bmiInfo.bmi} kg/m²) ร่วมกับ (${joinedFactors})`,
        'ใช้ได้ แต่ควรติดตามเรื่องน้ำหนักตัวที่อาจเพิ่มขึ้นจากยาฉีดคุมกำเนิด'
      );
      applyRule(
        'IMPLANT',
        2,
        'ส่วนที่ 1: ดัชนีมวลกาย (BMI ≥ 30) ร่วมกับปัจจัยเสี่ยง',
        `ภาวะอ้วน (BMI ${bmiInfo.bmi} kg/m²) ร่วมกับ (${joinedFactors})`,
        'ใช้ได้อย่างปลอดภัยและมีประสิทธิภาพสูงในผู้ที่มีภาวะอ้วน'
      );
    } else {
      applyRule(
        'COC',
        2,
        'ส่วนที่ 1: ดัชนีมวลกาย (BMI ≥ 30)',
        `ภาวะอ้วน (BMI ${bmiInfo.bmi} kg/m²) โดยไม่มีปัจจัยเสี่ยงอื่นร่วม`,
        'น้ำหนักตัวมากเพิ่มความเสี่ยงลิ่มเลือดอุดตันเล็กน้อย สามารถใช้ได้แต่ควรติดตามผล'
      );
    }
  }

  // 2. Direct Blood Pressure evaluation from Step 1 Vitals (Unconditional so severe/elevated BP is never bypassed!)
  if (bpElevatedWarning) {
    globalClinicalAlerts.push(
      `ตรวจพบความดันโลหิตสูง (${sbpNum}/${dbpNum} mmHg): แนะนำนั่งพักอย่างน้อย 15 นาที แล้ววัดความดันซ้ำ หากคงค่าเดิมให้สงสัยว่าเป็นความดันโลหิตสูง`
    );

    if (bpSevereWarning || sbpNum >= 160 || dbpNum >= 100) {
      applyRule(
        'COC',
        4,
        'ส่วนที่ 1: สัญญาณชีพความดันโลหิตสูงรุนแรง (≥ 160/100 mmHg)',
        `ความดันโลหิตสูงรุนแรงจากสัญญาณชีพ (${sbpNum}/${dbpNum} mmHg)`,
        'ฮอร์โมนเอสโตรเจนในยาคุมจะส่งผลให้ ความดันโลหิตสูงขึ้นอีก และ ทำให้เลือดแข็งตัวง่ายขึ้น ซึ่งจะไปซ้ำเติมหลอดเลือดที่กำลังมีปัญหา และเพิ่มความเสี่ยงรุนแรงต่อการเกิด เส้นเลือดสมองตีบ/แตก หรือ หัวใจวายเฉียบพลัน ได้'
      );
      applyRule(
        'POP',
        2,
        'ส่วนที่ 1: สัญญาณชีพความดันโลหิตสูงรุนแรง',
        `ความดันโลหิตสูงรุนแรง (${sbpNum}/${dbpNum} mmHg)`,
        'ทางเลือกที่ใช้ได้ปลอดภัย แต่ควรส่งต่อพบแพทย์เพื่อควบคุมความดันโลหิตควบคู่กัน'
      );
      applyRule(
        'IMPLANT',
        2,
        'ส่วนที่ 1: สัญญาณชีพความดันโลหิตสูงรุนแรง',
        `ความดันโลหิตสูงรุนแรง (${sbpNum}/${dbpNum} mmHg)`,
        'ทางเลือกที่ใช้ได้ปลอดภัย แต่ควรส่งต่อพบแพทย์เพื่อควบคุมความดันโลหิตควบคู่กัน'
      );
      applyRule(
        'DMPA',
        3,
        'ส่วนที่ 1: สัญญาณชีพความดันโลหิตสูงรุนแรง',
        `ความดันโลหิตสูงรุนแรง (${sbpNum}/${dbpNum} mmHg)`,
        'ความดันโลหิตสูงรุนแรง หากเลือกวิธี DMPA ควรอยู่ในดุลยพินิจของแพทย์',
        'ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)'
      );
    } else if (ageNum >= 35) {
      // SBP 140-159 or DBP 90-99 combined with Age >= 35
      applyRule(
        'COC',
        4,
        'ส่วนที่ 1: สัญญาณชีพความดันโลหิตสูงร่วมกับอายุ ≥ 35 ปี',
        `ความดันโลหิตสูงจากสัญญาณชีพ (${sbpNum}/${dbpNum} mmHg) ร่วมกับอายุ ≥ 35 ปี`,
        'ผู้ที่มีความดันโลหิตสูงร่วมกับอายุ 35 ปีขึ้นไป (ไม่ว่าความดันจะเท่าไหร่ก็ตาม) มีความเสี่ยงต่อโรคหลอดเลือดสมองและหัวใจสูงขึ้น จึงห้ามใช้ยาคุมชนิดฮอร์โมนรวมที่ รพ.สต. (COC 3/4)'
      );
      applyRule(
        'POP',
        2,
        'ส่วนที่ 1: สัญญาณชีพความดันโลหิตสูงร่วมกับอายุ ≥ 35 ปี',
        `ความดันโลหิตสูงจากสัญญาณชีพ (${sbpNum}/${dbpNum} mmHg) ร่วมกับอายุ ≥ 35 ปี`,
        'ใช้ได้ภายใต้การติดตามระดับความดันโลหิตอย่างสม่ำเสมอ'
      );
      applyRule(
        'DMPA',
        3,
        'ส่วนที่ 1: สัญญาณชีพความดันโลหิตสูงร่วมกับอายุ ≥ 35 ปี',
        `ความดันโลหิตสูงจากสัญญาณชีพ (${sbpNum}/${dbpNum} mmHg) ร่วมกับอายุ ≥ 35 ปี`,
        'ความดันโลหิตสูงร่วมกับอายุ ≥ 35 ปี ไม่แนะนำให้ใช้ยาฉีด DMPA ก่อนได้รับการประเมินจากแพทย์',
        'ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)'
      );
      applyRule(
        'IMPLANT',
        2,
        'ส่วนที่ 1: สัญญาณชีพความดันโลหิตสูงร่วมกับอายุ ≥ 35 ปี',
        `ความดันโลหิตสูงจากสัญญาณชีพ (${sbpNum}/${dbpNum} mmHg) ร่วมกับอายุ ≥ 35 ปี`,
        'ใช้ได้ภายใต้การติดตามระดับความดันโลหิตอย่างสม่ำเสมอ'
      );
    } else {
      // SBP 140-159 or DBP 90-99 (Age < 35)
      applyRule(
        'COC',
        3,
        'ส่วนที่ 1: สัญญาณชีพความดันโลหิตสูง (140–159 / 90–99 mmHg)',
        `ความดันโลหิตสูงจากสัญญาณชีพ (${sbpNum}/${dbpNum} mmHg)`,
        'ฮอร์โมนเอสโตรเจนอาจทำให้ความดันโลหิตสูงขึ้นและเพิ่มความเสี่ยงต่อโรคหลอดเลือดสมองและหัวใจ จึงไม่แนะนำให้ใช้',
        'ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)'
      );
      applyRule(
        'DMPA',
        2,
        'ส่วนที่ 1: สัญญาณชีพความดันโลหิตสูง (140–159 / 90–99 mmHg)',
        `ความดันโลหิตสูงจากสัญญาณชีพ (${sbpNum}/${dbpNum} mmHg)`,
        'ใช้ได้โดยควรตรวจติดตามระดับความดันโลหิตอย่างสม่ำเสมอ'
      );
    }
  }

  // 3. Smoking check in Step 1
  if (state.smokingStatus === 'smoker') {
    const cigsLabel =
      state.cigarettesPerDay === '' ? 'ไม่ระบุจำนวน' : `${cigsNum} มวน/วัน`;

    if (ageNum < 35) {
      applyRule(
        'COC',
        2,
        'ส่วนที่ 1: การสูบบุหรี่',
        `สูบบุหรี่ (${cigsLabel}) และอายุน้อยกว่า 35 ปี`,
        'การสูบบุหรี่เพิ่มความเสี่ยงต่อระบบหลอดเลือด แต่ในผู้ที่อายุน้อยกว่า 35 ปียังสามารถใช้ได้โดยควรแนะนำให้ลด/เลิกบุหรี่'
      );
    } else if (ageNum >= 35 && cigsNum < 15) {
      applyRule(
        'COC',
        3,
        'ส่วนที่ 1: การสูบบุหรี่',
        `อายุ ≥ 35 ปี (${ageNum} ปี) และสูบบุหรี่ < 15 มวน/วัน (${cigsLabel})`,
        'อายุ 35 ปีขึ้นไปร่วมกับการสูบบุหรี่ เพิ่มความเสี่ยงต่อการเกิดโรคหลอดเลือดหัวใจและหลอดเลือดสมองตีบ',
        'ส่งต่อปรึกษาแพทย์ หรือ ปรึกษาแพทย์ทางไกล (Teleconsult)'
      );
    } else if (ageNum >= 35 && cigsNum >= 15) {
      applyRule(
        'COC',
        4,
        'ส่วนที่ 1: การสูบบุหรี่',
        `อายุ ≥ 35 ปี (${ageNum} ปี) และสูบบุหรี่หนัก ≥ 15 มวน/วัน (${cigsLabel})`,
        'บุหรี่ทำให้หลอดเลือดอักเสบและเกร็งตัวง่ายอยู่แล้ว ฮอร์โมนในยาคุมจะยิ่งเร่งให้ เลือดข้นและแข็งตัวเป็นก้อนง่ายขึ้น ยิ่งประกอบกับอายุ 35 ปีขึ้นไปร่วมกับสูบบุหรี่หนัก (15 มวน/วันขึ้นไป) จะส่งผลอันตรายมากขึ้นและ เสี่ยงต่อการเกิดเส้นเลือดสมองตีบ (อัมพฤกษ์/อัมพาต) หรือหัวใจวายเฉียบพลันสูงมาก'
      );
    }
  }
}
