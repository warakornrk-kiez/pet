import React, { useState } from 'react';
import { PetRegistrationFormData } from '../types/form';
import { exportRegistrationsToExcel, exportRegistrationsToCSV, downloadJSONFile } from '../utils/exportUtils';
import { importAllDataFromJSON } from '../utils/storage';
import { ConfirmModal } from './ConfirmModal';
import {
  Search,
  FileSpreadsheet,
  FileText,
  Trash2,
  Edit3,
  Printer,
  Download,
  Upload,
  FolderOpen,
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Clock,
  RotateCcw,
  Check,
  X
} from 'lucide-react';

interface RecordsTableProps {
  records: PetRegistrationFormData[];
  activeId: string;
  onSelectRecord: (record: PetRegistrationFormData) => void;
  onRequestDeleteRecord?: (id: string, firestoreDocId?: string, reason?: string) => void;
  onApproveDeleteRecord?: (id: string, firestoreDocId?: string) => void;
  onCancelDeleteRecord?: (id: string, firestoreDocId?: string) => void;
  onDeleteRecord?: (id: string, firestoreDocId?: string) => void;
  onRefreshRecords: () => void;
  onPrintRecord: (record: PetRegistrationFormData) => void;
  isFirebaseConnected?: boolean;
}

export const RecordsTable: React.FC<RecordsTableProps> = ({
  records,
  activeId,
  onSelectRecord,
  onRequestDeleteRecord,
  onApproveDeleteRecord,
  onCancelDeleteRecord,
  onDeleteRecord,
  onRefreshRecords,
  onPrintRecord,
  isFirebaseConnected = true,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState<'all' | 'dog' | 'cat'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'pending'>('all');
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modal states
  const [requestDeleteModal, setRequestDeleteModal] = useState<{
    id: string;
    firestoreDocId?: string;
    ownerName: string;
  } | null>(null);
  const [requestReason, setRequestReason] = useState<string>('');

  const [approveDeleteModal, setApproveDeleteModal] = useState<{
    id: string;
    firestoreDocId?: string;
    ownerName: string;
  } | null>(null);

  const [cancelDeleteModal, setCancelDeleteModal] = useState<{
    id: string;
    firestoreDocId?: string;
    ownerName: string;
  } | null>(null);

  // Counts
  const totalApps = records.length;
  const pendingCount = records.filter((r) => r.deletionStatus === 'pending_deletion').length;
  const activeCount = totalApps - pendingCount;
  const totalDogs = records.reduce((acc, r) => acc + (r.petCounts.dogMale || 0) + (r.petCounts.dogFemale || 0), 0);
  const totalCats = records.reduce((acc, r) => acc + (r.petCounts.catMale || 0) + (r.petCounts.catFemale || 0), 0);

  // Filter records
  const filteredRecords = records.filter((rec) => {
    const isPending = rec.deletionStatus === 'pending_deletion';

    // Status filter
    if (statusFilter === 'active' && isPending) return false;
    if (statusFilter === 'pending' && !isPending) return false;

    // Species filter
    if (speciesFilter === 'dog' && !(rec.petCounts.dogMale > 0 || rec.petCounts.dogFemale > 0)) {
      return false;
    }
    if (speciesFilter === 'cat' && !(rec.petCounts.catMale > 0 || rec.petCounts.catFemale > 0)) {
      return false;
    }

    // Search query
    const ownerFull = `${rec.owner.prefix}${rec.owner.firstName} ${rec.owner.lastName}`.toLowerCase();
    const citizenId = rec.owner.citizenId.toLowerCase();
    const location = rec.writtenAt.toLowerCase();
    const petNames = rec.pets.map((p) => p.name.toLowerCase()).join(' ');
    const search = searchTerm.toLowerCase();

    return (
      !search ||
      ownerFull.includes(search) ||
      citizenId.includes(search) ||
      location.includes(search) ||
      petNames.includes(search)
    );
  });

  // Action handlers
  const handleConfirmRequestDelete = () => {
    if (!requestDeleteModal) return;
    if (onRequestDeleteRecord) {
      onRequestDeleteRecord(
        requestDeleteModal.id,
        requestDeleteModal.firestoreDocId,
        requestReason || 'ผู้ใช้ส่งคำขอลบข้อมูล'
      );
    }
    setRequestDeleteModal(null);
    setRequestReason('');
  };

  const handleConfirmApproveDelete = () => {
    if (!approveDeleteModal) return;
    if (onApproveDeleteRecord) {
      onApproveDeleteRecord(approveDeleteModal.id, approveDeleteModal.firestoreDocId);
    } else if (onDeleteRecord) {
      onDeleteRecord(approveDeleteModal.id, approveDeleteModal.firestoreDocId);
    }
    setApproveDeleteModal(null);
  };

  const handleConfirmCancelDelete = () => {
    if (!cancelDeleteModal) return;
    if (onCancelDeleteRecord) {
      onCancelDeleteRecord(cancelDeleteModal.id, cancelDeleteModal.firestoreDocId);
    }
    setCancelDeleteModal(null);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = importAllDataFromJSON(content);
        if (success) {
          setToastMsg('นำเข้าข้อมูลสำเร็จ');
          setTimeout(() => setToastMsg(null), 2500);
          onRefreshRecords();
        } else {
          setToastMsg('รูปแบบไฟล์ JSON ไม่ถูกต้อง');
          setTimeout(() => setToastMsg(null), 3000);
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5 pb-16">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="p-3 bg-slate-900 text-white rounded-xl text-xs font-semibold shadow-md flex items-center justify-between">
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg(null)} className="text-slate-400 hover:text-white ml-2 cursor-pointer">✕</button>
        </div>
      )}

      {/* Top Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">จำนวนคำขอทั้งหมด</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{totalApps}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">แบบคำขอในระบบ</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-xs font-medium text-blue-600">สุนัขทั้งหมด</div>
          <div className="text-2xl font-bold text-blue-900 mt-1">{totalDogs}</div>
          <div className="text-[11px] text-blue-500 mt-0.5">ตัว (รวมผู้และเมีย)</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-xs font-medium text-purple-600">แมวทั้งหมด</div>
          <div className="text-2xl font-bold text-purple-900 mt-1">{totalCats}</div>
          <div className="text-[11px] text-purple-500 mt-0.5">ตัว (รวมผู้และเมีย)</div>
        </div>

        {/* Pending Deletions Card */}
        <div
          onClick={() => setStatusFilter(statusFilter === 'pending' ? 'all' : 'pending')}
          className={`border rounded-xl p-4 shadow-2xs transition cursor-pointer ${
            pendingCount > 0
              ? 'bg-amber-50/70 border-amber-300 hover:bg-amber-100/60'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
          title="คลิกเพื่อกรองเฉพาะรายการที่รอ Admin อนุมัติลบ"
        >
          <div className="text-xs font-medium flex items-center justify-between">
            <span className={pendingCount > 0 ? 'text-amber-900 font-bold' : 'text-slate-500'}>
              คำขอรออนุมัติลบ
            </span>
            {pendingCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
            )}
          </div>
          <div className={`text-2xl font-bold mt-1 ${pendingCount > 0 ? 'text-amber-950' : 'text-slate-800'}`}>
            {pendingCount}
          </div>
          <div className="text-[11px] mt-0.5 text-amber-700 font-medium">
            {pendingCount > 0 ? '⚠️ ต้องมี Admin อนุมัติ' : 'ไม่มีรายการค้างอนุมัติ'}
          </div>
        </div>
      </div>

      {/* Admin Mode Switch & Status Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-xl transition ${isAdminMode ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>
            {isAdminMode ? <ShieldAlert className="w-5 h-5 text-amber-700" /> : <Shield className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-900">
                {isAdminMode ? 'โหมดผู้ดูแลระบบ (Admin Mode) เปิดใช้งานอยู่' : 'โหมดผู้ใช้งานทั่วไป'}
              </span>
              {isAdminMode && (
                <span className="text-[10px] font-bold bg-amber-500 text-white px-2 py-0.5 rounded-full">
                  มีสิทธิ์อนุมัติลบ
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {isAdminMode
                ? 'ท่านสามารถกด "อนุมัติลบถาวร" หรือ "ยกเลิกคำขอลบ" เพื่อจัดการรายการคำขอได้โดยตรง'
                : 'เมื่อผู้ใช้กดลบข้อมูล ระบบจะไม่ลบทันที แต่จะส่งคำขอไปให้อนุมัติ เพื่อป้องกันการลบผิดพลาด'}
            </p>
          </div>
        </div>

        {/* Admin Toggle Switch */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-600">สลับโหมด:</span>
          <button
            onClick={() => setIsAdminMode(!isAdminMode)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer ${
              isAdminMode
                ? 'bg-amber-600 hover:bg-amber-700 text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{isAdminMode ? 'ออกจากโหมด Admin' : 'เข้าสู่โหมด Admin (อนุมัติลบ)'}</span>
          </button>
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search & Filter */}
        <div className="flex flex-1 items-center gap-2 flex-wrap sm:flex-nowrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ค้นหาชื่อเจ้าของ, เลขบัตรประชาชน, ชื่อสัตว์ หรือสถานที่..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {/* Status Filter Tabs */}
          <div className="inline-flex items-center bg-slate-100 p-1 rounded-lg text-xs gap-0.5">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-2.5 py-1 rounded transition cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-white shadow text-slate-900 font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ทั้งหมด ({records.length})
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-2.5 py-1 rounded transition cursor-pointer ${
                statusFilter === 'active'
                  ? 'bg-white shadow text-emerald-800 font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ปกติ ({activeCount})
            </button>
            <button
              onClick={() => setStatusFilter('pending')}
              className={`px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1 ${
                statusFilter === 'pending'
                  ? 'bg-amber-500 text-white font-bold shadow'
                  : 'text-amber-800 hover:bg-amber-100/80 font-medium'
              }`}
            >
              <span>รออนุมัติลบ</span>
              {pendingCount > 0 && (
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${statusFilter === 'pending' ? 'bg-amber-700 text-white' : 'bg-amber-200 text-amber-900'}`}>
                  {pendingCount}
                </span>
              )}
            </button>
          </div>

          {/* Species Filter */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
            <button
              onClick={() => setSpeciesFilter('all')}
              className={`px-2 py-1 rounded transition cursor-pointer ${speciesFilter === 'all' ? 'bg-white shadow text-slate-900 font-bold' : 'text-slate-600'}`}
            >
              ทุกชนิด
            </button>
            <button
              onClick={() => setSpeciesFilter('dog')}
              className={`px-2 py-1 rounded transition cursor-pointer ${speciesFilter === 'dog' ? 'bg-white shadow text-blue-700 font-bold' : 'text-slate-600'}`}
            >
              สุนัข
            </button>
            <button
              onClick={() => setSpeciesFilter('cat')}
              className={`px-2 py-1 rounded transition cursor-pointer ${speciesFilter === 'cat' ? 'bg-white shadow text-purple-700 font-bold' : 'text-slate-600'}`}
            >
              แมว
            </button>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => exportRegistrationsToExcel(records)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold shadow-2xs transition cursor-pointer"
            title="ส่งออกเป็นไฟล์ Excel 2 แผ่นงาน (สรุปคำขอ + รายการสัตว์)"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            ส่งออก .xlsx
          </button>

          <button
            onClick={() => exportRegistrationsToCSV(records)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold shadow-2xs transition cursor-pointer"
            title="ส่งออกเป็นไฟล์ CSV รองรับภาษาไทย UTF-8"
          >
            <FileText className="w-3.5 h-3.5" />
            ส่งออก .csv
          </button>

          <button
            onClick={() => downloadJSONFile(records, `สำรองข้อมูล_ทะเบียนสัตว์_${new Date().toISOString().slice(0, 10)}.json`)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition cursor-pointer"
            title="สำรองข้อมูล JSON ทั้งหมด"
          >
            <Download className="w-3.5 h-3.5" />
            สำรอง JSON
          </button>

          <label className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium cursor-pointer transition">
            <Upload className="w-3.5 h-3.5" />
            นำเข้า JSON
            <input
              type="file"
              accept=".json"
              onChange={handleImportJson}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Records Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs md:text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 font-semibold">ลำดับ</th>
                <th className="py-3 px-4 font-semibold">ชื่อเจ้าของ / ผู้ยื่น</th>
                <th className="py-3 px-4 font-semibold">สถานะ</th>
                <th className="py-3 px-4 font-semibold">เลขบัตรประชาชน</th>
                <th className="py-3 px-4 font-semibold">จำนวนสัตว์</th>
                <th className="py-3 px-4 font-semibold">รายชื่อสัตว์เลี้ยง</th>
                <th className="py-3 px-4 font-semibold">สถานที่ยื่น</th>
                <th className="py-3 px-4 font-semibold">วันที่</th>
                <th className="py-3 px-4 font-semibold text-right">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <FolderOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    {statusFilter === 'pending'
                      ? 'ไม่มีรายการที่รอ Admin อนุมัติลบ'
                      : 'ไม่พบรายการข้อมูลที่ตรงกับเงื่อนไขค้นหา'}
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec, index) => {
                  const isActive = rec.id === activeId;
                  const isPending = rec.deletionStatus === 'pending_deletion';
                  const ownerName = `${rec.owner.prefix}${rec.owner.firstName} ${rec.owner.lastName}`.trim() || 'ไม่ระบุชื่อ';
                  const totalDog = (rec.petCounts.dogMale || 0) + (rec.petCounts.dogFemale || 0);
                  const totalCat = (rec.petCounts.catMale || 0) + (rec.petCounts.catFemale || 0);

                  return (
                    <tr
                      key={rec.firestoreDocId ? `fs-${rec.firestoreDocId}` : `rec-${rec.id || 'reg'}-${index}`}
                      className={`transition ${
                        isPending
                          ? 'bg-amber-50/50 hover:bg-amber-100/40 border-l-4 border-l-amber-500'
                          : isActive
                          ? 'bg-blue-50/40 font-medium hover:bg-blue-50/60'
                          : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="py-3 px-4 text-slate-500 font-mono">
                        {index + 1}
                      </td>

                      <td className="py-3 px-4 font-medium text-slate-900">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span>{ownerName}</span>
                          {isActive && (
                            <span className="inline-flex items-center text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-semibold">
                              กำลังเลือก
                            </span>
                          )}
                        </div>
                        {isPending && rec.deletionReason && (
                          <div className="text-[11px] text-amber-800 font-normal mt-0.5">
                            เหตุผล: {rec.deletionReason}
                          </div>
                        )}
                      </td>

                      {/* Status Column */}
                      <td className="py-3 px-4">
                        {isPending ? (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300"
                            title={rec.deletionRequestedAt ? `ขอลบเมื่อ: ${new Date(rec.deletionRequestedAt).toLocaleString('th-TH')}` : 'รอ Admin อนุมัติลบ'}
                          >
                            <Clock className="w-3 h-3 text-amber-600" />
                            รออนุมัติลบ
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            ปกติ
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 font-mono text-slate-600 text-xs">
                        {rec.owner.citizenId || '-'}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 text-xs">
                          {totalDog > 0 && (
                            <span className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-medium">
                              🐕 {totalDog}
                            </span>
                          )}
                          {totalCat > 0 && (
                            <span className="bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded font-medium">
                              🐈 {totalCat}
                            </span>
                          )}
                          {totalDog === 0 && totalCat === 0 && (
                            <span className="text-slate-400">-</span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-slate-700 max-w-xs truncate text-xs">
                        {rec.pets.map((p) => p.name || 'ไม่ระบุ').join(', ') || '-'}
                      </td>

                      <td className="py-3 px-4 text-slate-600 text-xs max-w-xs truncate">
                        {rec.writtenAt || '-'}
                      </td>

                      <td className="py-3 px-4 text-slate-600 text-xs whitespace-nowrap">
                        {rec.day} {rec.month} {rec.year}
                      </td>

                      {/* Action Buttons Column */}
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => onSelectRecord(rec)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg text-xs font-medium transition cursor-pointer"
                            title="เปิดแก้ไขในแบบฟอร์ม"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>แก้ไข</span>
                          </button>

                          <button
                            onClick={() => onPrintRecord(rec)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-medium transition cursor-pointer"
                            title="ดูเอกสารทางการ A4 เพื่อพิมพ์"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>พิมพ์</span>
                          </button>

                          {/* Deletion Workflow Buttons */}
                          {isPending ? (
                            isAdminMode ? (
                              <>
                                {/* Admin Mode: Approve Delete */}
                                <button
                                  onClick={() => {
                                    setApproveDeleteModal({
                                      id: rec.id,
                                      firestoreDocId: rec.firestoreDocId,
                                      ownerName,
                                    });
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-white bg-rose-600 hover:bg-rose-700 rounded-lg text-xs font-bold transition shadow-xs cursor-pointer active:scale-95"
                                  title="อนุมัติลบข้อมูลนี้ออกจากระบบถาวร"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>อนุมัติลบ</span>
                                </button>

                                {/* Admin Mode: Reject / Cancel Request */}
                                <button
                                  onClick={() => {
                                    setCancelDeleteModal({
                                      id: rec.id,
                                      firestoreDocId: rec.firestoreDocId,
                                      ownerName,
                                    });
                                  }}
                                  className="inline-flex items-center gap-1 px-2 py-1 text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-medium transition cursor-pointer"
                                  title="ยกเลิกคำขอลบ คืนสถานะข้อมูลเป็นปกติ"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>ยกเลิกคำขอ</span>
                                </button>
                              </>
                            ) : (
                              /* Regular User: Pending badge with Cancel Request option */
                              <button
                                onClick={() => {
                                  setCancelDeleteModal({
                                    id: rec.id,
                                    firestoreDocId: rec.firestoreDocId,
                                    ownerName,
                                  });
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-amber-800 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg text-xs font-medium transition cursor-pointer"
                                title="คลิกเพื่อยกเลิกคำขอลบและคืนสถานะข้อมูล"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>ยกเลิกคำขอลบ</span>
                              </button>
                            )
                          ) : (
                            /* Normal Active Record: Request Delete */
                            isAdminMode ? (
                              <button
                                onClick={() => {
                                  setApproveDeleteModal({
                                    id: rec.id,
                                    firestoreDocId: rec.firestoreDocId,
                                    ownerName,
                                  });
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg text-xs font-semibold transition active:scale-95 cursor-pointer"
                                title="ลบข้อมูลทันที (สิทธิ์ Admin)"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                                <span>ลบข้อมูล (Admin)</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  setRequestDeleteModal({
                                    id: rec.id,
                                    firestoreDocId: rec.firestoreDocId,
                                    ownerName,
                                  });
                                  setRequestReason('');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg text-xs font-semibold transition active:scale-95 cursor-pointer"
                                title="ส่งคำขอให้อนุมัติลบข้อมูล"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-amber-600" />
                                <span>ขอลบข้อมูล</span>
                              </button>
                            )
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 1. Modal: ส่งคำขออนุมัติลบข้อมูล (สำหรับผู้ใช้) */}
      {requestDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setRequestDeleteModal(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-start gap-3.5">
              <div className="p-3 bg-amber-100 text-amber-800 rounded-xl shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-bold text-slate-900 leading-tight">
                  ส่งคำขออนุมัติลบข้อมูล
                </h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  รายการคำขอของ <strong>"{requestDeleteModal.ownerName}"</strong> จะยังไม่ถูกลบออกจากระบบทันที แต่จะเปลี่ยนสถานะเป็น <strong>"รออนุมัติลบ"</strong> เพื่อให้ผู้ดูแลระบบ (Admin) ตรวจสอบก่อน
                </p>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                เหตุผลในการขอลบข้อมูล (ระบุเพิ่มเติมได้):
              </label>
              <textarea
                value={requestReason}
                onChange={(e) => setRequestReason(e.target.value)}
                placeholder="เช่น บันทึกซ้ำ, กรอกข้อมูลผิด, เจ้าของขอยกเลิกคำขอขึ้นทะเบียน..."
                rows={3}
                className="w-full p-2.5 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setRequestDeleteModal(null)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleConfirmRequestDelete}
                className="flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs transition active:scale-95 cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>ยืนยันส่งคำขอลบ</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Modal: อนุมัติลบข้อมูลถาวร (สำหรับ Admin) */}
      <ConfirmModal
        isOpen={approveDeleteModal !== null}
        title="อนุมัติลบข้อมูลออกจากระบบ (ถาวร)"
        message={`คุณในฐานะผู้ดูแลระบบ (Admin) ต้องการอนุมัติลบคำขอของ "${approveDeleteModal?.ownerName || ''}" ออกจากระบบและฐานข้อมูล Firebase ถาวรใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`}
        confirmText="อนุมัติลบถาวร"
        cancelText="ยกเลิก"
        isDanger={true}
        onConfirm={handleConfirmApproveDelete}
        onCancel={() => setApproveDeleteModal(null)}
      />

      {/* 3. Modal: ยกเลิกคำขอลบ (คืนสถานะเป็นปกติ) */}
      <ConfirmModal
        isOpen={cancelDeleteModal !== null}
        title="ยกเลิกคำขอลบข้อมูล"
        message={`ต้องการยกเลิกคำขอลบของ "${cancelDeleteModal?.ownerName || ''}" และคืนสถานะเป็นคำขอปกติใช่หรือไม่?`}
        confirmText="ยืนยันคืนสถานะปกติ"
        cancelText="ปิด"
        isDanger={false}
        onConfirm={handleConfirmCancelDelete}
        onCancel={() => setCancelDeleteModal(null)}
      />
    </div>
  );
};
