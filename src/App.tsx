/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  PetRegistrationFormData,
  getInitialFormData,
  sampleFormData,
  createEmptyPet,
} from './types/form';
import {
  subscribeToPets,
  savePetToFirestore,
  deletePetFromFirestore,
  formatFirestoreError,
} from './services/petFirebaseService';
import { loadSavedRegistrations, saveRegistration, deleteRegistration } from './utils/storage';
import { Header } from './components/Header';
import { FormSection } from './components/FormSection';
import { OfficialDocumentView } from './components/OfficialDocumentView';
import { RecordsTable } from './components/RecordsTable';
import { GuidelinesModal } from './components/GuidelinesModal';
import { ConfirmModal } from './components/ConfirmModal';
import { FirebaseGuideModal } from './components/FirebaseGuideModal';

export default function App() {
  const [formData, setFormData] = useState<PetRegistrationFormData>(() => {
    return sampleFormData;
  });

  const [activeTab, setActiveTab] = useState<'form' | 'document' | 'records'>('form');
  const [records, setRecords] = useState<PetRegistrationFormData[]>(() => {
    return loadSavedRegistrations();
  });
  const [isGuidelinesOpen, setIsGuidelinesOpen] = useState(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isFirebaseConnected, setIsFirebaseConnected] = useState(true);
  const [lastFirebaseError, setLastFirebaseError] = useState<string | null>(null);
  const [saveToast, setSaveToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    onConfirm: () => void;
  } | null>(null);

  // Subscribe to real-time updates from Firebase Firestore 'pets' collection via onSnapshot
  useEffect(() => {
    const unsubscribe = subscribeToPets(
      (livePets) => {
        setRecords(livePets);
        setIsFirebaseConnected(true);
        setLastFirebaseError(null);
      },
      (error) => {
        console.error('Firebase real-time sync error:', error);
        const formatted = formatFirestoreError(error);
        setIsFirebaseConnected(false);
        setLastFirebaseError(formatted);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [retryCount]);

  // Save to Firebase Firestore (pets collection)
  const handleSave = async () => {
    try {
      setIsSaving(true);
      // 1. Save backup locally first so data is NEVER lost
      saveRegistration(formData);

      // 2. Save to Firebase with 10s timeout protection
      const docId = await savePetToFirestore(formData);
      setFormData((prev) => ({
        ...prev,
        firestoreDocId: docId,
        id: prev.id || docId,
      }));

      // Update state immediately
      setRecords((prev) => {
        const idx = prev.findIndex(r => (r.firestoreDocId && r.firestoreDocId === docId) || r.id === formData.id);
        if (idx >= 0) {
          const cp = [...prev];
          cp[idx] = { ...formData, firestoreDocId: docId };
          return cp;
        }
        return [{ ...formData, firestoreDocId: docId }, ...prev];
      });

      setIsFirebaseConnected(true);
      setLastFirebaseError(null);
      setSaveToast({
        message: 'บันทึกข้อมูลลง Firebase (collection: pets) สำเร็จ เรียลไทม์ตรงกันทุกเครื่อง!',
        type: 'success',
      });
      setTimeout(() => setSaveToast(null), 3500);
    } catch (err: any) {
      console.error('Save to Firebase error:', err);
      const formatted = formatFirestoreError(err);
      setLastFirebaseError(formatted);
      setIsFirebaseConnected(false);
      setSaveToast({
        message: formatted,
        type: 'error',
      });
      setIsGuideModalOpen(true);
      setTimeout(() => setSaveToast(null), 6000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleNewForm = () => {
    setConfirmDialog({
      isOpen: true,
      title: 'เขียนคำขอขึ้นทะเบียนใหม่',
      message: 'ต้องการเริ่มเขียนคำขอขึ้นทะเบียนใหม่หรือไม่? ข้อมูลปัจจุบันในแบบฟอร์มจะถูกรีเซ็ต',
      confirmText: 'เขียนคำขอใหม่',
      onConfirm: () => {
        const fresh = getInitialFormData();
        setFormData(fresh);
        setActiveTab('form');
        setConfirmDialog(null);
        setSaveToast({
          message: 'เริ่มต้นคำขอใหม่เรียบร้อยแล้ว',
          type: 'success',
        });
        setTimeout(() => setSaveToast(null), 2000);
      },
    });
  };

  const handleResetForm = () => {
    setConfirmDialog({
      isOpen: true,
      title: 'ยืนยันการล้างข้อมูลที่กรอก',
      message: 'คุณต้องการล้างข้อมูลในแบบฟอร์มปัจจุบันทั้งหมดใช่หรือไม่? ข้อมูลที่ยังไม่ได้บันทึกจะหายไป',
      confirmText: 'ยืนยันล้างข้อมูล',
      onConfirm: () => {
        const fresh = getInitialFormData();
        setFormData(fresh);
        setConfirmDialog(null);
        setSaveToast({
          message: 'ล้างข้อมูลที่กรอกเรียบร้อยแล้ว',
          type: 'success',
        });
        setTimeout(() => setSaveToast(null), 2000);
      },
    });
  };

  const handleLoadSample = () => {
    // Fresh sample without firestoreDocId so user can addDoc directly
    setFormData({
      ...sampleFormData,
      id: `reg-${Date.now()}`,
      firestoreDocId: undefined,
    });
    setSaveToast({
      message: 'โหลดตัวอย่างข้อมูลเรียบร้อยแล้ว',
      type: 'success',
    });
    setTimeout(() => setSaveToast(null), 2000);
  };

  const handleSelectRecord = (record: PetRegistrationFormData) => {
    setFormData(record);
    setActiveTab('form');
  };

  const handlePrintRecord = (record: PetRegistrationFormData) => {
    setFormData(record);
    setActiveTab('document');
    setTimeout(() => {
      window.print();
    }, 400);
  };

  const handleDeleteRecord = async (id: string, firestoreDocId?: string) => {
    try {
      const targetDocId = firestoreDocId || id;
      // Optimistically remove from state immediately
      setRecords((prev) => prev.filter((r) => (firestoreDocId ? r.firestoreDocId !== firestoreDocId : true) && r.id !== id));
      deleteRegistration(id);
      if (firestoreDocId) deleteRegistration(firestoreDocId);

      await deletePetFromFirestore(targetDocId);

      if (formData.firestoreDocId === targetDocId || formData.id === id) {
        setFormData(getInitialFormData());
      }

      setSaveToast({
        message: 'ล้างข้อมูลออกจากระบบ (Firebase) สำเร็จ',
        type: 'success',
      });
      setTimeout(() => setSaveToast(null), 2500);
    } catch (err: any) {
      console.error('Delete from Firebase error:', err);
      setSaveToast({
        message: `ไม่สามารถลบข้อมูลได้: ${err?.message || 'ข้อผิดพลาดเครือข่าย'}`,
        type: 'error',
      });
      setTimeout(() => setSaveToast(null), 4000);
    }
  };

  const handlePrint = () => {
    if (activeTab !== 'document') {
      setActiveTab('document');
      setTimeout(() => {
        window.print();
      }, 400);
    } else {
      window.print();
    }
  };

  const handleAddPet = () => {
    const nextIdx = formData.pets.length + 1;
    const newPet = createEmptyPet(nextIdx);
    const updatedPets = [...formData.pets, newPet];
    let dogM = formData.petCounts.dogMale;
    let dogF = formData.petCounts.dogFemale;
    let catM = formData.petCounts.catMale;
    let catF = formData.petCounts.catFemale;
    if (newPet.species === 'สุนัข') {
      if (newPet.gender === 'ผู้') dogM++;
      else dogF++;
    }
    setFormData({
      ...formData,
      pets: updatedPets,
      petCounts: { dogMale: dogM, dogFemale: dogF, catMale: catM, catFemale: catF },
    });
  };

  const handleRemovePet = () => {
    if (formData.pets.length <= 1) return;
    const updatedPets = formData.pets.slice(0, -1);
    let dogM = 0, dogF = 0, catM = 0, catF = 0;
    updatedPets.forEach((p) => {
      if (p.species === 'สุนัข') {
        if (p.gender === 'ผู้') dogM++;
        else dogF++;
      } else {
        if (p.gender === 'ผู้') catM++;
        else catF++;
      }
    });
    setFormData({
      ...formData,
      pets: updatedPets,
      petCounts: { dogMale: dogM, dogFemale: dogF, catMale: catM, catFemale: catF },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 antialiased">
      {/* Toast Notification */}
      {saveToast && (
        <div className="fixed top-20 right-6 z-50 animate-bounce duration-300">
          <div
            className={`px-4 py-3 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-2 ${
              saveToast.type === 'success'
                ? 'bg-emerald-900 text-emerald-100 border-emerald-700'
                : 'bg-rose-900 text-rose-100 border-rose-700'
            }`}
          >
            <span>{saveToast.type === 'success' ? '✓' : '⚠️'}</span>
            <span>{saveToast.message}</span>
          </div>
        </div>
      )}

      {/* Header with Navigation and Quick Actions */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenGuidelines={() => setIsGuidelinesOpen(true)}
        onNewForm={handleNewForm}
        onResetForm={handleResetForm}
        onLoadSample={handleLoadSample}
        onSave={handleSave}
        onPrint={handlePrint}
        recordsCount={records.length}
        currentPetCount={formData.pets.length}
        isSaving={isSaving}
        isFirebaseConnected={isFirebaseConnected}
        onOpenFirebaseGuide={() => setIsGuideModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'form' && (
          <FormSection
            formData={formData}
            onChange={setFormData}
            onSave={handleSave}
            onPreviewA4={() => setActiveTab('document')}
            onReset={handleResetForm}
            onLoadSample={handleLoadSample}
            isSaving={isSaving}
          />
        )}

        {activeTab === 'document' && (
          <OfficialDocumentView
            formData={formData}
            onEditPet={() => setActiveTab('form')}
            onSave={handleSave}
            isSaving={isSaving}
            onAddPet={handleAddPet}
            onRemovePet={handleRemovePet}
          />
        )}

        {activeTab === 'records' && (
          <RecordsTable
            records={records}
            activeId={formData.firestoreDocId || formData.id}
            onSelectRecord={handleSelectRecord}
            onDeleteRecord={handleDeleteRecord}
            onRefreshRecords={() => {}}
            onPrintRecord={handlePrintRecord}
            isFirebaseConnected={isFirebaseConnected}
          />
        )}
      </main>

      {/* Official Guidelines Modal */}
      <GuidelinesModal
        isOpen={isGuidelinesOpen}
        onClose={() => setIsGuidelinesOpen(false)}
      />

      {/* Global In-app Confirmation Dialog (replaces blocked window.confirm) */}
      <ConfirmModal
        isOpen={confirmDialog !== null && confirmDialog.isOpen}
        title={confirmDialog?.title || 'ยืนยันการทำรายการ'}
        message={confirmDialog?.message || ''}
        confirmText={confirmDialog?.confirmText || 'ยืนยัน'}
        cancelText="ยกเลิก"
        isDanger={true}
        onConfirm={() => {
          if (confirmDialog?.onConfirm) confirmDialog.onConfirm();
        }}
        onCancel={() => setConfirmDialog(null)}
      />

      {/* Firebase Setup & Connection Recovery Modal */}
      <FirebaseGuideModal
        isOpen={isGuideModalOpen}
        onClose={() => setIsGuideModalOpen(false)}
        onRetry={() => {
          setRetryCount((c) => c + 1);
          setSaveToast({ message: 'กำลังทดสอบเชื่อมต่อ Firebase ใหม่...', type: 'success' });
          setTimeout(() => setSaveToast(null), 2500);
        }}
        lastErrorMessage={lastFirebaseError || undefined}
      />
    </div>
  );
}
