import React, { useState } from 'react';
import { PetRegistrationFormData } from '../types/form';
import { exportRegistrationsToExcel, exportRegistrationsToCSV, downloadJSONFile } from '../utils/exportUtils';
import { importAllDataFromJSON } from '../utils/storage';
import {
  Search,
  FileSpreadsheet,
  FileText,
  Trash2,
  Edit3,
  Printer,
  Download,
  Upload,
  Eye,
  CheckCircle,
  FolderOpen
} from 'lucide-react';

interface RecordsTableProps {
  records: PetRegistrationFormData[];
  activeId: string;
  onSelectRecord: (record: PetRegistrationFormData) => void;
  onDeleteRecord: (id: string) => void;
  onRefreshRecords: () => void;
  onPrintRecord: (record: PetRegistrationFormData) => void;
}

export const RecordsTable: React.FC<RecordsTableProps> = ({
  records,
  activeId,
  onSelectRecord,
  onDeleteRecord,
  onRefreshRecords,
  onPrintRecord,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState<'all' | 'dog' | 'cat'>('all');

  // Filter records
  const filteredRecords = records.filter((rec) => {
    const ownerFull = `${rec.owner.prefix}${rec.owner.firstName} ${rec.owner.lastName}`.toLowerCase();
    const citizenId = rec.owner.citizenId.toLowerCase();
    const location = rec.writtenAt.toLowerCase();
    const petNames = rec.pets.map((p) => p.name.toLowerCase()).join(' ');
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      !search ||
      ownerFull.includes(search) ||
      citizenId.includes(search) ||
      location.includes(search) ||
      petNames.includes(search);

    if (!matchesSearch) return false;

    if (speciesFilter === 'dog') {
      return (rec.petCounts.dogMale > 0 || rec.petCounts.dogFemale > 0);
    }
    if (speciesFilter === 'cat') {
      return (rec.petCounts.catMale > 0 || rec.petCounts.catFemale > 0);
    }

    return true;
  });

  // Calculate stats
  const totalApps = records.length;
  const totalDogs = records.reduce((acc, r) => acc + (r.petCounts.dogMale || 0) + (r.petCounts.dogFemale || 0), 0);
  const totalCats = records.reduce((acc, r) => acc + (r.petCounts.catMale || 0) + (r.petCounts.catFemale || 0), 0);
  const totalPets = totalDogs + totalCats;

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = importAllDataFromJSON(content);
        if (success) {
          alert('นำเข้าข้อมูลสำเร็จ');
          onRefreshRecords();
        } else {
          alert('รูปแบบไฟล์ JSON ไม่ถูกต้อง');
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5 pb-16">
      {/* Top Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">จำนวนคำขอทั้งหมด</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{totalApps}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">แบบคำขอขึ้นทะเบียน</div>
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

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-xs font-medium text-emerald-600">รวมสัตว์เลี้ยงขึ้นทะเบียน</div>
          <div className="text-2xl font-bold text-emerald-900 mt-1">{totalPets}</div>
          <div className="text-[11px] text-emerald-500 mt-0.5">สุนัขและแมวทั้งหมด</div>
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search & Filter */}
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ค้นหาชื่อเจ้าของ, เลขบัตรประชาชน, ชื่อสัตว์ หรือสถานที่..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
            <button
              onClick={() => setSpeciesFilter('all')}
              className={`px-2.5 py-1 rounded transition ${speciesFilter === 'all' ? 'bg-white shadow text-slate-900 font-bold' : 'text-slate-600'}`}
            >
              ทั้งหมด
            </button>
            <button
              onClick={() => setSpeciesFilter('dog')}
              className={`px-2.5 py-1 rounded transition ${speciesFilter === 'dog' ? 'bg-white shadow text-blue-700 font-bold' : 'text-slate-600'}`}
            >
              สุนัข
            </button>
            <button
              onClick={() => setSpeciesFilter('cat')}
              className={`px-2.5 py-1 rounded transition ${speciesFilter === 'cat' ? 'bg-white shadow text-purple-700 font-bold' : 'text-slate-600'}`}
            >
              แมว
            </button>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => exportRegistrationsToExcel(records)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold shadow-2xs transition"
            title="ส่งออกเป็นไฟล์ Excel 2 แผ่นงาน (สรุปคำขอ + รายการสัตว์)"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            ส่งออก .xlsx
          </button>

          <button
            onClick={() => exportRegistrationsToCSV(records)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold shadow-2xs transition"
            title="ส่งออกเป็นไฟล์ CSV รองรับภาษาไทย UTF-8"
          >
            <FileText className="w-3.5 h-3.5" />
            ส่งออก .csv
          </button>

          <button
            onClick={() => downloadJSONFile(records, `สำรองข้อมูล_ทะเบียนสัตว์_${new Date().toISOString().slice(0, 10)}.json`)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition"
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
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <FolderOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    ไม่พบรายการข้อมูลที่ตรงกับเงื่อนไขค้นหา
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec, index) => {
                  const isActive = rec.id === activeId;
                  const ownerName = `${rec.owner.prefix}${rec.owner.firstName} ${rec.owner.lastName}`.trim() || 'ไม่ระบุชื่อ';
                  const totalDog = (rec.petCounts.dogMale || 0) + (rec.petCounts.dogFemale || 0);
                  const totalCat = (rec.petCounts.catMale || 0) + (rec.petCounts.catFemale || 0);

                  return (
                    <tr
                      key={rec.id}
                      className={`hover:bg-slate-50/80 transition ${
                        isActive ? 'bg-blue-50/40 font-medium' : ''
                      }`}
                    >
                      <td className="py-3 px-4 text-slate-500 font-mono">
                        {index + 1}
                      </td>

                      <td className="py-3 px-4 font-medium text-slate-900">
                        {ownerName}
                        {isActive && (
                          <span className="ml-2 inline-flex items-center text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-semibold">
                            กำลังเลือก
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

                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => onSelectRecord(rec)}
                            className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition"
                            title="เปิดแก้ไขในแบบฟอร์ม"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => onPrintRecord(rec)}
                            className="p-1.5 text-slate-700 hover:text-slate-950 hover:bg-slate-100 rounded-lg transition"
                            title="ดูเอกสารทางการ A4 เพื่อพิมพ์"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => {
                              if (window.confirm(`ต้องการลบรายการของ "${ownerName}" หรือไม่?`)) {
                                onDeleteRecord(rec.id);
                              }
                            }}
                            className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition"
                            title="ลบรายการนี้"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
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
    </div>
  );
};
