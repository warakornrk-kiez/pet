import { AddressInfo } from '../types/form';

export const THAI_DIGITS = ['๐', '๑', '๒', '๓', '๔', '๕', '๖', '๗', '๘', '๙'];

export function toThaiNumber(val: string | number | undefined | null): string {
  if (val === undefined || val === null) return '';
  const str = String(val);
  return str.replace(/[0-9]/g, (char) => THAI_DIGITS[parseInt(char, 10)] || char);
}

export function toArabicNumber(val: string | number | undefined | null): string {
  if (val === undefined || val === null) return '';
  let str = String(val);
  THAI_DIGITS.forEach((thaiDigit, idx) => {
    str = str.split(thaiDigit).join(String(idx));
  });
  return str;
}

/**
 * Validates 13-digit Thai National ID using standard checksum algorithm
 */
export function validateThaiCitizenId(id: string): { isValid: boolean; message: string } {
  const cleanId = id.replace(/[^0-9]/g, '');
  if (!cleanId) {
    return { isValid: false, message: 'กรุณากรอกเลขประจำตัวประชาชน 13 หลัก' };
  }
  if (cleanId.length !== 13) {
    return { isValid: false, message: `กรอกไปแล้ว ${cleanId.length}/13 หลัก` };
  }

  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += parseInt(cleanId.charAt(i), 10) * (13 - i);
  }

  const checkDigit = (11 - (sum % 11)) % 10;
  const isMatch = checkDigit === parseInt(cleanId.charAt(12), 10);

  if (isMatch) {
    return { isValid: true, message: 'เลขประจำตัวประชาชนถูกต้อง' };
  } else {
    return { isValid: false, message: 'เลขประจำตัวประชาชนไม่ถูกต้องตามหลักตรวจสอบ (Checksum)' };
  }
}

/**
 * Format 13-digit ID to 1-xxxx-xxxxx-xx-x
 */
export function formatCitizenIdDisplay(id: string): string {
  const digits = id.replace(/[^0-9]/g, '');
  if (digits.length <= 1) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 1)}-${digits.slice(1)}`;
  if (digits.length <= 10) return `${digits.slice(0, 1)}-${digits.slice(1, 5)}-${digits.slice(5)}`;
  if (digits.length <= 12) return `${digits.slice(0, 1)}-${digits.slice(1, 5)}-${digits.slice(5, 10)}-${digits.slice(10)}`;
  return `${digits.slice(0, 1)}-${digits.slice(1, 5)}-${digits.slice(5, 10)}-${digits.slice(10, 12)}-${digits.slice(12, 13)}`;
}

export function formatFullAddress(addr: AddressInfo): string {
  const parts: string[] = [];
  if (addr.houseNo) parts.push(`บ้านเลขที่ ${addr.houseNo}`);
  if (addr.moo) parts.push(`หมู่ที่ ${addr.moo}`);
  if (addr.villageBuilding) parts.push(`หมู่บ้าน/อาคาร ${addr.villageBuilding}`);
  if (addr.soiRoad) parts.push(`ซอย/ถนน ${addr.soiRoad}`);
  if (addr.subdistrict) parts.push(`แขวง/ตำบล ${addr.subdistrict}`);
  if (addr.district) parts.push(`เขต/อำเภอ ${addr.district}`);
  if (addr.province) parts.push(`จังหวัด ${addr.province}`);
  if (addr.postalCode) parts.push(addr.postalCode);
  if (addr.telephone) parts.push(`โทร. ${addr.telephone}`);
  return parts.join(' ');
}
