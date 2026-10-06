import { PetRegistrationFormData, sampleFormData } from '../types/form';

const STORAGE_KEY = 'thai_pet_registration_records_v1';

export function loadSavedRegistrations(): PetRegistrationFormData[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = [{ ...sampleFormData, id: `reg-sample-${Date.now()}` }];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const seenIds = new Set<string>();
      return parsed.map((item, idx) => {
        let itemId = item.id || `reg-${Date.now()}-${idx}`;
        if (seenIds.has(itemId)) {
          itemId = `${itemId}-copy-${idx}`;
        }
        seenIds.add(itemId);
        return { ...item, id: itemId };
      });
    }
    return [];
  } catch (err) {
    console.error('Failed to load registrations from localStorage', err);
    return [];
  }
}

export function saveRegistration(data: PetRegistrationFormData): void {
  try {
    const records = loadSavedRegistrations();
    const existingIndex = records.findIndex((r) => r.id === data.id);
    const updatedData = { ...data, updatedAt: new Date().toISOString() };

    let newRecords: PetRegistrationFormData[];
    if (existingIndex >= 0) {
      newRecords = [...records];
      newRecords[existingIndex] = updatedData;
    } else {
      newRecords = [updatedData, ...records];
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(newRecords));
  } catch (err) {
    console.error('Failed to save registration', err);
  }
}

export function deleteRegistration(id: string): PetRegistrationFormData[] {
  try {
    const records = loadSavedRegistrations();
    const updated = records.filter((r) => r.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error('Failed to delete registration', err);
    return [];
  }
}

export function exportAllDataAsJSON(): string {
  const records = loadSavedRegistrations();
  return JSON.stringify(records, null, 2);
}

export function importAllDataFromJSON(jsonString: string): boolean {
  try {
    const parsed = JSON.parse(jsonString);
    if (Array.isArray(parsed)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
