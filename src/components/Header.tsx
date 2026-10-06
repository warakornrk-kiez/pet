import React from 'react';
import {
  FileText,
  FileCheck2,
  Database,
  BookOpen,
  PlusCircle,
  Sparkles,
  Printer,
  Save,
  Check,
  RotateCcw
} from 'lucide-react';

interface HeaderProps {
  activeTab: 'form' | 'document' | 'records';
  setActiveTab: (tab: 'form' | 'document' | 'records') => void;
  onOpenGuidelines: () => void;
  onNewForm: () => void;
  onResetForm?: () => void;
  onLoadSample: () => void;
  onSave: () => void;
  onPrint: () => void;
  recordsCount: number;
  currentPetCount: number;
  isSaving?: boolean;
  isFirebaseConnected?: boolean;
  onOpenFirebaseGuide?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenGuidelines,
  onNewForm,
  onResetForm,
  onLoadSample,
  onSave,
  onPrint,
  recordsCount,
  currentPetCount,
  isSaving = false,
  isFirebaseConnected = true,
  onOpenFirebaseGuide,
}) => {
  const [justSaved, setJustSaved] = React.useState(false);

  const handleSave = () => {
    onSave();
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  return (
    <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      {/* Top Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm shadow-xs select-none">
              ภส
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                  แบบคำขอขึ้นทะเบียนสุนัข-แมว
                </h1>
                <span className="hidden sm:inline-block text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">
                  มาตรฐานราชการ
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                ระบบแบบคำขอขึ้นทะเบียนสุนัข-แมว (กทม./อปท./กรมปศุสัตว์)
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setActiveTab('form')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                activeTab === 'form'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>กรอกแบบฟอร์ม</span>
            </button>

            <button
              onClick={() => setActiveTab('document')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                activeTab === 'document'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>เอกสารทางการ (A4)</span>
            </button>

            <button
              onClick={() => setActiveTab('records')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                activeTab === 'records'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>แดชบอร์ดรวมข้อมูล</span>
              <span className="ml-0.5 px-1.5 py-0.2 bg-blue-100 text-blue-800 rounded-full text-[10px]">
                {recordsCount}
              </span>
            </button>

            <button
              onClick={onOpenGuidelines}
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 transition"
              title="อ่านระเบียบและข้อบังคับ"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>ระเบียบ</span>
            </button>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2">
            {/* Firebase Live Badge */}
            <button
              onClick={onOpenFirebaseGuide}
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 border rounded-lg text-[11px] transition cursor-pointer ${
                isFirebaseConnected
                  ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900 hover:bg-emerald-100'
                  : 'bg-rose-50 border-rose-200 text-rose-800 hover:bg-rose-100 animate-pulse'
              }`}
              title="คลิกเพื่อดูสถานะและวิธีตั้งค่า Firebase"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isFirebaseConnected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                }`}
              />
              <span className="font-semibold">
                {isFirebaseConnected ? 'Firebase Real-time' : '⚠️ ตั้งค่า Firebase'}
              </span>
            </button>

            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-xs font-semibold shadow-xs transition active:scale-95"
            >
              {isSaving ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : justSaved ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {isSaving ? 'กำลังบันทึก...' : justSaved ? 'บันทึกแล้ว' : 'บันทึกข้อมูล'}
              </span>
            </button>

            <button
              onClick={onPrint}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-xs transition active:scale-95"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden md:inline">พิมพ์ / PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Subheader Toolbar */}
      <div className="border-t border-slate-100 bg-slate-50/70 px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between text-xs text-slate-600 gap-2">
        <div className="flex items-center gap-2">
          <span className="font-medium text-slate-700">สถานะฟอร์มปัจจุบัน:</span>
          <span className="bg-slate-200/80 text-slate-800 px-2 py-0.5 rounded font-medium text-[11px]">
            สัตว์เลี้ยง {currentPetCount} ตัว
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <button
            onClick={onNewForm}
            className="flex items-center gap-1 text-slate-700 hover:text-emerald-700 font-medium transition"
          >
            <PlusCircle className="w-3.5 h-3.5 text-emerald-600" />
            เขียนคำขอใหม่
          </button>

          {onResetForm && (
            <>
              <span className="text-slate-300">|</span>
              <button
                onClick={onResetForm}
                className="flex items-center gap-1 text-slate-700 hover:text-rose-700 font-medium transition"
              >
                <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
                ล้างข้อมูลที่กรอก
              </button>
            </>
          )}

          <span className="text-slate-300">|</span>

          <button
            onClick={onLoadSample}
            className="flex items-center gap-1 text-slate-700 hover:text-amber-700 font-medium transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            ใส่ตัวอย่างข้อมูล
          </button>

          <span className="text-slate-300">|</span>

          <button
            onClick={onOpenGuidelines}
            className="flex lg:hidden items-center gap-1 text-slate-700 hover:text-blue-700 font-medium transition"
          >
            <BookOpen className="w-3.5 h-3.5 text-blue-600" />
            ระเบียบ
          </button>
        </div>
      </div>
    </header>
  );
};
