export interface AddressInfo {
  houseNo: string;
  moo: string;
  villageBuilding: string;
  soiRoad: string;
  subdistrict: string;
  district: string;
  province: string;
  postalCode: string;
  telephone: string;
}

export interface PetVaccineInfo {
  status: 'ฉีดมาแล้ว' | 'ฉีดวันที่ขึ้นทะเบียน' | '';
  vaccinatedDate: string;
  vaccineName: string;
  lotNumber: string;
  expirationDate: string;
  doctorName: string;
  doctorRole: 'สัตวแพทย์' | 'อาสาปศุสัตว์' | '';
  licenseNo: string; // ตำแหน่ง / เลขที่ใบอนุญาต
  supervisorVetName: string; // สัตวแพทย์ผู้รับผิดชอบ
  clinicNameAndAddress: string; // ที่หน่วยงานหรือสถานพยาบาลสัตว์ชื่อ/ที่อยู่
}

export interface PetDetail {
  id: string;
  petIndex: number; // 1, 2, 3, ...
  species: 'สุนัข' | 'แมว';
  name: string;
  breed: string;
  gender: 'ผู้' | 'เมีย';
  color: string;
  marking: string; // ลักษณะ / ตำหนิ
  birthDate: string; // วันเดือนปีเกิด
  ageYears: string; // อายุ (ปี)
  rabiesVaccine: PetVaccineInfo;
  sterilization: 'ไม่ได้ผ่าตัดทำหมัน' | 'ผ่าตัดทำหมัน' | '';
}

export interface PetRegistrationFormData {
  id: string;
  firestoreDocId?: string;
  createdAt: string;
  updatedAt: string;

  // Header info
  writtenAt: string; // เขียนที่
  day: string; // วันที่
  month: string; // เดือน
  year: string; // พ.ศ.

  // ๑. ประวัติเจ้าของ
  owner: {
    prefix: string; // นาย / นาง / นางสาว
    firstName: string;
    lastName: string;
    citizenId: string; // 13 หลัก
    idCardAddress: AddressInfo;
  };

  // ๒. ข้อมูลด้านสัตว์เลี้ยง
  petCounts: {
    dogMale: number;
    dogFemale: number;
    catMale: number;
    catFemale: number;
  };
  currentPetAddress: AddressInfo;

  // ๓. ข้อมูลการขึ้นทะเบียน (สำหรับเจ้าหน้าที่)
  pets: PetDetail[];

  // ลายมือชื่อ
  ownerSignatureName: string;
  officerSignatureName: string;

  // สถานะการขอลบและอนุมัติลบ (Admin Approval Workflow)
  deletionStatus?: 'active' | 'pending_deletion';
  deletionRequestedAt?: string;
  deletionReason?: string;
  deletionRequestedBy?: string;
}

export const createEmptyPet = (index: number): PetDetail => ({
  id: `pet-${Date.now()}-${index}-${Math.random().toString(36).substr(2, 4)}`,
  petIndex: index,
  species: 'สุนัข',
  name: '',
  breed: '',
  gender: 'ผู้',
  color: '',
  marking: '',
  birthDate: '',
  ageYears: '',
  rabiesVaccine: {
    status: 'ฉีดมาแล้ว',
    vaccinatedDate: '',
    vaccineName: '',
    lotNumber: '',
    expirationDate: '',
    doctorName: '',
    doctorRole: 'สัตวแพทย์',
    licenseNo: '',
    supervisorVetName: '',
    clinicNameAndAddress: '',
  },
  sterilization: 'ผ่าตัดทำหมัน',
});

export const getInitialFormData = (): PetRegistrationFormData => {
  const now = new Date();
  const thaiMonths = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const day = String(now.getDate());
  const month = thaiMonths[now.getMonth()];
  const thaiYear = String(now.getFullYear() + 543);

  return {
    id: `reg-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),

    writtenAt: 'สำนักงานเขตบางรัก กรุงเทพมหานคร',
    day: day,
    month: month,
    year: thaiYear,

    owner: {
      prefix: 'นาย',
      firstName: '',
      lastName: '',
      citizenId: '',
      idCardAddress: {
        houseNo: '',
        moo: '',
        villageBuilding: '',
        soiRoad: '',
        subdistrict: '',
        district: '',
        province: '',
        postalCode: '',
        telephone: '',
      },
    },

    petCounts: {
      dogMale: 0,
      dogFemale: 0,
      catMale: 0,
      catFemale: 0,
    },

    currentPetAddress: {
      houseNo: '',
      moo: '',
      villageBuilding: '',
      soiRoad: '',
      subdistrict: '',
      district: '',
      province: '',
      postalCode: '',
      telephone: '',
    },

    pets: [createEmptyPet(1)],

    ownerSignatureName: '',
    officerSignatureName: '',
  };
};

export const sampleFormData: PetRegistrationFormData = {
  id: 'reg-sample-01',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),

  writtenAt: 'สำนักงานเขตบางรัก กรุงเทพมหานคร',
  day: '๑๕',
  month: 'พฤษภาคม',
  year: '๒๕๖๙',

  owner: {
    prefix: 'นาย',
    firstName: 'สมชาย',
    lastName: 'รักสัตว์เจริญ',
    citizenId: '1100500123456',
    idCardAddress: {
      houseNo: '88/12',
      moo: '3',
      villageBuilding: 'บ้านสวนริมน้ำ',
      soiRoad: 'สีลม 19',
      subdistrict: 'สีลม',
      district: 'บางรัก',
      province: 'กรุงเทพมหานคร',
      postalCode: '10500',
      telephone: '089-123-4567',
    },
  },

  petCounts: {
    dogMale: 1,
    dogFemale: 1,
    catMale: 1,
    catFemale: 0,
  },

  currentPetAddress: {
    houseNo: '88/12',
    moo: '3',
    villageBuilding: 'บ้านสวนริมน้ำ',
    soiRoad: 'สีลม 19',
    subdistrict: 'สีลม',
    district: 'บางรัก',
    province: 'กรุงเทพมหานคร',
    postalCode: '10500',
    telephone: '089-123-4567',
  },

  pets: [
    {
      id: 'pet-01',
      petIndex: 1,
      species: 'สุนัข',
      name: 'ช็อกโก้ (Choco)',
      breed: 'โกลเด้น รีทรีฟเวอร์',
      gender: 'ผู้',
      color: 'น้ำตาลทอง',
      marking: 'มีปานขาวที่อกซ้าย ปลอกคอสีแดง',
      birthDate: '15 มี.ค. 2565',
      ageYears: '4',
      rabiesVaccine: {
        status: 'ฉีดมาแล้ว',
        vaccinatedDate: '10 ม.ค. 2569',
        vaccineName: 'Rabisin',
        lotNumber: 'RB2026-08',
        expirationDate: '10 ม.ค. 2570',
        doctorName: 'น.สพ. วีระศักดิ์ สัตวแพทย์',
        doctorRole: 'สัตวแพทย์',
        licenseNo: 'สพ. 12458/2558',
        supervisorVetName: '',
        clinicNameAndAddress: 'คลินิกรักษาสัตว์บางรัก 45 ถ.สีลม เขตบางรัก กทม.',
      },
      sterilization: 'ผ่าตัดทำหมัน',
    },
    {
      id: 'pet-02',
      petIndex: 2,
      species: 'สุนัข',
      name: 'ลัคกี้ (Lucky)',
      breed: 'พุดเดิ้ลผสม',
      gender: 'เมีย',
      color: 'ขาวล้วน',
      marking: 'หางกุด ขนหยิกยาว',
      birthDate: '20 ส.ค. 2566',
      ageYears: '3',
      rabiesVaccine: {
        status: 'ฉีดมาแล้ว',
        vaccinatedDate: '15 ก.พ. 2569',
        vaccineName: 'Defensor 3',
        lotNumber: 'DF9921',
        expirationDate: '15 ก.พ. 2570',
        doctorName: 'สพ.ญ. นลินี เมตตาสัตว์',
        doctorRole: 'สัตวแพทย์',
        licenseNo: 'สพ. 18992/2562',
        supervisorVetName: '',
        clinicNameAndAddress: 'รพ.สัตว์สุรวงศ์ เขตบางรัก กทม.',
      },
      sterilization: 'ผ่าตัดทำหมัน',
    },
    {
      id: 'pet-03',
      petIndex: 3,
      species: 'แมว',
      name: 'มีมี่ (Mimi)',
      breed: 'วิเชียรมาศ',
      gender: 'ผู้',
      color: 'น้ำตาลเข้มแต้มเทา',
      marking: 'ตาสีฟ้า แต้ม 9 จุดตามตำรา',
      birthDate: '1 เม.ย. 2567',
      ageYears: '2',
      rabiesVaccine: {
        status: 'ฉีดวันที่ขึ้นทะเบียน',
        vaccinatedDate: '15 พ.ค. 2569',
        vaccineName: 'Nobivac Rabies',
        lotNumber: 'NB8874-A',
        expirationDate: '15 พ.ค. 2570',
        doctorName: 'นายประสิทธิ์ ช่วยสัตว์',
        doctorRole: 'อาสาปศุสัตว์',
        licenseNo: '',
        supervisorVetName: 'น.สพ. ณัฐพล ชำนาญปศุสัตว์',
        clinicNameAndAddress: 'ศูนย์บริการสาธารณสุข 23 สำนักอนามัย กทม.',
      },
      sterilization: 'ไม่ได้ผ่าตัดทำหมัน',
    },
  ],

  ownerSignatureName: 'สมชาย รักสัตว์เจริญ',
  officerSignatureName: 'เจ้าหน้าที่ผู้รับขึ้นทะเบียน',
};
