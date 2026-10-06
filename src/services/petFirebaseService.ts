import {
  collection,
  addDoc,
  setDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  Unsubscribe
} from 'firebase/firestore';
import { db } from '../firebase';
import { PetRegistrationFormData } from '../types/form';

const COLLECTION_NAME = 'pets';

/**
 * Subscribe to the 'pets' collection with real-time updates via onSnapshot
 */
export function subscribeToPets(
  callback: (records: PetRegistrationFormData[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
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
        };
        records.push(item);
      });

      // Sort client-side by updatedAt descending (safest without requiring composite index)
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
 * Save pet registration data into 'pets' collection.
 * Uses addDoc by default as requested:
 * "แก้ไขฟังก์ชันตอนกดปุ่มบันทึก ให้บันทึกข้อมูล (addDoc) ลงใน collection ที่ชื่อว่า pets"
 * If updating an existing doc with firestoreDocId, updates via setDoc.
 */
export async function savePetToFirestore(data: PetRegistrationFormData): Promise<string> {
  const targetDocId = data.firestoreDocId;
  const payload = sanitizeForFirestore({
    ...data,
    updatedAt: new Date().toISOString(),
  });

  // If already linked to a Firestore document ID, update it; otherwise addDoc
  if (targetDocId) {
    const docRef = doc(db, COLLECTION_NAME, targetDocId);
    await setDoc(docRef, payload, { merge: true });
    return targetDocId;
  } else {
    // Add new document to 'pets' collection using addDoc
    const colRef = collection(db, COLLECTION_NAME);
    const docRef = await addDoc(colRef, payload);
    return docRef.id;
  }
}

/**
 * Delete a pet record from 'pets' collection by its firestoreDocId or query id
 */
export async function deletePetFromFirestore(docId: string): Promise<void> {
  const docRef = doc(db, COLLECTION_NAME, docId);
  await deleteDoc(docRef);
}
