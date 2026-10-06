import * as XLSX from 'xlsx';
import { PetRegistrationFormData } from '../types/form';

export function exportRegistrationsToExcel(records: PetRegistrationFormData[], filename = 'ข้อมูลแบบคำขอขึ้นทะเบียนสุนัข-แมว.xlsx') {
  // Sheet 1: Owner and application summary
  const summaryRows = records.map((rec, index) => {
    const ownerName = `${rec.owner.prefix}${rec.owner.firstName} ${rec.owner.lastName}`.trim();
    const totalDogs = (rec.petCounts.dogMale || 0) + (rec.petCounts.dogFemale || 0);
    const totalCats = (rec.petCounts.catMale || 0) + (rec.petCounts.catFemale || 0);

    return {
      'ลำดับ': index + 1,
      'รหัสคำขอ': rec.id,
      'เขียนที่': rec.writtenAt,
      'วันที่': `${rec.day} ${rec.month} ${rec.year}`,
      'ชื่อ-นามสกุลเจ้าของ': ownerName,
      'เลขประจำตัวประชาชน': rec.owner.citizenId,
      'เบอร์โทรศัพท์': rec.owner.idCardAddress.telephone || rec.currentPetAddress.telephone,
      'ที่อยู่ตามบัตร': `${rec.owner.idCardAddress.houseNo} ม.${rec.owner.idCardAddress.moo || '-'} ${rec.owner.idCardAddress.subdistrict} ${rec.owner.idCardAddress.district} ${rec.owner.idCardAddress.province}`,
      'ที่อยู่เลี้ยงสัตว์': `${rec.currentPetAddress.houseNo} ม.${rec.currentPetAddress.moo || '-'} ${rec.currentPetAddress.subdistrict} ${rec.currentPetAddress.district} ${rec.currentPetAddress.province}`,
      'สุนัขตัวผู้': rec.petCounts.dogMale,
      'สุนัขตัวเมีย': rec.petCounts.dogFemale,
      'รวมสุนัข': totalDogs,
      'แมวตัวผู้': rec.petCounts.catMale,
      'แมวตัวเมีย': rec.petCounts.catFemale,
      'รวมแมว': totalCats,
      'รวมสัตว์เลี้ยงทั้งหมด': totalDogs + totalCats,
      'จำนวนสัตว์ที่ระบุรายละเอียด': rec.pets.length,
      'ชื่อสัตว์เลี้ยง': rec.pets.map(p => p.name || 'ไม่ระบุ').join(', '),
      'วันที่บันทึก': new Date(rec.updatedAt || rec.createdAt).toLocaleDateString('th-TH'),
    };
  });

  // Sheet 2: Detailed pet list
  const petRows: any[] = [];
  records.forEach((rec, recIndex) => {
    const ownerName = `${rec.owner.prefix}${rec.owner.firstName} ${rec.owner.lastName}`.trim();
    rec.pets.forEach((pet, petIndex) => {
      petRows.push({
        'ลำดับรายการ': recIndex + 1,
        'รหัสคำขอ': rec.id,
        'เจ้าของ': ownerName,
        'สัตว์ตัวที่': pet.petIndex || (petIndex + 1),
        'ชนิดสัตว์': pet.species,
        'ชื่อสัตว์': pet.name,
        'สายพันธุ์': pet.breed,
        'เพศ': pet.gender,
        'สี': pet.color,
        'ลักษณะ/ตำหนิ': pet.marking,
        'วันเดือนปีเกิด': pet.birthDate,
        'อายุ (ปี)': pet.ageYears,
        'สถานะการฉีดวัคซีน': pet.rabiesVaccine.status,
        'วันที่ฉีดวัคซีน': pet.rabiesVaccine.vaccinatedDate,
        'ชื่อวัคซีน': pet.rabiesVaccine.vaccineName,
        'ชุดที่ผลิต (Lot No.)': pet.rabiesVaccine.lotNumber,
        'วันหมดอายุวัคซีน': pet.rabiesVaccine.expirationDate,
        'ชื่อผู้ฉีด': pet.rabiesVaccine.doctorName,
        'ประเภทผู้ฉีด': pet.rabiesVaccine.doctorRole,
        'เลขใบอนุญาต/ตำแหน่ง': pet.rabiesVaccine.licenseNo,
        'สัตวแพทย์ผู้รับผิดชอบ': pet.rabiesVaccine.supervisorVetName,
        'สถานพยาบาลสัตว์/หน่วยงาน': pet.rabiesVaccine.clinicNameAndAddress,
        'การผ่าตัดทำหมัน': pet.sterilization,
      });
    });
  });

  const workbook = XLSX.utils.book_new();
  const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
  const petsSheet = XLSX.utils.json_to_sheet(petRows);

  XLSX.utils.book_append_sheet(workbook, summarySheet, 'รายการคำขอขึ้นทะเบียน');
  XLSX.utils.book_append_sheet(workbook, petsSheet, 'รายละเอียดสัตว์เลี้ยง');

  XLSX.writeFile(workbook, filename);
}

export function exportRegistrationsToCSV(records: PetRegistrationFormData[], filename = 'ข้อมูลแบบคำขอขึ้นทะเบียนสุนัข-แมว.csv') {
  const headers = [
    'ลำดับ',
    'วันที่ยื่น',
    'สถานที่ยื่น',
    'ชื่อเจ้าของ',
    'เลขบัตรประชาชน',
    'เบอร์โทรศัพท์',
    'สุนัขผู้',
    'สุนัขเมีย',
    'แมวผู้',
    'แมวเมีย',
    'รวมสัตว์เลี้ยง',
    'รายชื่อสัตว์เลี้ยง',
  ];

  const rows = records.map((rec, index) => {
    const ownerName = `"${rec.owner.prefix}${rec.owner.firstName} ${rec.owner.lastName}"`.trim();
    const dateStr = `"${rec.day} ${rec.month} ${rec.year}"`;
    const total = (rec.petCounts.dogMale || 0) + (rec.petCounts.dogFemale || 0) + (rec.petCounts.catMale || 0) + (rec.petCounts.catFemale || 0);
    const petNames = `"${rec.pets.map(p => `${p.species} ${p.name || ''}`).join('; ')}"`;

    return [
      index + 1,
      dateStr,
      `"${rec.writtenAt}"`,
      ownerName,
      `"${rec.owner.citizenId}"`,
      `"${rec.owner.idCardAddress.telephone || rec.currentPetAddress.telephone}"`,
      rec.petCounts.dogMale,
      rec.petCounts.dogFemale,
      rec.petCounts.catMale,
      rec.petCounts.catFemale,
      total,
      petNames,
    ].join(',');
  });

  // Include UTF-8 BOM so Excel opens Thai characters without garbled font!
  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadJSONFile(data: any, filename = 'backup_pet_registrations.json') {
  const str = JSON.stringify(data, null, 2);
  const blob = new Blob([str], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
