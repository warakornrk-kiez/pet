import React, { useState } from 'react';
import { PetRegistrationFormData, PetDetail, createEmptyPet, AddressInfo } from '../types/form';
import { validateThaiCitizenId, formatCitizenIdDisplay, toThaiNumber, toArabicNumber } from '../utils/thaiFormatter';
import {
  Plus,
  Trash2,
  Copy,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Calculator,
  Save,
  FileText,
  Calendar,
  User,
  ShieldCheck,
  Syringe,
  Home,
  Check,
  Dices,
  RotateCcw,
  Printer
} from 'lucide-react';

const PET_NAMES_DOG_MALE = [
  'ช็อกโก้ (Choco)', 'นำโชค', 'มารวย', 'ลัคกี้ (Lucky)', 'โบชี่', 'รถถัง',
  'กังฟู', 'ถุงเงิน', 'บราวนี่ (Brownie)', 'สิงโต', 'กัปตัน', 'กาแฟ', 'บ๊อบบี้',
  'ซูโม่', 'ฮีโร่ (Hero)', 'เจ้าหลง', 'บิ๊กบอส', 'ม็อคค่า', 'เฉาก๊วย', 'ไทเกอร์'
];

const PET_NAMES_DOG_FEMALE = [
  'มอลลี่ (Molly)', 'ลูลู่', 'เบลล่า (Bella)', 'ถุงทอง', 'มะลิ', 'มิลค์กี้',
  'ดอลลี่', 'ชาเขียว', 'เจ้าสัว', 'ดุ๊กดิ๊ก', 'ลูกชุบ', 'พุดดิ้ง (Pudding)',
  'ซากุระ', 'พารวย', 'โคลเวอร์ (Clover)', 'สโนว์ (Snow)', 'ส้มโอ', 'น้ำผึ้ง'
];

const PET_NAMES_CAT_MALE = [
  'มีมี่ (Mimi)', 'โอริโอ้ (Oreo)', 'ลาเต้ (Latte)', 'มอมแมม', 'เสือน้อย',
  'ทิกเกอร์', 'โกโก้', 'เฉาก๊วย', 'กะทิ', 'ส้มจี๊ด', 'ข้าวเหนียว', 'ไข่ต้ม',
  'หมูหวาน', 'ชาโคล', 'กวนอู', 'พาสต้า', 'บาวน์ตี้', 'การ์ฟิลด์ (Garfield)'
];

const PET_NAMES_CAT_FEMALE = [
  'โมจิ (Moji)', 'มิวสิค', 'มะนาว', 'คิตตี้ (Kitty)', 'มุกดา', 'ข้าวสวย',
  'ซูชิ (Sushi)', 'ขนมครก', 'ยูกิ', 'แป้งหอม', 'สายไหม', 'ไข่ตุ๋น', 'โบนัส',
  'มินนี่ (Minnie)', 'ปุยฝ้าย', 'พะโล้', 'คาราเมล', 'นารี'
];

interface FormSectionProps {
  formData: PetRegistrationFormData;
  onChange: (data: PetRegistrationFormData) => void;
  onSave: () => void;
  onPreviewA4: () => void;
  onPrint?: () => void;
  onReset: () => void;
  onLoadSample: () => void;
  isSaving?: boolean;
}

const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

export const FormSection: React.FC<FormSectionProps> = ({
  formData,
  onChange,
  onSave,
  onPreviewA4,
  onPrint,
  onReset,
  onLoadSample,
  isSaving = false,
}) => {
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Address helper updater
  const updateIdAddress = (field: keyof AddressInfo, val: string) => {
    onChange({
      ...formData,
      owner: {
        ...formData.owner,
        idCardAddress: {
          ...formData.owner.idCardAddress,
          [field]: val,
        },
      },
    });
  };

  const updatePetAddress = (field: keyof AddressInfo, val: string) => {
    onChange({
      ...formData,
      currentPetAddress: {
        ...formData.currentPetAddress,
        [field]: val,
      },
    });
  };

  // Copy address helper
  const handleCopyIdAddressToPetAddress = () => {
    onChange({
      ...formData,
      currentPetAddress: {
        ...formData.owner.idCardAddress,
      },
    });
  };

  // Auto calculate pet counts from pets list
  const handleAutoCalculateCounts = () => {
    let dogM = 0;
    let dogF = 0;
    let catM = 0;
    let catF = 0;

    formData.pets.forEach((p) => {
      if (p.species === 'สุนัข') {
        if (p.gender === 'ผู้') dogM++;
        else dogF++;
      } else if (p.species === 'แมว') {
        if (p.gender === 'ผู้') catM++;
        else catF++;
      }
    });

    onChange({
      ...formData,
      petCounts: {
        dogMale: dogM,
        dogFemale: dogF,
        catMale: catM,
        catFemale: catF,
      },
    });
  };

  // Add new pet
  const handleAddPet = () => {
    const nextIdx = formData.pets.length + 1;
    const newPet = createEmptyPet(nextIdx);
    const updatedPets = [...formData.pets, newPet];
    
    // Auto sync counts when adding
    let dogM = formData.petCounts.dogMale;
    let dogF = formData.petCounts.dogFemale;
    let catM = formData.petCounts.catMale;
    let catF = formData.petCounts.catFemale;
    if (newPet.species === 'สุนัข') {
      if (newPet.gender === 'ผู้') dogM++;
      else dogF++;
    }

    onChange({
      ...formData,
      pets: updatedPets,
      petCounts: { dogMale: dogM, dogFemale: dogF, catMale: catM, catFemale: catF },
    });
  };

  // Remove pet
  const handleRemovePet = (id: string) => {
    if (formData.pets.length <= 1) {
      return;
    }
    const updated = formData.pets
      .filter((p) => p.id !== id)
      .map((p, idx) => ({ ...p, petIndex: idx + 1 }));

    // Recompute counts
    let dogM = 0, dogF = 0, catM = 0, catF = 0;
    updated.forEach((p) => {
      if (p.species === 'สุนัข') {
        if (p.gender === 'ผู้') dogM++;
        else dogF++;
      } else {
        if (p.gender === 'ผู้') catM++;
        else catF++;
      }
    });

    onChange({
      ...formData,
      pets: updated,
      petCounts: { dogMale: dogM, dogFemale: dogF, catMale: catM, catFemale: catF },
    });
  };

  // Duplicate pet helper
  const handleDuplicatePet = (pet: PetDetail) => {
    const nextIdx = formData.pets.length + 1;
    const duplicated: PetDetail = {
      ...pet,
      id: `pet-${Date.now()}-${nextIdx}`,
      petIndex: nextIdx,
      name: `${pet.name} (สำเนา)`,
    };
    onChange({
      ...formData,
      pets: [...formData.pets, duplicated],
    });
  };

  // Update specific pet field
  const updatePet = (index: number, updatedPet: PetDetail) => {
    const newPets = [...formData.pets];
    newPets[index] = updatedPet;
    onChange({
      ...formData,
      pets: newPets,
    });
  };

  // Random pet name generator
  const handleRandomPetName = (petIndex: number, species: 'สุนัข' | 'แมว', gender: 'ผู้' | 'เมีย') => {
    let pool = PET_NAMES_DOG_MALE;
    if (species === 'สุนัข') {
      pool = gender === 'ผู้' ? PET_NAMES_DOG_MALE : PET_NAMES_DOG_FEMALE;
    } else {
      pool = gender === 'ผู้' ? PET_NAMES_CAT_MALE : PET_NAMES_CAT_FEMALE;
    }
    const currentName = formData.pets[petIndex]?.name;
    const available = pool.filter((n) => n !== currentName);
    const chosenList = available.length > 0 ? available : pool;
    const randomName = chosenList[Math.floor(Math.random() * chosenList.length)];

    const targetPet = formData.pets[petIndex];
    if (targetPet) {
      updatePet(petIndex, { ...targetPet, name: randomName });
    }
  };

  const idValidation = validateThaiCitizenId(formData.owner.citizenId);

  const handleSaveClick = () => {
    onSave();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const totalRegisteredPets =
    (formData.petCounts.dogMale || 0) +
    (formData.petCounts.dogFemale || 0) +
    (formData.petCounts.catMale || 0) +
    (formData.petCounts.catFemale || 0);

  const handleSetTodayDateArabic = () => {
    const now = new Date();
    onChange({
      ...formData,
      day: String(now.getDate()),
      month: THAI_MONTHS[now.getMonth()],
      year: String(now.getFullYear() + 543),
    });
  };

  const handleSetTodayDateThai = () => {
    const now = new Date();
    onChange({
      ...formData,
      day: toThaiNumber(now.getDate()),
      month: THAI_MONTHS[now.getMonth()],
      year: toThaiNumber(now.getFullYear() + 543),
    });
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Top Banner Notice */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-amber-100 text-amber-800 rounded-lg shrink-0 mt-0.5">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-amber-900">
              แบบคำขอขึ้นทะเบียนสุนัข-แมว ตามระเบียบและมาตรฐานทางราชการ (กทม./อปท./กรมปศุสัตว์)
            </h2>
            <p className="text-xs text-amber-700 mt-0.5">
              กรอกข้อมูลในแบบฟอร์มด้านล่างนี้ ระบบจะจัดพิมพ์ลงในเอกสารราชการ ๒ หน้ากระดาษ (A4) ให้โดยอัตโนมัติ
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center shrink-0 flex-wrap">
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 rounded-lg text-xs font-semibold shadow-2xs transition"
            title="ล้างข้อมูลที่กรอกในแบบฟอร์ม"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
            ล้างข้อมูลที่กรอก
          </button>
          <button
            onClick={onLoadSample}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-amber-300 text-amber-900 hover:bg-amber-50 rounded-lg text-xs font-semibold shadow-2xs transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            ใส่ตัวอย่างข้อมูล
          </button>
          <button
            onClick={handleSaveClick}
            disabled={isSaving}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-xs font-semibold shadow-xs transition"
          >
            {isSaving ? (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : saveSuccess ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            {isSaving ? 'กำลังบันทึกลง Firebase...' : saveSuccess ? 'บันทึกแล้ว' : 'บันทึกข้อมูล (Firebase)'}
          </button>
        </div>
      </div>

      {/* SECTION 0: Location and Date */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between border-b border-slate-100 pb-3 mb-4 gap-2">
          <div className="flex items-center gap-2 font-bold text-slate-800 text-base">
            <Calendar className="w-5 h-5 text-indigo-600" />
            สถานที่และวันที่ยื่นคำขอ
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-500 hidden sm:inline">ใส่วันที่วันนี้:</span>
            <button
              type="button"
              onClick={handleSetTodayDateArabic}
              className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 rounded-lg font-medium transition cursor-pointer"
              title="ตั้งค่าวันที่เป็นวันนี้ (เลขอารบิก เช่น 15 พ.ศ. 2569)"
            >
              📅 ใช้วันนี้ (เลขอารบิก)
            </button>
            <button
              type="button"
              onClick={handleSetTodayDateThai}
              className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 rounded-lg font-medium transition cursor-pointer"
              title="ตั้งค่าวันที่เป็นวันนี้ (เลขไทย เช่น ๑๕ พ.ศ. ๒๕๖๙)"
            >
              🇹🇭 ใช้วันนี้ (เลขไทย)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              เขียนที่ (สถานที่ยื่น)
            </label>
            <input
              type="text"
              value={formData.writtenAt}
              onChange={(e) => onChange({ ...formData, writtenAt: e.target.value })}
              placeholder="เช่น สำนักงานเขตบางรัก กรุงเทพมหานคร"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium text-slate-700">
                วันที่ (๑ - ๓๑ หรือ 1 - 31)
              </label>
              <div className="flex gap-1 text-[10px]">
                <button
                  type="button"
                  onClick={() => onChange({ ...formData, day: toArabicNumber(formData.day) })}
                  className="text-indigo-600 hover:underline cursor-pointer"
                  title="แปลงเป็นเลขอารบิก"
                >
                  อารบิก
                </button>
                <span className="text-slate-300">/</span>
                <button
                  type="button"
                  onClick={() => onChange({ ...formData, day: toThaiNumber(formData.day) })}
                  className="text-indigo-600 hover:underline cursor-pointer"
                  title="แปลงเป็นเลขไทย"
                >
                  ไทย
                </button>
              </div>
            </div>
            <input
              type="text"
              value={formData.day}
              onChange={(e) => onChange({ ...formData, day: e.target.value })}
              placeholder="เช่น 15 หรือ ๑๕"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                เดือน
              </label>
              <select
                value={formData.month}
                onChange={(e) => onChange({ ...formData, month: e.target.value })}
                className="w-full px-2 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                {THAI_MONTHS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-700">
                  พ.ศ.
                </label>
                <div className="flex gap-1 text-[10px]">
                  <button
                    type="button"
                    onClick={() => onChange({ ...formData, year: toArabicNumber(formData.year) })}
                    className="text-indigo-600 hover:underline cursor-pointer"
                    title="แปลงเป็นเลขอารบิก"
                  >
                    อารบิก
                  </button>
                  <span className="text-slate-300">/</span>
                  <button
                    type="button"
                    onClick={() => onChange({ ...formData, year: toThaiNumber(formData.year) })}
                    className="text-indigo-600 hover:underline cursor-pointer"
                    title="แปลงเป็นเลขไทย"
                  >
                    ไทย
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={formData.year}
                onChange={(e) => onChange({ ...formData, year: e.target.value })}
                placeholder="2569 หรือ ๒๕๖๙"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION ๑. ประวัติเจ้าของ */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-2 font-bold text-slate-800 text-base">
            <User className="w-5 h-5 text-emerald-600" />
            ๑. ประวัติเจ้าของ
          </div>
          <span className="text-xs text-slate-400">(กรุณาเขียนตัวบรรจง)</span>
        </div>

        {/* Row 1: Name and ID */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              คำนำหน้า
            </label>
            <select
              value={formData.owner.prefix}
              onChange={(e) =>
                onChange({
                  ...formData,
                  owner: { ...formData.owner, prefix: e.target.value },
                })
              }
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              <option value="นาย">นาย</option>
              <option value="นาง">นาง</option>
              <option value="นางสาว">นางสาว</option>
              <option value="ว่าที่ ร.ต.">ว่าที่ ร.ต.</option>
              <option value="ดร.">ดร.</option>
              <option value="">(ไม่ระบุ)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              ชื่อ <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={formData.owner.firstName}
              onChange={(e) =>
                onChange({
                  ...formData,
                  owner: { ...formData.owner, firstName: e.target.value },
                })
              }
              placeholder="สมชาย"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              นามสกุล <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={formData.owner.lastName}
              onChange={(e) =>
                onChange({
                  ...formData,
                  owner: { ...formData.owner, lastName: e.target.value },
                })
              }
              placeholder="รักสัตว์เจริญ"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-slate-700">
                เลขประจำตัวประชาชน (13 หลัก) <span className="text-rose-500">*</span>
              </label>
            </div>
            <input
              type="text"
              maxLength={17}
              value={formData.owner.citizenId}
              onChange={(e) => {
                const raw = e.target.value.replace(/[^0-9]/g, '').slice(0, 13);
                onChange({
                  ...formData,
                  owner: { ...formData.owner, citizenId: raw },
                });
              }}
              placeholder="1100500123456"
              className={`w-full px-3 py-2 border rounded-lg font-mono text-sm tracking-wider focus:outline-none ${
                idValidation.isValid
                  ? 'border-emerald-500 bg-emerald-50/30 text-emerald-900'
                  : formData.owner.citizenId.length === 13
                  ? 'border-amber-400 bg-amber-50/30'
                  : 'border-slate-200'
              }`}
            />
            <div className="flex items-center gap-1.5 mt-1 text-[11px]">
              {idValidation.isValid ? (
                <span className="text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {idValidation.message}
                </span>
              ) : formData.owner.citizenId.length > 0 ? (
                <span className="text-amber-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {idValidation.message}
                </span>
              ) : (
                <span className="text-slate-400">กรอกเลข 13 หลักตามบัตรประชาชน</span>
              )}
            </div>
          </div>
        </div>

        {/* Address according to ID Card */}
        <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-100">
          <div className="font-semibold text-xs text-slate-600 uppercase tracking-wider mb-3">
            ที่อยู่ตามบัตรประจำตัวประชาชน
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            <div>
              <label className="block text-xs text-slate-600 mb-1">บ้านเลขที่</label>
              <input
                type="text"
                value={formData.owner.idCardAddress.houseNo}
                onChange={(e) => updateIdAddress('houseNo', e.target.value)}
                placeholder="88/12"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-600 mb-1">หมู่ที่</label>
              <input
                type="text"
                value={formData.owner.idCardAddress.moo}
                onChange={(e) => updateIdAddress('moo', e.target.value)}
                placeholder="3"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div className="col-span-2 sm:col-span-1 md:col-span-2">
              <label className="block text-xs text-slate-600 mb-1">หมู่บ้าน / อาคาร</label>
              <input
                type="text"
                value={formData.owner.idCardAddress.villageBuilding}
                onChange={(e) => updateIdAddress('villageBuilding', e.target.value)}
                placeholder="บ้านสวนริมน้ำ"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div className="col-span-2 sm:col-span-1 md:col-span-2">
              <label className="block text-xs text-slate-600 mb-1">ซอย / ถนน</label>
              <input
                type="text"
                value={formData.owner.idCardAddress.soiRoad}
                onChange={(e) => updateIdAddress('soiRoad', e.target.value)}
                placeholder="สีลม 19"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-600 mb-1">แขวง / ตำบล</label>
              <input
                type="text"
                value={formData.owner.idCardAddress.subdistrict}
                onChange={(e) => updateIdAddress('subdistrict', e.target.value)}
                placeholder="สีลม"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-600 mb-1">เขต / อำเภอ</label>
              <input
                type="text"
                value={formData.owner.idCardAddress.district}
                onChange={(e) => updateIdAddress('district', e.target.value)}
                placeholder="บางรัก"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div className="col-span-2 sm:col-span-1 md:col-span-2">
              <label className="block text-xs text-slate-600 mb-1">จังหวัด</label>
              <input
                type="text"
                value={formData.owner.idCardAddress.province}
                onChange={(e) => updateIdAddress('province', e.target.value)}
                placeholder="กรุงเทพมหานคร"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-600 mb-1">รหัสไปรษณีย์</label>
              <input
                type="text"
                value={formData.owner.idCardAddress.postalCode}
                onChange={(e) => updateIdAddress('postalCode', e.target.value)}
                placeholder="10500"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-600 mb-1">โทรศัพท์</label>
              <input
                type="text"
                value={formData.owner.idCardAddress.telephone}
                onChange={(e) => updateIdAddress('telephone', e.target.value)}
                placeholder="089-123-4567"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION ๒. ข้อมูลด้านสัตว์เลี้ยง */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between border-b border-slate-100 pb-3 mb-4 gap-2">
          <div className="flex items-center gap-2 font-bold text-slate-800 text-base">
            <Home className="w-5 h-5 text-amber-600" />
            ๒. ข้อมูลด้านสัตว์เลี้ยง
          </div>

          <button
            onClick={handleAutoCalculateCounts}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-lg text-xs font-semibold transition"
            title="คำนวณจำนวนสุนัขและแมวอัตโนมัติจากรายการสัตว์เลี้ยงที่เพิ่มด้านล่าง"
          >
            <Calculator className="w-3.5 h-3.5 text-amber-700" />
            คำนวณจำนวนอัตโนมัติจากรายการสัตว์ด้านล่าง
          </button>
        </div>

        {/* Pet counts breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Dogs Box */}
          <div className="p-3.5 bg-blue-50/50 border border-blue-100 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-sm text-blue-900 flex items-center gap-2">
                🐕 สุนัข
              </span>
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-bold">
                รวม {(formData.petCounts.dogMale || 0) + (formData.petCounts.dogFemale || 0)} ตัว
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-blue-800 mb-1">เพศผู้ (ตัว)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.petCounts.dogMale}
                  onChange={(e) =>
                    onChange({
                      ...formData,
                      petCounts: { ...formData.petCounts, dogMale: parseInt(e.target.value, 10) || 0 },
                    })
                  }
                  className="w-full px-3 py-1.5 bg-white border border-blue-200 rounded-lg text-sm text-center font-bold"
                />
              </div>
              <div>
                <label className="block text-xs text-blue-800 mb-1">เพศเมีย (ตัว)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.petCounts.dogFemale}
                  onChange={(e) =>
                    onChange({
                      ...formData,
                      petCounts: { ...formData.petCounts, dogFemale: parseInt(e.target.value, 10) || 0 },
                    })
                  }
                  className="w-full px-3 py-1.5 bg-white border border-blue-200 rounded-lg text-sm text-center font-bold"
                />
              </div>
            </div>
          </div>

          {/* Cats Box */}
          <div className="p-3.5 bg-purple-50/50 border border-purple-100 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-sm text-purple-900 flex items-center gap-2">
                🐈 แมว
              </span>
              <span className="text-xs bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full font-bold">
                รวม {(formData.petCounts.catMale || 0) + (formData.petCounts.catFemale || 0)} ตัว
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-purple-800 mb-1">เพศผู้ (ตัว)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.petCounts.catMale}
                  onChange={(e) =>
                    onChange({
                      ...formData,
                      petCounts: { ...formData.petCounts, catMale: parseInt(e.target.value, 10) || 0 },
                    })
                  }
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-sm text-center font-bold"
                />
              </div>
              <div>
                <label className="block text-xs text-purple-800 mb-1">เพศเมีย (ตัว)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.petCounts.catFemale}
                  onChange={(e) =>
                    onChange({
                      ...formData,
                      petCounts: { ...formData.petCounts, catFemale: parseInt(e.target.value, 10) || 0 },
                    })
                  }
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-sm text-center font-bold"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Current Pet Address */}
        <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-100">
          <div className="flex flex-wrap items-center justify-between mb-3 gap-2">
            <div className="font-semibold text-xs text-slate-600 uppercase tracking-wider">
              ที่อยู่ที่เลี้ยงสัตว์ปัจจุบัน
            </div>
            <button
              onClick={handleCopyIdAddressToPetAddress}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-md text-xs font-medium transition"
            >
              <Copy className="w-3.5 h-3.5 text-slate-500" />
              เหมือนที่อยู่ตามบัตรประชาชน
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            <div>
              <label className="block text-xs text-slate-600 mb-1">บ้านเลขที่</label>
              <input
                type="text"
                value={formData.currentPetAddress.houseNo}
                onChange={(e) => updatePetAddress('houseNo', e.target.value)}
                placeholder="88/12"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-600 mb-1">หมู่ที่</label>
              <input
                type="text"
                value={formData.currentPetAddress.moo}
                onChange={(e) => updatePetAddress('moo', e.target.value)}
                placeholder="3"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div className="col-span-2 sm:col-span-1 md:col-span-2">
              <label className="block text-xs text-slate-600 mb-1">หมู่บ้าน / อาคาร</label>
              <input
                type="text"
                value={formData.currentPetAddress.villageBuilding}
                onChange={(e) => updatePetAddress('villageBuilding', e.target.value)}
                placeholder="บ้านสวนริมน้ำ"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div className="col-span-2 sm:col-span-1 md:col-span-2">
              <label className="block text-xs text-slate-600 mb-1">ซอย / ถนน</label>
              <input
                type="text"
                value={formData.currentPetAddress.soiRoad}
                onChange={(e) => updatePetAddress('soiRoad', e.target.value)}
                placeholder="สีลม 19"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-600 mb-1">แขวง / ตำบล</label>
              <input
                type="text"
                value={formData.currentPetAddress.subdistrict}
                onChange={(e) => updatePetAddress('subdistrict', e.target.value)}
                placeholder="สีลม"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-600 mb-1">เขต / อำเภอ</label>
              <input
                type="text"
                value={formData.currentPetAddress.district}
                onChange={(e) => updatePetAddress('district', e.target.value)}
                placeholder="บางรัก"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div className="col-span-2 sm:col-span-1 md:col-span-2">
              <label className="block text-xs text-slate-600 mb-1">จังหวัด</label>
              <input
                type="text"
                value={formData.currentPetAddress.province}
                onChange={(e) => updatePetAddress('province', e.target.value)}
                placeholder="กรุงเทพมหานคร"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-600 mb-1">รหัสไปรษณีย์</label>
              <input
                type="text"
                value={formData.currentPetAddress.postalCode}
                onChange={(e) => updatePetAddress('postalCode', e.target.value)}
                placeholder="10500"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-600 mb-1">โทรศัพท์</label>
              <input
                type="text"
                value={formData.currentPetAddress.telephone}
                onChange={(e) => updatePetAddress('telephone', e.target.value)}
                placeholder="089-123-4567"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION ๓. ข้อมูลการขึ้นทะเบียน (สำหรับเจ้าหน้าที่ / รายละเอียดสัตว์เลี้ยง) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
              <Syringe className="w-5 h-5 text-rose-600" />
              ๓. ข้อมูลการขึ้นทะเบียน (สำหรับเจ้าหน้าที่)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              ระบุประวัติสัตว์เลี้ยงทีละตัว วัคซีนป้องกันโรคพิษสุนัขบ้า และการทำหมัน (ปัจจุบันมี {formData.pets.length} ตัว)
            </p>
          </div>

          <button
            onClick={handleAddPet}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs transition"
          >
            <Plus className="w-4 h-4" />
            เพิ่มสัตว์เลี้ยง (ตัวที่ {formData.pets.length + 1})
          </button>
        </div>

        {/* List of Pets */}
        {formData.pets.map((pet, index) => {
          const petNumber = index + 1;
          return (
            <div
              key={pet.id ? `form-pet-${pet.id}-${index}` : `form-pet-${index}`}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs relative transition-all hover:border-slate-300"
            >
              {/* Pet Card Header */}
              <div className="flex flex-wrap items-center justify-between pb-3 mb-4 border-b border-slate-100 gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                    {petNumber}
                  </span>
                  <div className="font-bold text-slate-800 text-base">
                    ประวัติสัตว์ตัวที่ {petNumber}
                    {pet.name && <span className="text-slate-500 font-normal ml-2">({pet.name})</span>}
                  </div>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                      pet.species === 'สุนัข'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-purple-100 text-purple-800'
                    }`}
                  >
                    {pet.species} {pet.gender}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDuplicatePet(pet)}
                    className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                    title="คัดลอกข้อมูลสัตว์ตัวนี้"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  {formData.pets.length > 1 && (
                    <button
                      onClick={() => handleRemovePet(pet.id)}
                      className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition"
                      title="ลบสัตว์ตัวนี้"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Pet Basic Information */}
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3 mb-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">ชนิดสัตว์</label>
                  <select
                    value={pet.species}
                    onChange={(e) =>
                      updatePet(index, { ...pet, species: e.target.value as 'สุนัข' | 'แมว' })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-sm bg-white font-medium"
                  >
                    <option value="สุนัข">สุนัข</option>
                    <option value="แมว">แมว</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium text-slate-700">ชื่อสัตว์</label>
                    <button
                      type="button"
                      onClick={() => handleRandomPetName(index, pet.species, pet.gender)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2 py-0.5 rounded-md border border-indigo-200 transition active:scale-95"
                      title="สุ่มชื่อน่ารักๆ สำหรับสัตว์เลี้ยง"
                    >
                      <Dices className="w-3 h-3 text-indigo-500" />
                      สุ่มชื่อ
                    </button>
                  </div>
                  <input
                    type="text"
                    value={pet.name}
                    onChange={(e) => updatePet(index, { ...pet, name: e.target.value })}
                    placeholder="เช่น ช็อกโก้, มารวย"
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">สายพันธุ์</label>
                  <input
                    type="text"
                    value={pet.breed}
                    onChange={(e) => updatePet(index, { ...pet, breed: e.target.value })}
                    placeholder="เช่น โกลเด้น รีทรีฟเวอร์"
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">เพศ</label>
                  <select
                    value={pet.gender}
                    onChange={(e) =>
                      updatePet(index, { ...pet, gender: e.target.value as 'ผู้' | 'เมีย' })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                  >
                    <option value="ผู้">ผู้</option>
                    <option value="เมีย">เมีย</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">สี</label>
                  <input
                    type="text"
                    value={pet.color}
                    onChange={(e) => updatePet(index, { ...pet, color: e.target.value })}
                    placeholder="น้ำตาลทอง"
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-6 gap-3 mb-4">
                <div className="sm:col-span-2 md:col-span-3">
                  <label className="block text-xs font-medium text-slate-700 mb-1">ลักษณะ / ตำหนิ</label>
                  <input
                    type="text"
                    value={pet.marking}
                    onChange={(e) => updatePet(index, { ...pet, marking: e.target.value })}
                    placeholder="เช่น ปานขาวที่อก ปลอกคอสีแดง"
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-sm"
                  />
                </div>

                <div className="sm:col-span-1 md:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">วันเดือนปีเกิด</label>
                  <input
                    type="text"
                    value={pet.birthDate}
                    onChange={(e) => updatePet(index, { ...pet, birthDate: e.target.value })}
                    placeholder="เช่น 15 มี.ค. 2565"
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">อายุ (ปี)</label>
                  <input
                    type="text"
                    value={pet.ageYears}
                    onChange={(e) => updatePet(index, { ...pet, ageYears: e.target.value })}
                    placeholder="เช่น 3"
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-sm text-center"
                  />
                </div>
              </div>

              {/* Vaccine Information Box */}
              <div className="bg-rose-50/40 p-4 rounded-xl border border-rose-100 mb-3">
                <div className="flex flex-wrap items-center justify-between mb-2.5 gap-2">
                  <div className="font-semibold text-xs text-rose-900 flex items-center gap-1.5">
                    <Syringe className="w-3.5 h-3.5 text-rose-600" />
                    การฉีดวัคซีนป้องกันโรคพิษสุนัขบ้า (ต้องไม่เกิน ๑ ปี ณ วันขึ้นทะเบียน)
                  </div>

                  {/* Vaccine status choices */}
                  <div className="flex items-center gap-3 text-xs">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name={`vax-status-${pet.id}`}
                        checked={pet.rabiesVaccine.status === 'ฉีดมาแล้ว'}
                        onChange={() =>
                          updatePet(index, {
                            ...pet,
                            rabiesVaccine: { ...pet.rabiesVaccine, status: 'ฉีดมาแล้ว' },
                          })
                        }
                        className="text-rose-600 focus:ring-rose-500"
                      />
                      <span className="font-medium text-slate-800">ฉีดมาแล้ว</span>
                    </label>

                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name={`vax-status-${pet.id}`}
                        checked={pet.rabiesVaccine.status === 'ฉีดวันที่ขึ้นทะเบียน'}
                        onChange={() =>
                          updatePet(index, {
                            ...pet,
                            rabiesVaccine: { ...pet.rabiesVaccine, status: 'ฉีดวันที่ขึ้นทะเบียน' },
                          })
                        }
                        className="text-rose-600 focus:ring-rose-500"
                      />
                      <span className="font-medium text-slate-800">ฉีดวันที่ขึ้นทะเบียน</span>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">วันที่ฉีด</label>
                    <input
                      type="text"
                      value={pet.rabiesVaccine.vaccinatedDate}
                      onChange={(e) =>
                        updatePet(index, {
                          ...pet,
                          rabiesVaccine: { ...pet.rabiesVaccine, vaccinatedDate: e.target.value },
                        })
                      }
                      placeholder="10 ม.ค. 2569"
                      className="w-full px-2.5 py-1.5 bg-white border border-rose-200 rounded-lg text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-600 mb-1">ชื่อวัคซีน</label>
                    <input
                      type="text"
                      value={pet.rabiesVaccine.vaccineName}
                      onChange={(e) =>
                        updatePet(index, {
                          ...pet,
                          rabiesVaccine: { ...pet.rabiesVaccine, vaccineName: e.target.value },
                        })
                      }
                      placeholder="เช่น Rabisin"
                      className="w-full px-2.5 py-1.5 bg-white border border-rose-200 rounded-lg text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-600 mb-1">ชุดที่ผลิต (Lot No.)</label>
                    <input
                      type="text"
                      value={pet.rabiesVaccine.lotNumber}
                      onChange={(e) =>
                        updatePet(index, {
                          ...pet,
                          rabiesVaccine: { ...pet.rabiesVaccine, lotNumber: e.target.value },
                        })
                      }
                      placeholder="RB2026-08"
                      className="w-full px-2.5 py-1.5 bg-white border border-rose-200 rounded-lg text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-600 mb-1">วันหมดอายุ</label>
                    <input
                      type="text"
                      value={pet.rabiesVaccine.expirationDate}
                      onChange={(e) =>
                        updatePet(index, {
                          ...pet,
                          rabiesVaccine: { ...pet.rabiesVaccine, expirationDate: e.target.value },
                        })
                      }
                      placeholder="10 ม.ค. 2570"
                      className="w-full px-2.5 py-1.5 bg-white border border-rose-200 rounded-lg text-sm"
                    />
                  </div>
                </div>

                {/* Doctor / Vaccinator Details */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">ชื่อผู้ฉีด</label>
                    <input
                      type="text"
                      value={pet.rabiesVaccine.doctorName}
                      onChange={(e) =>
                        updatePet(index, {
                          ...pet,
                          rabiesVaccine: { ...pet.rabiesVaccine, doctorName: e.target.value },
                        })
                      }
                      placeholder="น.สพ. วีระศักดิ์ สัตวแพทย์"
                      className="w-full px-2.5 py-1.5 bg-white border border-rose-200 rounded-lg text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-600 mb-1">ประเภทผู้ฉีด</label>
                    <select
                      value={pet.rabiesVaccine.doctorRole}
                      onChange={(e) =>
                        updatePet(index, {
                          ...pet,
                          rabiesVaccine: {
                            ...pet.rabiesVaccine,
                            doctorRole: e.target.value as 'สัตวแพทย์' | 'อาสาปศุสัตว์' | '',
                          },
                        })
                      }
                      className="w-full px-2.5 py-1.5 bg-white border border-rose-200 rounded-lg text-sm"
                    >
                      <option value="สัตวแพทย์">สัตวแพทย์</option>
                      <option value="อาสาปศุสัตว์">อาสาปศุสัตว์</option>
                    </select>
                  </div>

                  {pet.rabiesVaccine.doctorRole === 'สัตวแพทย์' ? (
                    <div>
                      <label className="block text-xs text-slate-600 mb-1">ตำแหน่ง / เลขที่ใบอนุญาต</label>
                      <input
                        type="text"
                        value={pet.rabiesVaccine.licenseNo}
                        onChange={(e) =>
                          updatePet(index, {
                            ...pet,
                            rabiesVaccine: { ...pet.rabiesVaccine, licenseNo: e.target.value },
                          })
                        }
                        placeholder="สพ. 12458/2558"
                        className="w-full px-2.5 py-1.5 bg-white border border-rose-200 rounded-lg text-sm"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs text-slate-600 mb-1">สัตวแพทย์ผู้รับผิดชอบชื่อ</label>
                      <input
                        type="text"
                        value={pet.rabiesVaccine.supervisorVetName}
                        onChange={(e) =>
                          updatePet(index, {
                            ...pet,
                            rabiesVaccine: { ...pet.rabiesVaccine, supervisorVetName: e.target.value },
                          })
                        }
                        placeholder="น.สพ. ณัฐพล ชำนาญปศุสัตว์"
                        className="w-full px-2.5 py-1.5 bg-white border border-rose-200 rounded-lg text-sm"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-slate-600 mb-1">
                    ที่หน่วยงานหรือสถานพยาบาลสัตว์ชื่อ/ที่อยู่
                  </label>
                  <input
                    type="text"
                    value={pet.rabiesVaccine.clinicNameAndAddress}
                    onChange={(e) =>
                      updatePet(index, {
                        ...pet,
                        rabiesVaccine: { ...pet.rabiesVaccine, clinicNameAndAddress: e.target.value },
                      })
                    }
                    placeholder="คลินิกรักษาสัตว์บางรัก 45 ถ.สีลม เขตบางรัก กทม."
                    className="w-full px-2.5 py-1.5 bg-white border border-rose-200 rounded-lg text-sm"
                  />
                </div>
              </div>

              {/* Sterilization Section */}
              <div className="flex items-center gap-4 bg-slate-50 px-4 py-2.5 rounded-lg border border-slate-100">
                <span className="text-xs font-semibold text-slate-700">การผ่าตัดทำหมัน:</span>
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs">
                  <input
                    type="radio"
                    name={`steril-${pet.id}`}
                    checked={pet.sterilization === 'ไม่ได้ผ่าตัดทำหมัน'}
                    onChange={() => updatePet(index, { ...pet, sterilization: 'ไม่ได้ผ่าตัดทำหมัน' })}
                    className="text-slate-800"
                  />
                  <span>ไม่ได้ผ่าตัดทำหมัน</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs">
                  <input
                    type="radio"
                    name={`steril-${pet.id}`}
                    checked={pet.sterilization === 'ผ่าตัดทำหมัน'}
                    onChange={() => updatePet(index, { ...pet, sterilization: 'ผ่าตัดทำหมัน' })}
                    className="text-slate-800"
                  />
                  <span className="font-semibold text-emerald-700">ผ่าตัดทำหมัน</span>
                </label>
              </div>
            </div>
          );
        })}

        {/* Add more button at bottom */}
        <button
          onClick={handleAddPet}
          className="w-full py-3 border-2 border-dashed border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/50 rounded-xl text-slate-600 hover:text-emerald-700 font-semibold text-sm flex items-center justify-center gap-2 transition"
        >
          <Plus className="w-4 h-4" />
          เพิ่มข้อมูลสัตว์เลี้ยงตัวที่ {formData.pets.length + 1}
        </button>
      </div>

      {/* Signature Section */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="font-bold text-slate-800 text-base mb-3 border-b border-slate-100 pb-2">
          ลายมือชื่อกำกับแบบคำขอ
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              ชื่อเจ้าของสัตว์ (ผู้ยื่นคำขอ)
            </label>
            <input
              type="text"
              value={formData.ownerSignatureName}
              onChange={(e) => onChange({ ...formData, ownerSignatureName: e.target.value })}
              placeholder={`${formData.owner.prefix}${formData.owner.firstName} ${formData.owner.lastName}`}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
            />
            <span className="text-[11px] text-slate-400">ถ้าเว้นว่างจะใช้ชื่อและนามสกุลจากประวัติเจ้าของ</span>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              ชื่อเจ้าหน้าที่ขึ้นทะเบียน
            </label>
            <input
              type="text"
              value={formData.officerSignatureName}
              onChange={(e) => onChange({ ...formData, officerSignatureName: e.target.value })}
              placeholder="เจ้าหน้าที่ผู้รับขึ้นทะเบียน"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
            />
          </div>
        </div>
      </div>

      {/* Floating / Sticky Action Footer */}
      <div className="sticky bottom-4 z-20 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-3.5 shadow-lg flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span className="font-bold text-slate-800">
            สัตว์เลี้ยง {formData.pets.length} ตัว
          </span>
          <span>(สุนัข {(formData.petCounts.dogMale || 0) + (formData.petCounts.dogFemale || 0)} ตัว, แมว {(formData.petCounts.catMale || 0) + (formData.petCounts.catFemale || 0)} ตัว)</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 rounded-lg font-medium transition"
          >
            ล้างข้อมูลทั้งหมด
          </button>

          <button
            onClick={handleSaveClick}
            disabled={isSaving}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-xs font-semibold shadow-xs transition active:scale-95"
          >
            {isSaving ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : saveSuccess ? (
              <Check className="w-4 h-4" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {isSaving ? 'กำลังบันทึกลง Firebase...' : saveSuccess ? 'บันทึกสำเร็จ!' : 'บันทึกข้อมูล (Firebase)'}
          </button>

          <button
            onClick={onPreviewA4}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold shadow-xs transition active:scale-95 cursor-pointer"
            title="ดูตัวอย่างเอกสารทางการ (A4)"
          >
            <FileText className="w-4 h-4" />
            <span>ดูเอกสาร A4</span>
          </button>

          {onPrint && (
            <button
              onClick={onPrint}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-950 hover:bg-slate-900 text-white rounded-lg text-xs font-bold shadow-xs transition active:scale-95 cursor-pointer"
              title="พิมพ์เอกสาร A4 หรือบันทึก PDF ทันที"
            >
              <Printer className="w-4 h-4" />
              <span>พิมพ์ A4</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
