import React, { useState } from 'react';
import { PetRegistrationFormData, PetDetail } from '../types/form';
import { toThaiNumber } from '../utils/thaiFormatter';
import { Printer, ZoomIn, ZoomOut, RotateCcw, FileText, Check, Palette } from 'lucide-react';

interface OfficialDocumentViewProps {
  formData: PetRegistrationFormData;
  onEditPet?: (petIndex: number) => void;
}

export const OfficialDocumentView: React.FC<OfficialDocumentViewProps> = ({
  formData,
}) => {
  const [numeralType, setNumeralType] = useState<'arabic' | 'thai'>('thai');
  const [inkColor, setInkColor] = useState<'blue' | 'black'>('blue');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [layoutMode, setLayoutMode] = useState<'official2Page' | 'allPetsPaged' | 'singlePage'>('official2Page');

  // Convert numbers based on selected display preference
  const formatNum = (val: string | number | undefined | null): string => {
    if (val === undefined || val === null || val === '') return '';
    return numeralType === 'thai' ? toThaiNumber(val) : String(val);
  };

  const inkClass = inkColor === 'blue' ? 'text-blue-900 font-medium' : 'text-slate-900 font-medium';

  // 13-digit ID box renderer
  const renderIdBoxes = (citizenId: string) => {
    const raw = citizenId.replace(/[^0-9]/g, '');
    const padded = raw.padEnd(13, ' ').split('').slice(0, 13);
    
    // Groupings: 1 - 4 - 5 - 2 - 1
    const groupIndices = [1, 5, 10, 12];

    return (
      <span className="inline-flex items-center gap-0.5 mx-1.5 align-middle select-none">
        {padded.map((digit, idx) => {
          const isDashAfter = groupIndices.includes(idx + 1);
          const displayChar = digit === ' ' ? '' : formatNum(digit);
          return (
            <React.Fragment key={idx}>
              <span className="inline-flex items-center justify-center w-[18px] h-[21px] border border-slate-700 bg-white text-center font-bold text-[13px] leading-none text-slate-900">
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
  const renderPetSection = (pet: PetDetail, displayIndex: number) => {
    const thaiIdx = formatNum(displayIndex);
    const isDog = pet.species === 'สุนัข';
    const isCat = pet.species === 'แมว';
    const isMale = pet.gender === 'ผู้';
    const isFemale = pet.gender === 'เมีย';

    const isVaccinatedBefore = pet.rabiesVaccine.status === 'ฉีดมาแล้ว';
    const isVaccinatedToday = pet.rabiesVaccine.status === 'ฉีดวันที่ขึ้นทะเบียน';

    const isVet = pet.rabiesVaccine.doctorRole === 'สัตวแพทย์';
    const isVolunteer = pet.rabiesVaccine.doctorRole === 'อาสาปศุสัตว์';

    const isSterilized = pet.sterilization === 'ผ่าตัดทำหมัน';
    const isNotSterilized = pet.sterilization === 'ไม่ได้ผ่าตัดทำหมัน';

    return (
      <div key={pet.id || displayIndex} className="mt-3.5 pt-2 border-t border-slate-300 first:border-t-0 first:mt-1 first:pt-0 text-[13.5px] leading-relaxed">
        {/* Line 1: Pet Index, Species, Name, Breed */}
        <div className="flex flex-wrap items-baseline gap-x-1">
          <span className="font-bold text-slate-900">
            ประวัติสัตว์ตัวที่ {thaiIdx}
          </span>
          <span className="ml-2 font-medium">ชนิดสัตว์</span>
          {renderCheckbox(isDog, 'สุนัข')}
          {renderCheckbox(isCat, 'แมว')}
          
          <span className="ml-1 font-medium">ชื่อสัตว์</span>
          {renderFilledLine(pet.name, '................................', 'min-w-[120px]')}

          <span className="ml-2 font-medium">สายพันธุ์</span>
          {renderFilledLine(pet.breed, '................................', 'min-w-[120px]')}
        </div>

        {/* Line 2: Gender, Color, Markings, DOB, Age */}
        <div className="flex flex-wrap items-baseline gap-x-1 mt-1">
          <span className="font-medium">เพศ</span>
          {renderCheckbox(isMale, 'ผู้')}
          {renderCheckbox(isFemale, 'เมีย')}

          <span className="ml-1 font-medium">สี</span>
          {renderFilledLine(pet.color, '....................', 'min-w-[80px]')}

          <span className="ml-2 font-medium">ลักษณะ / ตำหนิ</span>
          {renderFilledLine(pet.marking, '....................................', 'min-w-[130px]')}

          <span className="ml-2 font-medium">วันเดือนปีเกิด</span>
          {renderFilledLine(pet.birthDate, '....................', 'min-w-[90px]')}

          <span className="ml-2 font-medium">อายุ</span>
          {renderFilledLine(pet.ageYears, '......', 'min-w-[35px] text-center')}
          <span>(ปี)</span>
        </div>

        {/* Line 3: Rabies Vaccine header & timing checkbox */}
        <div className="flex flex-wrap items-baseline gap-x-1 mt-1">
          <span className="font-medium">การฉีดวัคซีนป้องกันโรคพิษสุนัขบ้า</span>
          <span className="text-slate-600 text-[12.5px]">(ต้องไม่เกิน {formatNum('1')} ปี ณ วันขึ้นทะเบียน)</span>
          <span className="ml-3">
            {renderCheckbox(isVaccinatedBefore, 'ฉีดมาแล้ว')}
            {renderCheckbox(isVaccinatedToday, 'ฉีดวันที่ขึ้นทะเบียน')}
          </span>
        </div>

        {/* Line 4: Vaccination info */}
        <div className="flex flex-wrap items-baseline gap-x-1 mt-0.5">
          <span className="font-medium">วันที่ฉีด</span>
          {renderFilledLine(pet.rabiesVaccine.vaccinatedDate, '....................', 'min-w-[85px]')}

          <span className="ml-2 font-medium">ชื่อวัคซีน</span>
          {renderFilledLine(pet.rabiesVaccine.vaccineName, '..................................', 'min-w-[110px]')}

          <span className="ml-2 font-medium">ชุดที่ผลิต</span>
          {renderFilledLine(pet.rabiesVaccine.lotNumber, '......................', 'min-w-[80px]')}

          <span className="ml-2 font-medium">วันหมดอายุ</span>
          {renderFilledLine(pet.rabiesVaccine.expirationDate, '....................', 'min-w-[85px]')}
        </div>

        {/* Line 5: Vaccinator & Doctor Role */}
        <div className="flex flex-wrap items-baseline gap-x-1 mt-0.5">
          <span className="font-medium">ชื่อผู้ฉีด</span>
          {renderFilledLine(pet.rabiesVaccine.doctorName, '................................................', 'min-w-[150px]')}

          <span className="ml-2">
            {renderCheckbox(isVet, 'สัตวแพทย์ ตำแหน่ง / เลขที่ใบอนุญาต')}
          </span>
          {isVet && renderFilledLine(pet.rabiesVaccine.licenseNo, '........................................', 'min-w-[120px]')}
        </div>

        {/* Volunteer Vet Role row if volunteer or general */}
        <div className="flex flex-wrap items-baseline gap-x-1 mt-0.5 pl-4">
          {renderCheckbox(isVolunteer, 'อาสาปศุสัตว์ สัตวแพทย์ผู้รับผิดชอบชื่อ')}
          {renderFilledLine(pet.rabiesVaccine.supervisorVetName, '....................................................................', 'min-w-[200px]')}
        </div>

        {/* Line 6: Clinic / Hospital */}
        <div className="flex flex-wrap items-baseline gap-x-1 mt-0.5">
          <span className="font-medium">ที่หน่วยงานหรือสถานพยาบาลสัตว์ชื่อ/ที่อยู่</span>
          {renderFilledLine(pet.rabiesVaccine.clinicNameAndAddress, '................................................................................................................................................', 'min-w-[340px] flex-1')}
        </div>

        {/* Line 7: Sterilization */}
        <div className="flex flex-wrap items-baseline gap-x-1 mt-1">
          <span className="font-medium mr-2">การผ่าตัดทำหมัน</span>
          {renderCheckbox(isNotSterilized, 'ไม่ได้ผ่าตัดทำหมัน')}
          {renderCheckbox(isSterilized, 'ผ่าตัดทำหมัน')}
        </div>
      </div>
    );
  };

  // Signature Block
  const renderSignatureBlock = () => {
    return (
      <div className="mt-8 pt-4 flex justify-between items-start text-[14px]">
        {/* Left spacer / optional note */}
        <div className="w-1/3 text-xs text-slate-400 select-none">
          * รับรองข้อมูลว่าเป็นความจริงทุกประการ
        </div>

        {/* Right signatures (Owner & Officer) */}
        <div className="w-2/3 flex flex-col items-end space-y-7">
          {/* Owner Sign */}
          <div className="w-72 text-center">
            <div className="flex items-baseline justify-center">
              <span>ลงชื่อ</span>
              <span className="w-44 border-b border-dotted border-slate-700 mx-1.5 text-center font-medium">
                {renderFilledLine(formData.ownerSignatureName || `${formData.owner.prefix}${formData.owner.firstName} ${formData.owner.lastName}`, '................................................', 'w-full')}
              </span>
              <span>เจ้าของสัตว์</span>
            </div>
            <div className="mt-1 text-slate-800 text-xs">
              ( <span className={inkClass}>{formData.owner.prefix}{formData.owner.firstName} {formData.owner.lastName}</span> )
            </div>
          </div>

          {/* Officer Sign */}
          <div className="w-72 text-center">
            <div className="flex items-baseline justify-center">
              <span>ลงชื่อ</span>
              <span className="w-44 border-b border-dotted border-slate-700 mx-1.5 text-center font-medium">
                {renderFilledLine(formData.officerSignatureName, '................................................', 'w-full')}
              </span>
              <span>เจ้าหน้าที่ขึ้นทะเบียน</span>
            </div>
            <div className="mt-1 text-slate-800 text-xs">
              ( <span className={inkClass}>{formData.officerSignatureName || '..................................................'}</span> )
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Determine pagination based on layoutMode
  // Default official government form format:
  // Page 1: Header + Section 1 (Owner) + Section 2 (Counts & Address) + Section 3 (Pet 1, Pet 2)
  // Page 2: Section 3 continuation (Pet 3, Pet 4, Pet 5...) + Signatures
  let page1Pets: PetDetail[] = [];
  let page2Pets: PetDetail[] = [];

  if (layoutMode === 'singlePage') {
    page1Pets = formData.pets.slice(0, 1);
    page2Pets = [];
  } else if (layoutMode === 'official2Page') {
    page1Pets = formData.pets.slice(0, 2);
    // If user has 3, 4, 5 pets or we show slots up to 5
    page2Pets = formData.pets.slice(2);
  } else {
    // All pets paged
    page1Pets = formData.pets.slice(0, 2);
    page2Pets = formData.pets.slice(2);
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full">
      {/* Control Toolbar (Hidden when printing) */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-3.5 mb-6 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Layout Mode selector */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg text-xs font-medium text-slate-700">
            <span className="px-2 text-slate-500">รูปแบบการจัดหน้า:</span>
            <button
              onClick={() => setLayoutMode('official2Page')}
              className={`px-3 py-1.5 rounded-md transition ${layoutMode === 'official2Page' ? 'bg-white shadow text-emerald-700 font-semibold' : 'hover:bg-slate-200 text-slate-600'}`}
            >
              แบบทางการ ๒ หน้า (ครบชุด)
            </button>
            <button
              onClick={() => setLayoutMode('singlePage')}
              className={`px-3 py-1.5 rounded-md transition ${layoutMode === 'singlePage' ? 'bg-white shadow text-emerald-700 font-semibold' : 'hover:bg-slate-200 text-slate-600'}`}
            >
              พอดี ๑ หน้า A4 (สัตว์ตัวที่ ๑ + ลายเซ็น)
            </button>
          </div>

          {/* Thai / Arabic numbers toggle */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs font-medium text-slate-700">
            <span className="px-2 text-slate-500">เลขแสดงผล:</span>
            <button
              onClick={() => setNumeralType('arabic')}
              className={`px-2.5 py-1 rounded transition ${numeralType === 'arabic' ? 'bg-white shadow text-indigo-700 font-bold' : 'hover:bg-slate-200'}`}
            >
              เลขอารบิก (1, 2)
            </button>
            <button
              onClick={() => setNumeralType('thai')}
              className={`px-2.5 py-1 rounded transition ${numeralType === 'thai' ? 'bg-white shadow text-indigo-700 font-bold' : 'hover:bg-slate-200'}`}
            >
              เลขไทย (๑, ๒)
            </button>
          </div>

          {/* Ink color toggle */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs font-medium text-slate-700">
            <Palette className="w-3.5 h-3.5 text-slate-500 ml-1.5" />
            <span className="px-1 text-slate-500">สีหมึก:</span>
            <button
              onClick={() => setInkColor('blue')}
              className={`px-2.5 py-1 rounded flex items-center gap-1 transition ${inkColor === 'blue' ? 'bg-blue-600 text-white font-medium shadow-sm' : 'hover:bg-slate-200 text-slate-700'}`}
            >
              <span className="w-2 h-2 rounded-full bg-blue-300"></span>
              น้ำเงิน
            </button>
            <button
              onClick={() => setInkColor('black')}
              className={`px-2.5 py-1 rounded flex items-center gap-1 transition ${inkColor === 'black' ? 'bg-slate-800 text-white font-medium shadow-sm' : 'hover:bg-slate-200 text-slate-700'}`}
            >
              <span className="w-2 h-2 rounded-full bg-slate-400"></span>
              ดำ
            </button>
          </div>
        </div>

        {/* Zoom & Print */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center bg-slate-100 rounded-lg p-1 text-xs">
            <button
              onClick={() => setZoomLevel((z) => Math.max(z - 15, 60))}
              className="p-1 hover:bg-slate-200 rounded text-slate-600"
              title="ย่อขนาด"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="px-2 font-mono text-slate-700">{zoomLevel}%</span>
            <button
              onClick={() => setZoomLevel((z) => Math.min(z + 15, 140))}
              className="p-1 hover:bg-slate-200 rounded text-slate-600"
              title="ขยายขนาด"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoomLevel(100)}
              className="p-1 hover:bg-slate-200 rounded text-slate-600 ml-1"
              title="ขนาดมาตรฐาน 100%"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow transition active:scale-95"
          >
            <Printer className="w-4 h-4" />
            พิมพ์ (Print / PDF)
          </button>
        </div>
      </div>

      {/* Sheet Container with Zoom Scale */}
      <div className="w-full flex flex-col items-center justify-center overflow-x-auto pb-12">
        <div
          style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
          className="transition-transform duration-150 flex flex-col items-center gap-8"
        >
          {/* ======================= PAGE 1 ======================= */}
          <div className="print-page w-[210mm] min-h-[297mm] bg-white text-black p-[18mm_18mm_16mm_18mm] shadow-xl border border-slate-200 rounded-sm relative font-sarabun text-[14px] leading-relaxed selection:bg-blue-100">
            {/* Page number ๑ */}
            <div className="text-center font-sarabun text-sm mb-1 text-slate-700 font-semibold">
              {formatNum('1')}
            </div>

            {/* Document Header */}
            <div className="text-center font-bold text-[22px] tracking-wide mb-3 text-slate-900">
              แบบคำขอขึ้นทะเบียนสุนัข-แมว
            </div>

            {/* Place and Date (Right aligned) */}
            <div className="flex justify-end mb-4 text-[14px]">
              <div className="w-72 space-y-1">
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
            <div className="mt-2">
              <div className="font-bold text-[15.5px] text-slate-900 mb-1">
                {formatNum('1')}. ประวัติเจ้าของ
              </div>

              {/* Row 1: Name and Surname */}
              <div className="flex flex-wrap items-baseline gap-x-1 pl-4">
                <span className="font-medium">นาย/นาง/นางสาว</span>
                {renderFilledLine(
                  `${formData.owner.prefix ? `${formData.owner.prefix} ` : ''}${formData.owner.firstName}`,
                  '..........................................',
                  'min-w-[140px]'
                )}
                <span className="ml-2 font-medium">สกุล</span>
                {renderFilledLine(formData.owner.lastName, '............................................', 'min-w-[140px]')}
                <span className="text-[12.5px] text-slate-500 ml-2">(กรุณาเขียนตัวบรรจง)</span>
              </div>

              {/* Row 2: Citizen ID */}
              <div className="flex items-center pl-4 mt-1.5">
                <span className="font-medium">เลขหมายประจำตัวประชาชน</span>
                {renderIdBoxes(formData.owner.citizenId)}
              </div>

              {/* Row 3: Address on ID Card */}
              <div className="flex flex-wrap items-baseline gap-x-1 pl-4 mt-1.5">
                <span className="text-slate-800">(ที่อยู่ตามบัตรประจำตัวประชาชน)</span>
                <span className="font-medium ml-1">บ้านเลขที่</span>
                {renderFilledLine(formData.owner.idCardAddress.houseNo, '...................', 'min-w-[70px]')}
                <span className="ml-1 font-medium">หมู่ที่</span>
                {renderFilledLine(formData.owner.idCardAddress.moo, '.............', 'min-w-[45px]')}
                <span className="ml-1 font-medium">หมู่บ้าน/อาคาร</span>
                {renderFilledLine(formData.owner.idCardAddress.villageBuilding, '....................................', 'min-w-[130px] flex-1')}
              </div>

              {/* Row 4: Soi/Road, Tambon, Amphoe */}
              <div className="flex flex-wrap items-baseline gap-x-1 pl-4 mt-1">
                <span className="font-medium">ซอย/ถนน</span>
                {renderFilledLine(formData.owner.idCardAddress.soiRoad, '.........................................', 'min-w-[110px]')}
                <span className="ml-1 font-medium">แขวง/ตำบล</span>
                {renderFilledLine(formData.owner.idCardAddress.subdistrict, '........................................', 'min-w-[110px]')}
                <span className="ml-1 font-medium">เขต/อำเภอ</span>
                {renderFilledLine(formData.owner.idCardAddress.district, '.......................................', 'min-w-[110px] flex-1')}
              </div>

              {/* Row 5: Province, Postcode, Phone */}
              <div className="flex flex-wrap items-baseline gap-x-1 pl-4 mt-1">
                <span className="font-medium">จังหวัด</span>
                {renderFilledLine(formData.owner.idCardAddress.province, '.......................................', 'min-w-[130px]')}
                <span className="ml-1 font-medium">รหัสไปรษณีย์</span>
                {renderFilledLine(formData.owner.idCardAddress.postalCode, '....................................', 'min-w-[90px]')}
                <span className="ml-1 font-medium">โทรศัพท์</span>
                {renderFilledLine(formData.owner.idCardAddress.telephone, '....................................................', 'min-w-[120px] flex-1')}
              </div>
            </div>

            {/* ๒. ข้อมูลด้านสัตว์เลี้ยง */}
            <div className="mt-3.5">
              <div className="font-bold text-[15.5px] text-slate-900 mb-0.5">
                {formatNum('2')}. ข้อมูลด้านสัตว์เลี้ยง
              </div>
              <div className="text-slate-800 pl-4 text-[13.5px]">
                จำนวนสัตว์ที่ขอขึ้นทะเบียนสุนัข-แมว ดังนี้ <span className="text-slate-500">(โปรดกรอกรายละเอียดให้ครบถ้วน)</span>
              </div>

              {/* Pet Counts breakdown */}
              <div className="pl-8 mt-1 space-y-1">
                <div className="flex items-baseline">
                  <span className="w-12 font-medium">สุนัข</span>
                  <span className="font-medium">เพศผู้ จำนวน</span>
                  <span className="w-20 text-center mx-1">
                    {renderFilledLine(formData.petCounts.dogMale > 0 ? String(formData.petCounts.dogMale) : (formData.petCounts.dogMale === 0 ? '0' : ''), '................', 'w-full')}
                  </span>
                  <span className="mr-6">ตัว</span>

                  <span className="font-medium">เพศเมีย จำนวน</span>
                  <span className="w-20 text-center mx-1">
                    {renderFilledLine(formData.petCounts.dogFemale > 0 ? String(formData.petCounts.dogFemale) : (formData.petCounts.dogFemale === 0 ? '0' : ''), '...............', 'w-full')}
                  </span>
                  <span>ตัว</span>
                </div>

                <div className="flex items-baseline">
                  <span className="w-12 font-medium">แมว</span>
                  <span className="font-medium">เพศผู้ จำนวน</span>
                  <span className="w-20 text-center mx-1">
                    {renderFilledLine(formData.petCounts.catMale > 0 ? String(formData.petCounts.catMale) : (formData.petCounts.catMale === 0 ? '0' : ''), '................', 'w-full')}
                  </span>
                  <span className="mr-6">ตัว</span>

                  <span className="font-medium">เพศเมีย จำนวน</span>
                  <span className="w-20 text-center mx-1">
                    {renderFilledLine(formData.petCounts.catFemale > 0 ? String(formData.petCounts.catFemale) : (formData.petCounts.catFemale === 0 ? '0' : ''), '...............', 'w-full')}
                  </span>
                  <span>ตัว</span>
                </div>
              </div>

              {/* Current Pet Address */}
              <div className="flex flex-wrap items-baseline gap-x-1 pl-4 mt-2">
                <span className="text-slate-800">(ที่อยู่ที่เลี้ยงสัตว์ปัจจุบัน)</span>
                <span className="font-medium ml-1">บ้านเลขที่</span>
                {renderFilledLine(formData.currentPetAddress.houseNo, '....................', 'min-w-[70px]')}
                <span className="ml-1 font-medium">หมู่ที่</span>
                {renderFilledLine(formData.currentPetAddress.moo, '.............', 'min-w-[45px]')}
                <span className="ml-1 font-medium">หมู่บ้าน/อาคาร</span>
                {renderFilledLine(formData.currentPetAddress.villageBuilding, '...................................................', 'min-w-[130px] flex-1')}
              </div>

              <div className="flex flex-wrap items-baseline gap-x-1 pl-4 mt-1">
                <span className="font-medium">ซอย/ถนน</span>
                {renderFilledLine(formData.currentPetAddress.soiRoad, '.........................................', 'min-w-[110px]')}
                <span className="ml-1 font-medium">แขวง/ตำบล</span>
                {renderFilledLine(formData.currentPetAddress.subdistrict, '.........................................', 'min-w-[110px]')}
                <span className="ml-1 font-medium">เขต/อำเภอ</span>
                {renderFilledLine(formData.currentPetAddress.district, '.....................................', 'min-w-[110px] flex-1')}
              </div>

              <div className="flex flex-wrap items-baseline gap-x-1 pl-4 mt-1">
                <span className="font-medium">จังหวัด</span>
                {renderFilledLine(formData.currentPetAddress.province, '......................................', 'min-w-[130px]')}
                <span className="ml-1 font-medium">รหัสไปรษณีย์</span>
                {renderFilledLine(formData.currentPetAddress.postalCode, '........................................', 'min-w-[90px]')}
                <span className="ml-1 font-medium">โทรศัพท์</span>
                {renderFilledLine(formData.currentPetAddress.telephone, '.................................................', 'min-w-[120px] flex-1')}
              </div>
            </div>

            {/* ๓. ข้อมูลการขึ้นทะเบียน (สำหรับเจ้าหน้าที่) */}
            <div className="mt-3.5">
              <div className="font-bold text-[15.5px] text-slate-900 mb-0.5">
                {formatNum('3')}. ข้อมูลการขึ้นทะเบียน <span className="text-slate-600 font-normal text-sm">(สำหรับเจ้าหน้าที่)</span>
              </div>

              {/* Render Pet 1 */}
              {page1Pets[0] && renderPetSection(page1Pets[0], 1)}

              {/* If Single Page layout, render signature on page 1 */}
              {layoutMode === 'singlePage' && (
                <div className="mt-4">
                  {renderSignatureBlock()}
                </div>
              )}

              {/* If official 2 page layout, render Pet 2 on Page 1 */}
              {layoutMode !== 'singlePage' && page1Pets[1] && renderPetSection(page1Pets[1], 2)}
            </div>
          </div>

          {/* ======================= PAGE 2 ======================= */}
          {layoutMode !== 'singlePage' && (
            <div className="print-page w-[210mm] min-h-[297mm] bg-white text-black p-[18mm_18mm_16mm_18mm] shadow-xl border border-slate-200 rounded-sm relative font-sarabun text-[14px] leading-relaxed selection:bg-blue-100">
              {/* Page number ๒ */}
              <div className="text-center font-sarabun text-sm mb-2 text-slate-700 font-semibold">
                {formatNum('2')}
              </div>

              {/* Continuation of Section 3 (Pets 3, 4, 5) */}
              <div>
                {/* Pet 3 */}
                {renderPetSection(
                  page2Pets[0] || {
                    id: 'slot-3',
                    petIndex: 3,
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
                  },
                  3
                )}

                {/* Pet 4 */}
                {renderPetSection(
                  page2Pets[1] || {
                    id: 'slot-4',
                    petIndex: 4,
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
                  },
                  4
                )}

                {/* Pet 5 */}
                {renderPetSection(
                  page2Pets[2] || {
                    id: 'slot-5',
                    petIndex: 5,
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
                  },
                  5
                )}
              </div>

              {/* Signatures at end of Page 2 */}
              {renderSignatureBlock()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
