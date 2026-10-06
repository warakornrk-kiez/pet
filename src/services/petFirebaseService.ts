import {
  collection,
  addDoc,
  setDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  Unsubscribe,
} from 'firebase/firestore';
import { signInAnonymously } from 'firebase/auth';
import { db, auth } from '../firebase';
import { PetRegistrationFormData } from '../types/form';

const COLLECTION_NAME = 'pets';
const OPERATION_TIMEOUT_MS = 6000; // 6 seconds timeout to prevent long hanging

async function ensureAuth() {
  if (typeof window !== 'undefined' && auth && !auth.currentUser) {
    try {
      await signInAnonymously(auth);
    } catch {
      // Non-blocking if anonymous auth is not enabled in Firebase Console
    }
  }
}

/**
 * Format raw Firestore error into understandable Thai explanation
 */
export function formatFirestoreError(err: any): string {
  if (!err) return 'ข้อผิดพลาดไม่ทราบสาเหตุ';
  const code = err.code || '';
  const message = err.message || String(err);

  if (code === 'permission-denied') {
    return 'สิทธิ์การเข้าถึงถูกปฏิเสธ (Permission Denied): กรุณาไปที่ Firebase Console (pet2regis) -> Firestore Database -> แท็บ Rules และตั้งค่า allow read, write: if true; แล้วกด Publish';
  }
  if (code === 'not-found' || message.includes('NOT_FOUND') || message.includes('database')) {
    return 'ไม่พบฐานข้อมูล Firestore: กรุณาไปที่ Firebase Console (pet2regis) และกดปุ่ม "Create database" ในเมนู Firestore Database ให้เสร็จสิ้นก่อน';
  }
  if (code === 'unavailable' || message.includes('Timeout') || message.includes('network')) {
    return 'การเชื่อมต่อกับ Firebase ขัดข้องหรือหมดเวลา: กรุณาตรวจสอบว่าได้สร้าง Firestore Database ใน Firebase Console (pet2regis) แล้ว และตั้งค่า Rules ให้อนุญาตอ่านเขียน';
  }

  return `ข้อผิดพลาด Firebase: ${message}`;
}

/**
 * Sanitize object for Firestore to strip any `undefined` values and avoid unsupported field errors
 */
function sanitizeForFirestore(data: any): any {
  if (data === null || data === undefined) {
    return '';
  }
  if (Array.isArray(data)) {
    return data.map((item) => sanitizeForFirestore(item));
  }
  if (typeof data === 'object') {
    const cleaned: Record<string, any> = {};
    for (const [key, value] of Object.entries(data)) {
      if (key === 'firestoreDocId') continue; // Do not save internal firestoreDocId field
      if (value === undefined) {
        cleaned[key] = '';
      } else {
        cleaned[key] = sanitizeForFirestore(value);
      }
    }
    return cleaned;
  }
  return data;
}

/**
 * Subscribe to the 'pets' collection with real-time updates via onSnapshot
 */
export function subscribeToPets(
  callback: (records: PetRegistrationFormData[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  try {
    const petsColRef = collection(db, COLLECTION_NAME);
    const q = query(petsColRef);

    return onSnapshot(
      q,
      (snapshot) => {
        const records: PetRegistrationFormData[] = [];
        snapshot.forEach((docSnap) => {
          const rawData = docSnap.data();
          const item: PetRegistrationFormData = {
            id: rawData.id || docSnap.id,
            firestoreDocId: docSnap.id,
            createdAt: rawData.createdAt || new Date().toISOString(),
            updatedAt: rawData.updatedAt || new Date().toISOString(),
            writtenAt: rawData.writtenAt || '',
            day: rawData.day || '',
            month: rawData.month || '',
            year: rawData.year || '',
            owner: {
              prefix: rawData.owner?.prefix || 'นาย',
              firstName: rawData.owner?.firstName || '',
              lastName: rawData.owner?.lastName || '',
              citizenId: rawData.owner?.citizenId || '',
              idCardAddress: {
                houseNo: rawData.owner?.idCardAddress?.houseNo || '',
                moo: rawData.owner?.idCardAddress?.moo || '',
                villageBuilding: rawData.owner?.idCardAddress?.villageBuilding || '',
                soiRoad: rawData.owner?.idCardAddress?.soiRoad || '',
                subdistrict: rawData.owner?.idCardAddress?.subdistrict || '',
                district: rawData.owner?.idCardAddress?.district || '',
                province: rawData.owner?.idCardAddress?.province || '',
                postalCode: rawData.owner?.idCardAddress?.postalCode || '',
                telephone: rawData.owner?.idCardAddress?.telephone || '',
              },
            },
            petCounts: {
              dogMale: Number(rawData.petCounts?.dogMale) || 0,
              dogFemale: Number(rawData.petCounts?.dogFemale) || 0,
              catMale: Number(rawData.petCounts?.catMale) || 0,
              catFemale: Number(rawData.petCounts?.catFemale) || 0,
            },
            currentPetAddress: {
              houseNo: rawData.currentPetAddress?.houseNo || '',
              moo: rawData.currentPetAddress?.moo || '',
              villageBuilding: rawData.currentPetAddress?.villageBuilding || '',
              soiRoad: rawData.currentPetAddress?.soiRoad || '',
              subdistrict: rawData.currentPetAddress?.subdistrict || '',
              district: rawData.currentPetAddress?.district || '',
              province: rawData.currentPetAddress?.province || '',
              postalCode: rawData.currentPetAddress?.postalCode || '',
              telephone: rawData.currentPetAddress?.telephone || '',
            },
            pets: Array.isArray(rawData.pets) ? rawData.pets : [],
            ownerSignatureName: rawData.ownerSignatureName || '',
            officerSignatureName: rawData.officerSignatureName || '',
            deletionStatus: rawData.deletionStatus || 'active',
            deletionRequestedAt: rawData.deletionRequestedAt || '',
            deletionReason: rawData.deletionReason || '',
            deletionRequestedBy: rawData.deletionRequestedBy || '',
          };
          records.push(item);
        });

        // Sort client-side by updatedAt descending
        records.sort((a, b) => {
          const timeA = new Date(a.updatedAt || a.createdAt).getTime();
          const timeB = new Date(b.updatedAt || b.createdAt).getTime();
          return timeB - timeA;
        });

        callback(records);
      },
      (err) => {
        console.error('Error listening to pets collection:', err);
        if (onError) onError(err);
      }
    );
  } catch (err: any) {
    console.error('Failed to setup snapshot listener:', err);
    if (onError) onError(err);
    return () => {};
  }
}

/**
 * Save pet registration data into 'pets' collection with timeout race to prevent hanging
 */
export async function savePetToFirestore(data: PetRegistrationFormData): Promise<string> {
  const targetDocId = data.firestoreDocId;
  const payload = sanitizeForFirestore({
    ...data,
    updatedAt: new Date().toISOString(),
  });

  const savePromise = (async () => {
    await ensureAuth();
    if (targetDocId) {
      const docRef = doc(db, COLLECTION_NAME, targetDocId);
      await setDoc(docRef, payload, { merge: true });
      return targetDocId;
    } else {
      const colRef = collection(db, COLLECTION_NAME);
      const docRef = await addDoc(colRef, payload);
      return docRef.id;
    }
  })();

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error('หมดเวลาเชื่อมต่อกับ Firebase (Timeout 6 วินาที) โปรดตรวจว่าสร้าง Firestore Database ใน Firebase Console แล้วและตั้งค่า Rules'));
    }, OPERATION_TIMEOUT_MS);
  });

  return await Promise.race([savePromise, timeoutPromise]);
}

/**
 * Delete a pet record from 'pets' collection by its firestoreDocId with timeout race (Admin Permanent Delete)
 */
export async function deletePetFromFirestore(docId: string): Promise<void> {
  const deletePromise = (async () => {
    await ensureAuth();
    const docRef = doc(db, COLLECTION_NAME, docId);
    await deleteDoc(docRef);
  })();

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error('หมดเวลาเชื่อมต่อกับ Firebase ในการลบ (Timeout 6 วินาที)'));
    }, OPERATION_TIMEOUT_MS);
  });

  await Promise.race([deletePromise, timeoutPromise]);
}

/**
 * Request deletion of a pet record (marks as pending_deletion for admin approval)
 */
export async function requestDeletePetRecord(
  docId: string,
  reason: string = 'ผู้ใช้ส่งคำขอลบข้อมูล'
): Promise<void> {
  const requestPromise = (async () => {
    await ensureAuth();
    const docRef = doc(db, COLLECTION_NAME, docId);
    await updateDoc(docRef, {
      deletionStatus: 'pending_deletion',
      deletionRequestedAt: new Date().toISOString(),
      deletionReason: reason,
      updatedAt: new Date().toISOString(),
    });
  })();

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error('หมดเวลาเชื่อมต่อกับ Firebase (Timeout 6 วินาที)'));
    }, OPERATION_TIMEOUT_MS);
  });

  await Promise.race([requestPromise, timeoutPromise]);
}

/**
 * Cancel deletion request (restore record back to active)
 */
export async function cancelDeleteRequest(docId: string): Promise<void> {
  const cancelPromise = (async () => {
    await ensureAuth();
    const docRef = doc(db, COLLECTION_NAME, docId);
    await updateDoc(docRef, {
      deletionStatus: 'active',
      deletionRequestedAt: '',
      deletionReason: '',
      updatedAt: new Date().toISOString(),
    });
  })();

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error('หมดเวลาเชื่อมต่อกับ Firebase (Timeout 6 วินาที)'));
    }, OPERATION_TIMEOUT_MS);
  });

  await Promise.race([cancelPromise, timeoutPromise]);
}
