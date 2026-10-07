import React, { useState, useEffect } from 'react';
import { PetRegistrationFormData, PetDetail } from '../types/form';
import { toThaiNumber, toArabicNumber } from '../utils/thaiFormatter';
import { exportRegistrationsToExcel, exportRegistrationsToCSV } from '../utils/exportUtils';
import {
  Printer,
  ZoomIn,
  ZoomOut,
  Palette,
  FileText,
  Layers,
  Save,
  FileSpreadsheet,
  Plus,
  Trash2,
  Check,
  PenTool,
  Type,
  SlidersHorizontal,
  RotateCcw
} from 'lucide-react';

interface OfficialDocumentViewProps {
  formData: PetRegistrationFormData;
  onEditPet?: (petIndex: number) => void;
  onSave?: () => void;
  isSaving?: boolean;
  onAddPet?: () => void;
  onRemovePet?: () => void;
}

export const OfficialDocumentView: React.FC<OfficialDocumentViewProps> = ({
  formData,
  onSave,
  isSaving = false,
  onAddPet,
  onRemovePet,
}) => {
  const [layoutMode, setLayoutMode] = useState<'singlePage' | 'allPets' | 'official2Page'>('singlePage');
  const [selectedPetIndex, setSelectedPetIndex] = useState<number>(0);
  const [numeralType, setNumeralType] = useState<'arabic' | 'thai'>('arabic');
  const [inkColor, setInkColor] = useState<'blue' | 'black'>('blue');
  const [signatureMode, setSignatureMode] = useState<'blank' | 'filled' | 'dots'>('blank');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [isPrinting, setIsPrinting] = useState<boolean>(false);

  // Custom Font Size & Page Layout Controls
  const [fontSize, setFontSize] = useState<number>(13.5);
  const [spacingDensity, setSpacingDensity] = useState<'compact' | 'normal' | 'spacious'>('compact');
  const [marginPreset, setMarginPreset] = useState<'narrow' | 'normal' | 'wide'>('normal');
  const [lineHeight, setLineHeight] = useState<number>(1.35);

  const handleResetLayout = () => {
    setFontSize(13.5);
    setSpacingDensity('compact');
    setMarginPreset('normal');
    setLineHeight(1.35);
  };

  // Convert numbers based on selected display preference (converting both ways properly)
  const formatNum = (val: string | number | undefined | null): string => {
    if (val === undefined || val === null || val === '') return '';
    return numeralType === 'thai' ? toThaiNumber(val) : toArabicNumber(val);
  };

  const inkClass = inkColor === 'blue' ? 'text-blue-900 font-medium' : 'text-slate-900 font-medium';

  // 13-digit ID box renderer
  const renderIdBoxes = (citizenId: string) => {
    const raw = citizenId ? citizenId.replace(/[^0-9]/g, '') : '';
    const padded = raw.padEnd(13, ' ').split('').slice(0, 13);
    const groupIndices = [1, 5, 10, 12];

    return (
      <span className="inline-flex items-center gap-0.5 mx-1.5 align-middle select-none">
        {padded.map((digit, idx) => {
          const isDashAfter = groupIndices.includes(idx + 1);
          const displayChar = digit === ' ' ? '' : formatNum(digit);
          return (
            <React.Fragment key={idx}>
              <span className="inline-flex items-center justify-center w-[17px] h-[20px] border border-slate-700 bg-white text-center font-bold text-[13px] leading-none text-slate-900">
                <span className={inkClass}>{displayChar}</span>
              </span>
              {isDashAfter && <span className="text-slate-600 font-bold px-0.5 text-xs">-</span>}
            </React.Fragment>
          );
        })}
      </span>
    );
  };

  // Render Checkbox with Thai tick or space
  const renderCheckbox = (checked: boolean, label: string) => {
    return (
      <span className="inline-flex items-center gap-1.5 mr-3 select-none">
        <span className="inline-flex items-center justify-center w-3.5 h-3.5 border border-slate-800 bg-white text-[12px] leading-none font-bold">
          {checked ? <span className={inkColor === 'blue' ? 'text-blue-800 font-bold' : 'text-slate-950 font-bold'}>✓</span> : null}
        </span>
        <span>{label}</span>
      </span>
    );
  };

  // Dot-leader filled text line
  const renderFilledLine = (value: string | undefined | null, defaultDots = '..............................', minWidth = '') => {
    if (value && String(value).trim().length > 0) {
      return (
        <span className={`inline-block px-1 border-b border-dotted border-slate-700 ${inkClass} ${minWidth}`}>
          {formatNum(value)}
        </span>
      );
    }
    return <span className={`text-slate-400 select-none ${minWidth}`}>{defaultDots}</span>;
  };

  // Render Individual Pet Section
  const renderPetSection = (pet: PetDetail, displayIndex: number, compact = false) => {
    const isCompact = spacingDensity === 'compact' || compact;
    const isSpacious = spacingDensity === 'spacious';
    const thaiIdx = formatNum(displayIndex);
    const isDog = pet.species === 'สุนัข';
    const isCat = pet.species === 'แมว';
    const isMale = pet.gender === 'ผู้';
    const isFemale = pet.gender === 'เมีย';

    const isVaccinatedBefore = pet.rabiesVaccine?.status === 'ฉีดมาแล้ว';
    const isVaccinatedToday = pet.rabiesVaccine?.status === 'ฉีดวันที่ขึ้นทะเบียน';

    const isVet = pet.rabiesVaccine?.doctorRole === 'สัตวแพทย์';
    const isVolunteer = pet.rabiesVaccine?.doctorRole === 'อาสาปศุสัตว์';

    const isSterilized = pet.sterilization === 'ผ่าตัดทำหมัน';
    const isNotSterilized = pet.sterilization === 'ไม่ได้ผ่าตัดทำหมัน';

    return (
      <div
        key={pet.id ? `doc-pet-${pet.id}-${displayIndex}` : `doc-pet-${displayIndex}`}
        className={`border-t border-slate-300 first:border-t-0 first:mt-1 first:pt-0 leading-relaxed ${
          isCompact ? 'mt-1 pt-0.5' : isSpacious ? 'mt-3.5 pt-2' : 'mt-2 pt-1'
        }`}
      >
        {/* Line 1: Pet Index, Species, Name, Breed */}
        <div className="flex flex-wrap items-baseline gap-x-1">
          <span className="font-bold text-slate-900">
            ประวัติสัตว์ตัวที่ {thaiIdx}
          </span>
          <span className="ml-2 font-medium">ชนิดสัตว์</span>
          {renderCheckbox(isDog, 'สุนัข')}
          {renderCheckbox(isCat, 'แมว')}

          <span className="ml-1 font-medium">ชื่อสัตว์</span>
          {renderFilledLine(pet.name, '................................', 'min-w-[110px]')}

          <span className="ml-2 font-medium">สายพันธุ์</span>
          {renderFilledLine(pet.breed, '................................', 'min-w-[110px]')}
        </div>

        {/* Line 2: Gender, Color, Markings, DOB, Age */}
        <div className={`flex flex-wrap items-baseline gap-x-1 ${isCompact ? 'mt-0.5' : isSpacious ? 'mt-1.5' : 'mt-1'}`}>
          <span className="font-medium">เพศ</span>
          {renderCheckbox(isMale, 'ผู้')}
          {renderCheckbox(isFemale, 'เมีย')}

          <span className="ml-1 font-medium">สี</span>
          {renderFilledLine(pet.color, '....................', 'min-w-[70px]')}

          <span className="ml-2 font-medium">ลักษณะ / ตำหนิ</span>
          {renderFilledLine(pet.marking, '....................................', 'min-w-[120px]')}

          <span className="ml-2 font-medium">วันเดือนปีเกิด</span>
          {renderFilledLine(pet.birthDate, '....................', 'min-w-[85px]')}

          <span className="ml-2 font-medium">อายุ</span>
          {renderFilledLine(pet.ageYears, '......', 'min-w-[32px] text-center')}
          <span>(ปี)</span>
        </div>

        {/* Line 3: Rabies Vaccine header & timing checkbox */}
        <div className={`flex flex-wrap items-baseline gap-x-1 ${isCompact ? 'mt-0.5' : isSpacious ? 'mt-1.5' : 'mt-1'}`}>
          <span className="font-medium">การฉีดวัคซีนป้องกันโรคพิษสุนัขบ้า</span>
          <span className="text-slate-600 text-[0.88em]">(ต้องไม่เกิน {formatNum('1')} ปี ณ วันขึ้นทะเบียน)</span>
          <span className="ml-2">
            {renderCheckbox(isVaccinatedBefore, 'ฉีดมาแล้ว')}
            {renderCheckbox(isVaccinatedToday, 'ฉีดวันที่ขึ้นทะเบียน')}
          </span>
        </div>

        {/* Line 4: Vaccination info */}
        <div className="flex flex-wrap items-baseline gap-x-1 mt-0.5">
          <span className="font-medium">วันที่ฉีด</span>
          {renderFilledLine(pet.rabiesVaccine?.vaccinatedDate, '....................', 'min-w-[80px]')}

          <span className="ml-2 font-medium">ชื่อวัคซีน</span>
          {renderFilledLine(pet.rabiesVaccine?.vaccineName, '..................................', 'min-w-[100px]')}

          <span className="ml-2 font-medium">ชุดที่ผลิต</span>
          {renderFilledLine(pet.rabiesVaccine?.lotNumber, '......................', 'min-w-[75px]')}

          <span className="ml-2 font-medium">วันหมดอายุ</span>
          {renderFilledLine(pet.rabiesVaccine?.expirationDate, '....................', 'min-w-[80px]')}
        </div>

        {/* Line 5: Vaccinator & Doctor Role */}
        <div className="flex flex-wrap items-baseline gap-x-1 mt-0.5">
          <span className="font-medium">ชื่อผู้ฉีด</span>
          {renderFilledLine(pet.rabiesVaccine?.doctorName, '................................................', 'min-w-[130px]')}

          <span className="ml-2">
            {renderCheckbox(isVet, 'สัตวแพทย์ ตำแหน่ง / เลขที่ใบอนุญาต')}
          </span>
          {isVet && renderFilledLine(pet.rabiesVaccine?.licenseNo, '........................................', 'min-w-[110px]')}
        </div>

        {/* Volunteer Vet Role row if volunteer or general */}
        <div className="flex flex-wrap items-baseline gap-x-1 mt-0.5 pl-4">
          {renderCheckbox(isVolunteer, 'อาสาปศุสัตว์ สัตวแพทย์ผู้รับผิดชอบชื่อ')}
          {renderFilledLine(pet.rabiesVaccine?.supervisorVetName, '....................................................................', 'min-w-[180px]')}
        </div>

        {/* Line 6: Clinic / Hospital */}
        <div className="flex flex-wrap items-baseline gap-x-1 mt-0.5">
          <span className="font-medium">ที่หน่วยงานหรือสถานพยาบาลสัตว์ชื่อ/ที่อยู่</span>
          {renderFilledLine(pet.rabiesVaccine?.clinicNameAndAddress, '................................................................................................................................................', 'min-w-[300px] flex-1')}
        </div>

        {/* Line 7: Sterilization */}
        <div className={`flex flex-wrap items-baseline gap-x-1 ${isCompact ? 'mt-0.5' : isSpacious ? 'mt-1.5' : 'mt-1'}`}>
          <span className="font-medium mr-2">การผ่าตัดทำหมัน</span>
          {renderCheckbox(isNotSterilized, 'ไม่ได้ผ่าตัดทำหมัน')}
          {renderCheckbox(isSterilized, 'ผ่าตัดทำหมัน')}
        </div>
      </div>
    );
  };

  // Signature Block
  const renderSignatureBlock = (compact: boolean = false) => {
    const ownerFullName = `${formData.owner.prefix}${formData.owner.firstName} ${formData.owner.lastName}`.trim();
    const isCompact = spacingDensity === 'compact' || compact;
    const isSpacious = spacingDensity === 'spacious';
    return (
      <div className={`flex justify-between items-start ${
        isCompact ? 'mt-2 pt-1 border-t border-slate-300' :
        isSpacious ? 'mt-5 pt-3 border-t border-slate-300' :
        'mt-3.5 pt-2 border-t border-slate-300'
      }`}>
        <div className="w-1/4 text-[0.85em] text-slate-400 select-none pt-1">
          * รับรองข้อมูลว่าเป็นความจริงทุกประการ
        </div>

        {/* Signature Area shifted towards the left with pr-4 sm:pr-8 md:pr-10, staying on the right half */}
        <div className={`w-3/4 flex flex-col items-end pr-4 sm:pr-8 md:pr-10 ${
          isCompact ? 'space-y-1.5' : isSpacious ? 'space-y-4' : 'space-y-2.5'
        }`}>
          {/* Owner Sign Block */}
          <div className="w-[25.5em] max-w-full text-left">
            <div className="flex items-baseline whitespace-nowrap">
              <span className="shrink-0 font-medium">ลงชื่อ</span>
              <span className="w-[12em] border-b border-dotted border-slate-700 mx-1.5 text-center font-medium inline-block min-h-[1.5em]">
                {signatureMode === 'blank' ? (
                  <span className="inline-block w-full text-transparent select-none">&nbsp;</span>
                ) : signatureMode === 'dots' ? (
                  <span className="text-slate-400 select-none">........................................</span>
                ) : (
                  renderFilledLine(formData.ownerSignatureName || ownerFullName, '........................................', 'w-full')
                )}
              </span>
              <span className="shrink-0 whitespace-nowrap">เจ้าของสัตว์</span>
            </div>
            {/* Parenthesis centered directly below the signature line */}
            <div className="flex items-baseline whitespace-nowrap mt-0.5">
              <span className="shrink-0 font-medium invisible select-none">ลงชื่อ</span>
              <span className="w-[12em] mx-1.5 text-center text-slate-800 text-[0.88em] inline-block">
                ( <span className={inkClass}>{signatureMode === 'dots' ? '..................................................' : (ownerFullName || '..................................................')}</span> )
              </span>
            </div>
          </div>

          {/* Officer Sign Block - 'ลงชื่อ' aligns perfectly with the row above */}
          <div className="w-[25.5em] max-w-full text-left">
            <div className="flex items-baseline whitespace-nowrap">
              <span className="shrink-0 font-medium">ลงชื่อ</span>
              <span className="w-[12em] border-b border-dotted border-slate-700 mx-1.5 text-center font-medium inline-block min-h-[1.5em]">
                {signatureMode === 'blank' ? (
                  <span className="inline-block w-full text-transparent select-none">&nbsp;</span>
                ) : signatureMode === 'dots' ? (
                  <span className="text-slate-400 select-none">........................................</span>
                ) : (
                  renderFilledLine(formData.officerSignatureName, '........................................', 'w-full')
                )}
              </span>
              <span className="shrink-0 whitespace-nowrap">เจ้าหน้าที่ขึ้นทะเบียน</span>
            </div>
            {/* Parenthesis centered directly below the signature line */}
            <div className="flex items-baseline whitespace-nowrap mt-0.5">
              <span className="shrink-0 font-medium invisible select-none">ลงชื่อ</span>
              <span className="w-[12em] mx-1.5 text-center text-slate-800 text-[0.88em] inline-block">
                ( <span className={inkClass}>{signatureMode === 'dots' ? '..................................................' : (formData.officerSignatureName || '..................................................')}</span> )
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Header of document (Section 1 and Section 2)
  const renderHeaderAndOwnerSection = (compact: boolean = false) => {
    const isCompact = spacingDensity === 'compact' || compact;
    const isSpacious = spacingDensity === 'spacious';
    return (
      <>
        {/* Document Header */}
        <div className={`text-center font-bold tracking-wide text-slate-900 ${
          isCompact ? 'text-[1.35em] mb-1' : isSpacious ? 'text-[1.55em] mb-3' : 'text-[1.45em] mb-2'
        }`}>
          แบบคำขอขึ้นทะเบียนสุนัข-แมว
        </div>

        {/* Place and Date (Right aligned with matching right padding) */}
        <div className={`flex justify-end pr-4 sm:pr-8 md:pr-10 ${
          isCompact ? 'mb-1 text-[0.95em]' : isSpacious ? 'mb-3.5 text-[1em]' : 'mb-2 text-[0.95em]'
        }`}>
          <div className="w-[24.5em] max-w-full space-y-0.5">
            <div className="flex items-baseline">
              <span className="font-medium">เขียนที่</span>
              <span className="flex-1 ml-1">
                {renderFilledLine(formData.writtenAt, '.........................................................', 'w-full')}
              </span>
            </div>
            <div className="flex items-baseline">
              <span className="font-medium">วันที่</span>
              <span className="w-12 text-center mx-1">
                {renderFilledLine(formData.day, '...........', 'w-full')}
              </span>
              <span className="font-medium">เดือน</span>
              <span className="w-24 text-center mx-1">
                {renderFilledLine(formData.month, '......................', 'w-full')}
              </span>
              <span className="font-medium">พ.ศ.</span>
              <span className="w-16 text-center ml-1">
                {renderFilledLine(formData.year, '................', 'w-full')}
              </span>
            </div>
          </div>
        </div>

        {/* ๑. ประวัติเจ้าของ */}
        <div className={isCompact ? 'mt-0.5' : isSpacious ? 'mt-3' : 'mt-1.5'}>
          <div className={`font-bold text-slate-900 ${
            isCompact ? 'text-[1.05em] mb-0.5' : isSpacious ? 'text-[1.15em] mb-1.5' : 'text-[1.1em] mb-1'
          }`}>
            {formatNum('1')}. ประวัติเจ้าของ
          </div>

          <div className="flex flex-wrap items-baseline gap-x-1 pl-4">
            <span className="font-medium">นาย/นาง/นางสาว</span>
            {renderFilledLine(
              `${formData.owner.prefix ? `${formData.owner.prefix} ` : ''}${formData.owner.firstName}`,
              '..........................................',
              'min-w-[130px]'
            )}
            <span className="ml-2 font-medium">สกุล</span>
            {renderFilledLine(formData.owner.lastName, '............................................', 'min-w-[130px]')}
            <span className="text-[12px] text-slate-500 ml-2">(กรุณาเขียนตัวบรรจง)</span>
          </div>

          <div className="flex items-center pl-4 mt-0.5">
            <span className="font-medium">เลขหมายประจำตัวประชาชน</span>
            {renderIdBoxes(formData.owner.citizenId)}
          </div>

          <div className="flex flex-wrap items-baseline gap-x-1 pl-4 mt-0.5">
            <span className="text-slate-800">(ที่อยู่ตามบัตรประจำตัวประชาชน)</span>
            <span className="font-medium ml-1">บ้านเลขที่</span>
            {renderFilledLine(formData.owner.idCardAddress.houseNo, '...................', 'min-w-[65px]')}
            <span className="ml-1 font-medium">หมู่ที่</span>
            {renderFilledLine(formData.owner.idCardAddress.moo, '.............', 'min-w-[40px]')}
            <span className="ml-1 font-medium">หมู่บ้าน/อาคาร</span>
            {renderFilledLine(formData.owner.idCardAddress.villageBuilding, '....................................', 'min-w-[120px] flex-1')}
          </div>

          <div className="flex flex-wrap items-baseline gap-x-1 pl-4 mt-0.5">
            <span className="font-medium">ซอย/ถนน</span>
            {renderFilledLine(formData.owner.idCardAddress.soiRoad, '.........................................', 'min-w-[100px]')}
            <span className="ml-1 font-medium">แขวง/ตำบล</span>
            {renderFilledLine(formData.owner.idCardAddress.subdistrict, '........................................', 'min-w-[100px]')}
            <span className="ml-1 font-medium">เขต/อำเภอ</span>
            {renderFilledLine(formData.owner.idCardAddress.district, '.......................................', 'min-w-[100px] flex-1')}
          </div>

          <div className="flex flex-wrap items-baseline gap-x-1 pl-4 mt-0.5">
            <span className="font-medium">จังหวัด</span>
            {renderFilledLine(formData.owner.idCardAddress.province, '.......................................', 'min-w-[120px]')}
            <span className="ml-1 font-medium">รหัสไปรษณีย์</span>
            {renderFilledLine(formData.owner.idCardAddress.postalCode, '....................................', 'min-w-[80px]')}
            <span className="ml-1 font-medium">โทรศัพท์</span>
            {renderFilledLine(formData.owner.idCardAddress.telephone, '....................................................', 'min-w-[110px] flex-1')}
          </div>
        </div>

        {/* ๒. ข้อมูลด้านสัตว์เลี้ยง */}
        <div className={isCompact ? 'mt-1' : isSpacious ? 'mt-3.5' : 'mt-2'}>
          <div className={`font-bold text-slate-900 ${
            isCompact ? 'text-[1.05em] mb-0.5' : isSpacious ? 'text-[1.15em] mb-1.5' : 'text-[1.1em] mb-1'
          }`}>
            {formatNum('2')}. ข้อมูลด้านสัตว์เลี้ยง
          </div>
          <div className="text-slate-800 pl-4 text-[13px]">
            จำนวนสัตว์ที่ขอขึ้นทะเบียนสุนัข-แมว ดังนี้ <span className="text-slate-500">(โปรดกรอกรายละเอียดให้ครบถ้วน)</span>
          </div>

          <div className="pl-8 mt-0.5 space-y-0.5">
            <div className="flex items-baseline">
              <span className="w-12 font-medium">สุนัข</span>
              <span className="font-medium">เพศผู้ จำนวน</span>
              <span className="w-16 text-center mx-1">
                {renderFilledLine(formData.petCounts.dogMale > 0 ? String(formData.petCounts.dogMale) : (formData.petCounts.dogMale === 0 ? '0' : ''), '................', 'w-full')}
              </span>
              <span className="mr-6">ตัว</span>

              <span className="font-medium">เพศเมีย จำนวน</span>
              <span className="w-16 text-center mx-1">
                {renderFilledLine(formData.petCounts.dogFemale > 0 ? String(formData.petCounts.dogFemale) : (formData.petCounts.dogFemale === 0 ? '0' : ''), '...............', 'w-full')}
              </span>
              <span>ตัว</span>
            </div>

            <div className="flex items-baseline">
              <span className="w-12 font-medium">แมว</span>
              <span className="font-medium">เพศผู้ จำนวน</span>
              <span className="w-16 text-center mx-1">
                {renderFilledLine(formData.petCounts.catMale > 0 ? String(formData.petCounts.catMale) : (formData.petCounts.catMale === 0 ? '0' : ''), '................', 'w-full')}
              </span>
              <span className="mr-6">ตัว</span>

              <span className="font-medium">เพศเมีย จำนวน</span>
              <span className="w-16 text-center mx-1">
                {renderFilledLine(formData.petCounts.catFemale > 0 ? String(formData.petCounts.catFemale) : (formData.petCounts.catFemale === 0 ? '0' : ''), '...............', 'w-full')}
              </span>
              <span>ตัว</span>
            </div>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-1 pl-4 mt-0.5">
            <span className="text-slate-800">(ที่อยู่ที่เลี้ยงสัตว์ปัจจุบัน)</span>
            <span className="font-medium ml-1">บ้านเลขที่</span>
            {renderFilledLine(formData.currentPetAddress.houseNo, '....................', 'min-w-[65px]')}
            <span className="ml-1 font-medium">หมู่ที่</span>
            {renderFilledLine(formData.currentPetAddress.moo, '.............', 'min-w-[40px]')}
            <span className="ml-1 font-medium">หมู่บ้าน/อาคาร</span>
            {renderFilledLine(formData.currentPetAddress.villageBuilding, '...................................................', 'min-w-[120px] flex-1')}
          </div>

          <div className="flex flex-wrap items-baseline gap-x-1 pl-4 mt-0.5">
            <span className="font-medium">ซอย/ถนน</span>
            {renderFilledLine(formData.currentPetAddress.soiRoad, '.........................................', 'min-w-[100px]')}
            <span className="ml-1 font-medium">แขวง/ตำบล</span>
            {renderFilledLine(formData.currentPetAddress.subdistrict, '.........................................', 'min-w-[100px]')}
            <span className="ml-1 font-medium">เขต/อำเภอ</span>
            {renderFilledLine(formData.currentPetAddress.district, '.....................................', 'min-w-[100px] flex-1')}
          </div>

          <div className="flex flex-wrap items-baseline gap-x-1 pl-4 mt-0.5">
            <span className="font-medium">จังหวัด</span>
            {renderFilledLine(formData.currentPetAddress.province, '......................................', 'min-w-[120px]')}
            <span className="ml-1 font-medium">รหัสไปรษณีย์</span>
            {renderFilledLine(formData.currentPetAddress.postalCode, '........................................', 'min-w-[80px]')}
            <span className="ml-1 font-medium">โทรศัพท์</span>
            {renderFilledLine(formData.currentPetAddress.telephone, '.................................................', 'min-w-[110px] flex-1')}
          </div>
        </div>
      </>
    );
  };

  const handlePrint = () => {
    setIsPrinting(true);
    try {
      window.focus();
      setTimeout(() => {
        window.print();
        setIsPrinting(false);
      }, 150);
    } catch (err) {
      console.error('Print trigger error:', err);
      setIsPrinting(false);
    }
  };

  // Keyboard shortcut: Ctrl+P / Cmd+P to print
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        handlePrint();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const petsList = formData.pets || [];
  const totalPets = petsList.length;

  // Handle export actions
  const handleExportExcel = () => {
    const ownerName = `${formData.owner.prefix}${formData.owner.firstName} ${formData.owner.lastName}`.trim() || 'คำขอ';
    exportRegistrationsToExcel([formData], `แบบคำขอ_${ownerName}.xlsx`);
  };

  const handleExportCSV = () => {
    const ownerName = `${formData.owner.prefix}${formData.owner.firstName} ${formData.owner.lastName}`.trim() || 'คำขอ';
    exportRegistrationsToCSV([formData], `แบบคำขอ_${ownerName}.csv`);
  };

  // Build Pages depending on layoutMode
  let pages: Array<{
    pageNumber: number;
    isFirstPage: boolean;
    isLastPage: boolean;
    pets: PetDetail[];
    startIndex: number;
  }> = [];

  if (layoutMode === 'singlePage' || totalPets === 1) {
    // Mode 1: Single Page for selected pet (when only 1 pet, always single page)
    const activePet = petsList[selectedPetIndex] || petsList[0];
    pages = [
      {
        pageNumber: 1,
        isFirstPage: true,
        isLastPage: true,
        pets: activePet ? [activePet] : [],
        startIndex: selectedPetIndex + 1,
      },
    ];
  } else if (layoutMode === 'allPets') {
    // Mode 2: Multi-page including all pets (2 per page on page 1, 3 on subsequent)
    const page1Pets = petsList.slice(0, 2);
    const remainingPets = petsList.slice(2);

    pages.push({
      pageNumber: 1,
      isFirstPage: true,
      isLastPage: remainingPets.length === 0,
      pets: page1Pets,
      startIndex: 1,
    });

    if (remainingPets.length > 0) {
      // Chunk remaining pets into 3 per page
      for (let i = 0; i < remainingPets.length; i += 3) {
        const chunk = remainingPets.slice(i, i + 3);
        const isLast = i + 3 >= remainingPets.length;
        pages.push({
          pageNumber: pages.length + 1,
          isFirstPage: false,
          isLastPage: isLast,
          pets: chunk,
          startIndex: 3 + i,
        });
      }
    }
  } else {
    // Mode 3: official2Page (exact classic 2-page template)
    const page1Pets = petsList.slice(0, 2);
    const page2Pets: PetDetail[] = [];
    for (let i = 2; i < 5; i++) {
      if (petsList[i]) {
        page2Pets.push(petsList[i]);
      } else {
        page2Pets.push({
          id: `empty-slot-${i + 1}`,
          petIndex: i + 1,
          species: 'สุนัข',
          name: '',
          breed: '',
          gender: 'ผู้',
          color: '',
          marking: '',
          birthDate: '',
          ageYears: '',
          rabiesVaccine: {
            status: '',
            vaccinatedDate: '',
            vaccineName: '',
            lotNumber: '',
            expirationDate: '',
            doctorName: '',
            doctorRole: '',
            licenseNo: '',
            supervisorVetName: '',
            clinicNameAndAddress: '',
          },
          sterilization: '',
        });
      }
    }

    pages = [
      {
        pageNumber: 1,
        isFirstPage: true,
        isLastPage: false,
        pets: page1Pets,
        startIndex: 1,
      },
      {
        pageNumber: 2,
        isFirstPage: false,
        isLastPage: true,
        pets: page2Pets,
        startIndex: 3,
      },
    ];
  }

  return (
    <div className="w-full">
      {/* Control Toolbar Exactly matching user's reference image */}
      <div className="no-print bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs mb-6 space-y-3.5">
        
        {/* ROW 1: รูปแบบการจัดหน้า */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold text-slate-800">รูปแบบการจัดหน้า:</span>
          <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl text-xs gap-1">
            <button
              onClick={() => setLayoutMode('singlePage')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                layoutMode === 'singlePage'
                  ? 'bg-white shadow-xs text-blue-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-blue-600" />
              <span>พอดี ๑ หน้า A4 (สัตว์ตัวที่ ๑ + ลายเซ็น)</span>
            </button>

            <button
              onClick={() => setLayoutMode('allPets')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                layoutMode === 'allPets'
                  ? 'bg-white shadow-xs text-emerald-700 font-semibold'
                  : 'text-slate-600 hover:text-emerald-700'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-emerald-600" />
              <span>พิมพ์สัตว์ทุกตัว ({totalPets} ตัว)</span>
            </button>

            <button
              onClick={() => setLayoutMode('official2Page')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                layoutMode === 'official2Page'
                  ? 'bg-white shadow-xs text-purple-700 font-semibold'
                  : 'text-slate-600 hover:text-purple-700'
              }`}
            >
              <span>แบบเดิม ๒ หน้า</span>
            </button>
          </div>
        </div>

        {/* ROW 2: สัตว์เลี้ยงในคำขอ & ปุ่มเพิ่ม/ลดสัตว์ */}
        <div className="flex items-center gap-3 text-xs">
          <span className="text-slate-700 font-medium">
            สัตว์เลี้ยงในคำขอ: <strong className="text-slate-900 font-bold">{totalPets} ตัว</strong>
          </span>

          {onAddPet && (
            <button
              onClick={onAddPet}
              className="flex items-center gap-1 px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold transition active:scale-95 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>เพิ่มสัตว์</span>
            </button>
          )}

          {onRemovePet && totalPets > 1 && (
            <button
              onClick={onRemovePet}
              className="flex items-center gap-1 px-2.5 py-1 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg font-medium transition active:scale-95 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-slate-500" />
              <span>ลดสัตว์</span>
            </button>
          )}
        </div>

        {/* ROW 3: เลือกพิมพ์สัตว์ตัวที่ (แถบสีฟ้าอ่อนเมื่ออยู่ในโหมดหน้าเดียว) */}
        {layoutMode === 'singlePage' && (
          <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-blue-950">เลือกพิมพ์สัตว์ตัวที่:</span>
              <div className="inline-flex items-center gap-1.5 flex-wrap">
                {petsList.map((pet, idx) => {
                  const isSelected = selectedPetIndex === idx;
                  const label = `ตัวที่ ${idx + 1}: ${pet.species || 'สัตว์'}${pet.name ? ` (${pet.name})` : ''}`;
                  return (
                    <button
                      key={pet.id || idx}
                      onClick={() => setSelectedPetIndex(idx)}
                      className={`px-3 py-1 rounded-lg text-xs transition cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600 text-white font-semibold shadow-xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-blue-50 font-medium'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <span className="text-xs text-blue-700 font-medium">
              (พิมพ์ ๑ แผ่น A4 ตกตัวละ ๑ ใบพอดี พร้อมลายเซ็น)
            </span>
          </div>
        )}

        {/* ROW 4: ตัวเลข & สีหมึก */}
        <div className="flex items-center gap-3 pt-1 border-t border-slate-100 flex-wrap">
          {/* Segmented control for numbers */}
          <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl text-xs">
            <button
              onClick={() => setNumeralType('arabic')}
              className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                numeralType === 'arabic'
                  ? 'bg-white shadow-xs font-bold text-slate-900'
                  : 'text-slate-600 hover:text-slate-900 font-medium'
              }`}
            >
              เลขอารบิก (1, 2)
            </button>
            <button
              onClick={() => setNumeralType('thai')}
              className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                numeralType === 'thai'
                  ? 'bg-white shadow-xs font-bold text-slate-900'
                  : 'text-slate-600 hover:text-slate-900 font-medium'
              }`}
            >
              เลขไทย (๑, ๒)
            </button>
          </div>

          <span className="text-slate-300">|</span>

          {/* Ink color */}
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <Palette className="w-3.5 h-3.5 text-slate-400 ml-1" />
            <span className="text-slate-600 font-medium">สีหมึก:</span>
            <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl gap-1">
              <button
                onClick={() => setInkColor('blue')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  inkColor === 'blue'
                    ? 'bg-blue-100 text-blue-800 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                น้ำเงิน
              </button>
              <button
                onClick={() => setInkColor('black')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  inkColor === 'black'
                    ? 'bg-slate-200 text-slate-900 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ดำ
              </button>
            </div>
          </div>

          <span className="text-slate-300">|</span>

          {/* Signature Mode Toggle (ตรงเซ็นชื่อด้านล่าง) */}
          <div className="flex items-center gap-1.5 text-xs text-slate-600 flex-wrap">
            <PenTool className="w-3.5 h-3.5 text-slate-500 ml-1" />
            <span className="text-slate-700 font-medium">ช่องเซ็นชื่อด้านล่าง:</span>
            <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl gap-1">
              <button
                onClick={() => setSignatureMode('blank')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  signatureMode === 'blank'
                    ? 'bg-emerald-600 text-white font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 font-medium'
                }`}
                title="เว้นช่องว่างจุดไข่ปลาไว้สำหรับจรดปากกาเซ็นสด พร้อมพิมพ์ชื่อในวงเล็บ (มาตรฐานราชการ)"
              >
                ✍️ เว้นช่องให้เซ็นสด
              </button>
              <button
                onClick={() => setSignatureMode('filled')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  signatureMode === 'filled'
                    ? 'bg-blue-600 text-white font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 font-medium'
                }`}
                title="พิมพ์ชื่อผู้ยื่นลงบนช่องเซ็นชื่อโดยตรง"
              >
                ⌨️ พิมพ์ชื่อในช่อง
              </button>
              <button
                onClick={() => setSignatureMode('dots')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  signatureMode === 'dots'
                    ? 'bg-purple-600 text-white font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 font-medium'
                }`}
                title="เว้นจุดไข่ปลาทั้งหมดสำหรับเขียนด้วยมือ"
              >
                📝 จุดไข่ปลาทั้งหมด
              </button>
            </div>
          </div>
        </div>

        {/* ROW 4.5: ปรับแต่งขนาดตัวอักษร & จัดระยะหน้ากระดาษ (ปรับแต่งเองได้) */}
        <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* ซ้าย: ขนาดตัวอักษร */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-indigo-600" />
              <span>ขนาดตัวอักษร:</span>
            </span>

            {/* Stepper A- / A+ */}
            <div className="inline-flex items-center bg-white border border-slate-200 rounded-lg p-0.5 shadow-2xs">
              <button
                onClick={() => setFontSize((s) => Math.max(11, Math.round((s - 0.5) * 10) / 10))}
                className="px-2 py-0.5 text-slate-700 hover:bg-slate-100 rounded font-bold cursor-pointer transition active:scale-95"
                title="ลดขนาดตัวอักษร (A-)"
              >
                A-
              </button>
              <span className="px-2 font-mono font-bold text-indigo-700 min-w-[50px] text-center">
                {fontSize} pt
              </span>
              <button
                onClick={() => setFontSize((s) => Math.min(18, Math.round((s + 0.5) * 10) / 10))}
                className="px-2 py-0.5 text-slate-700 hover:bg-slate-100 rounded font-bold cursor-pointer transition active:scale-95"
                title="เพิ่มขนาดตัวอักษร (A+)"
              >
                A+
              </button>
            </div>

            {/* Presets */}
            <div className="inline-flex items-center bg-white border border-slate-200 p-0.5 rounded-lg gap-0.5 shadow-2xs">
              {[
                { label: 'เล็ก', size: 12 },
                { label: 'กะทัดรัด (แนะนำ)', size: 13.5 },
                { label: 'มาตรฐาน', size: 14.5 },
                { label: 'ใหญ่', size: 16 },
              ].map((p) => (
                <button
                  key={p.size}
                  onClick={() => setFontSize(p.size)}
                  className={`px-2 py-0.5 rounded transition cursor-pointer text-[11px] ${
                    fontSize === p.size
                      ? 'bg-indigo-600 text-white font-bold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* ขวา: ระยะจัดหน้า (Spacing) & ระยะขอบ (Margin) & รีเซ็ต */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* ระยะจัดหน้า */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-600 font-medium flex items-center gap-1">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                <span>ระยะจัดหน้า:</span>
              </span>
              <div className="inline-flex items-center bg-white border border-slate-200 rounded-lg p-0.5 shadow-2xs gap-0.5">
                {[
                  { id: 'compact', label: 'กะทัดรัด (๑ หน้า)' },
                  { id: 'normal', label: 'ปกติ' },
                  { id: 'spacious', label: 'โปร่ง' },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSpacingDensity(s.id as any)}
                    className={`px-2 py-0.5 rounded transition cursor-pointer text-[11px] ${
                      spacingDensity === s.id
                        ? 'bg-indigo-600 text-white font-bold shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ระยะขอบกระดาษ */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-600 font-medium">ขอบกระดาษ:</span>
              <div className="inline-flex items-center bg-white border border-slate-200 rounded-lg p-0.5 shadow-2xs gap-0.5">
                {[
                  { id: 'narrow', label: 'แคบ' },
                  { id: 'normal', label: 'ปกติ' },
                  { id: 'wide', label: 'กว้าง' },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMarginPreset(m.id as any)}
                    className={`px-2 py-0.5 rounded transition cursor-pointer text-[11px] ${
                      marginPreset === m.id
                        ? 'bg-slate-800 text-white font-bold shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* คืนค่าแนะนำ */}
            <button
              onClick={handleResetLayout}
              className="flex items-center gap-1 px-2 py-1 text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 rounded-lg transition text-[11px] cursor-pointer"
              title="คืนค่าขนาดตัวอักษรและระยะจัดหน้าเป็นค่ามาตรฐานแนะนำ"
            >
              <RotateCcw className="w-3 h-3" />
              <span>คืนค่าแนะนำ</span>
            </button>
          </div>
        </div>

        {/* ROW 5: Zoom & Action Buttons */}
        <div className="flex items-center justify-between pt-1 gap-2 flex-wrap">
          {/* Zoom */}
          <div className="flex items-center gap-1 text-xs text-slate-700 bg-slate-100 rounded-xl p-1">
            <button
              onClick={() => setZoomLevel((z) => Math.max(z - 15, 60))}
              className="p-1 hover:bg-slate-200 rounded text-slate-600 cursor-pointer"
              title="ย่อขนาด"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-mono font-medium">{zoomLevel}%</span>
            <button
              onClick={() => setZoomLevel((z) => Math.min(z + 15, 140))}
              className="p-1 hover:bg-slate-200 rounded text-slate-600 cursor-pointer"
              title="ขยายขนาด"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Action Buttons: บันทึกข้อมูล, .xls, .csv, พิมพ์ */}
          <div className="flex items-center gap-2 flex-wrap">
            {onSave && (
              <button
                onClick={onSave}
                disabled={isSaving}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-semibold rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
              >
                {isSaving ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>บันทึกข้อมูล</span>
              </button>
            )}

            <button
              onClick={handleExportExcel}
              className="flex items-center gap-1.5 px-3 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
              title="ส่งออกเอกสารคำขอนี้เป็น Excel"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>.xls</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
              title="ส่งออกเอกสารคำขอนี้เป็น CSV"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>.csv</span>
            </button>

            <button
              onClick={handlePrint}
              disabled={isPrinting}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-950 hover:bg-slate-900 disabled:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
              title="พิมพ์เอกสาร A4 หรือบันทึกเป็น PDF (หรือกด Ctrl+P)"
            >
              {isPrinting ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Printer className="w-3.5 h-3.5" />
              )}
              <span>{isPrinting ? 'กำลังเตรียมพิมพ์...' : 'พิมพ์ (Print / PDF)'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Pages Container with Zoom Scale */}
      <div className="w-full flex flex-col items-center justify-center overflow-x-auto pb-12">
        <div
          style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
          className="print-zoom-container transition-transform duration-150 flex flex-col items-center gap-8"
        >
          {pages.map((pageInfo) => {
            const isSinglePageFit = pages.length === 1 && (pageInfo.pets.length === 1 || totalPets === 1);

            const paddingClass =
              marginPreset === 'narrow'
                ? 'p-[8mm_10mm_6mm_10mm]'
                : marginPreset === 'wide'
                ? 'p-[16mm_18mm_14mm_18mm]'
                : isSinglePageFit
                ? 'p-[8mm_13mm_6mm_13mm]'
                : 'p-[12mm_15mm_10mm_15mm]';

            const printPadding =
              marginPreset === 'narrow'
                ? '6mm 10mm 6mm 10mm'
                : marginPreset === 'wide'
                ? '14mm 16mm 12mm 16mm'
                : '8mm 12mm 8mm 12mm';

            return (
              <div
                key={`print-page-${pageInfo.pageNumber}`}
                style={{
                  fontSize: `${fontSize}px`,
                  lineHeight: lineHeight,
                  '--doc-font-size': `${fontSize}px`,
                  '--doc-line-height': `${lineHeight}`,
                  '--print-page-padding': printPadding,
                } as React.CSSProperties}
                className={`print-page w-[210mm] min-h-[297mm] bg-white text-black shadow-xl border border-slate-200 rounded-sm relative font-sarabun leading-relaxed selection:bg-blue-100 print:border-none print:shadow-none print:rounded-none print:m-0 print:p-0 ${paddingClass} ${
                  isSinglePageFit ? 'single-page-fit max-h-[297mm]' : ''
                }`}
              >
                {/* Page Number Centered at Top */}
                <div className="text-center font-sarabun text-xs mb-1 text-slate-700 font-semibold select-none">
                  {formatNum(pageInfo.pageNumber)}
                </div>

                {/* Page 1 Header and Owner / Address Sections */}
                {pageInfo.isFirstPage && renderHeaderAndOwnerSection(isSinglePageFit)}

                {/* ๓. ข้อมูลการขึ้นทะเบียน (สำหรับเจ้าหน้าที่) */}
                <div className={isSinglePageFit ? 'mt-1.5' : 'mt-3.5'}>
                  <div className={`font-bold text-slate-900 mb-0.5 ${isSinglePageFit ? 'text-[14px]' : 'text-[15.5px]'}`}>
                    {pageInfo.isFirstPage ? (
                      <>
                        {formatNum('3')}. ข้อมูลการขึ้นทะเบียน <span className="text-slate-600 font-normal text-xs">(สำหรับเจ้าหน้าที่)</span>
                      </>
                    ) : (
                      <>
                        {formatNum('3')}. ข้อมูลการขึ้นทะเบียน (ต่อ) <span className="text-slate-600 font-normal text-xs">(สำหรับเจ้าหน้าที่)</span>
                      </>
                    )}
                  </div>

                  {/* Render pets for this page */}
                  {pageInfo.pets.map((pet, petIdx) => {
                    const actualPetIndex = pageInfo.startIndex + petIdx;
                    return renderPetSection(pet, actualPetIndex, isSinglePageFit);
                  })}
                </div>

                {/* Render Signature Block if this is the last page */}
                {pageInfo.isLastPage && renderSignatureBlock(isSinglePageFit)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
