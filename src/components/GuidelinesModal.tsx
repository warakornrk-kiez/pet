import React from 'react';
import { X, BookOpen, AlertTriangle, CheckCircle2, ShieldCheck, FileCheck } from 'lucide-react';

interface GuidelinesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuidelinesModal: React.FC<GuidelinesModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 relative my-8">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 border-b border-slate-150 pb-4 mb-5">
          <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              ข้อกำหนดและระเบียบการขึ้นทะเบียนสุนัข-แมว
            </h2>
            <p className="text-xs text-slate-500">
              พระราชบัญญัติโรคพิษสุนัขบ้า และข้อบัญญัติท้องถิ่นว่าด้วยการควบคุมการเลี้ยงสัตว์
            </p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-slate-700 leading-relaxed max-h-[65vh] overflow-y-auto pr-1">
          {/* Section 1 */}
          <div className="p-3.5 bg-blue-50/60 rounded-xl border border-blue-100">
            <h3 className="font-bold text-blue-900 flex items-center gap-2 mb-1">
              <ShieldCheck className="w-4 h-4 text-blue-700" />
              ๑. วัตถุประสงค์ของการขึ้นทะเบียน
            </h3>
            <p className="text-xs text-blue-800">
              เพื่อสร้างฐานข้อมูลสัตว์เลี้ยงในพื้นที่ ป้องกันและควบคุมการแพร่ระบาดของโรคพิษสุนัขบ้าอย่างยั่งยืน และช่วยติดตามตัวเจ้าของกรณีสัตว์เลี้ยงพลัดหลง หรือเกิดเหตุสร้างความเดือดร้อนรำคาญ
            </p>
          </div>

          {/* Section 2 */}
          <div className="p-3.5 bg-amber-50/60 rounded-xl border border-amber-100">
            <h3 className="font-bold text-amber-900 flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-amber-700" />
              ๒. การฉีดวัคซีนป้องกันโรคพิษสุนัขบ้า
            </h3>
            <ul className="text-xs text-amber-800 list-disc list-inside space-y-1">
              <li>สัตว์เลี้ยงต้องได้รับการฉีดวัคซีนป้องกันโรคพิษสุนัขบ้าครั้งแรกเมื่ออายุตั้งแต่ ๒-๓ เดือนขึ้นไป</li>
              <li>การฉีดวัคซีนต้องไม่เกิน ๑ ปี ณ วันยื่นคำขอขึ้นทะเบียน หรือสามารถรับการฉีดในวันที่ยื่นคำขอได้</li>
              <li>ต้องมีหลักฐานใบรับรองการฉีดวัคซีน หรือสมุดประจำตัวสัตว์ที่มีลายมือชื่อสัตวแพทย์ผู้ประกอบวิชาชีพการสัตวแพทย์ชั้นหนึ่ง หรืออาสาปศุสัตว์ที่ได้รับมอบหมาย</li>
            </ul>
          </div>

          {/* Section 3 */}
          <div className="p-3.5 bg-emerald-50/60 rounded-xl border border-emerald-100">
            <h3 className="font-bold text-emerald-900 flex items-center gap-2 mb-1">
              <FileCheck className="w-4 h-4 text-emerald-700" />
              ๓. เอกสารหลักฐานที่ต้องแนบ (สำหรับยื่นทางราชการ)
            </h3>
            <ul className="text-xs text-emerald-800 list-disc list-inside space-y-1">
              <li>สำเนาบัตรประจำตัวประชาชนของผู้ขอขึ้นทะเบียน (พร้อมลงนามสำเนาถูกต้อง)</li>
              <li>สำเนาทะเบียนบ้านที่สัตว์เลี้ยงอาศัยอยู่</li>
              <li>รูปถ่ายสัตว์เลี้ยง (หน้าตรงและด้านข้าง)</li>
              <li>ใบรับรองการฉีดวัคซีนป้องกันโรคพิษสุนัขบ้า และใบรับรองการผ่าตัดทำหมัน (ถ้ามี)</li>
            </ul>
          </div>

          {/* Section 4 */}
          <div className="p-3.5 bg-purple-50/60 rounded-xl border border-purple-100">
            <h3 className="font-bold text-purple-900 flex items-center gap-2 mb-1">
              <CheckCircle2 className="w-4 h-4 text-purple-700" />
              ๔. การควบคุมและทำหมัน
            </h3>
            <p className="text-xs text-purple-800">
              เพื่อป้องกันการเพิ่มจำนวนสัตว์เลี้ยงเกินกำลังในการดูแล แนะนำให้เจ้าของพาสัตว์เลี้ยงเข้ารับการผ่าตัดทำหมันจากสถานพยาบาลสัตว์ หรือจุดบริการทำหมันฟรีขององค์กรปกครองส่วนท้องถิ่น/กทม.
            </p>
          </div>
        </div>

        <div className="mt-5 pt-3 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800 transition"
          >
            เข้าใจแล้ว / ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};
