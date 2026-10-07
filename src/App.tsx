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
  requestDeletePetRecord,
  cancelDeleteRequest,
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

      // Immediately show saved record in records state so user sees it in Dashboard
      setRecords((prev) => {
        const idx = prev.findIndex(r => (r.firestoreDocId && r.firestoreDocId === formData.firestoreDocId) || r.id === formData.id);
        if (idx >= 0) {
          const cp = [...prev];
          cp[idx] = { ...formData };
          return cp;
        }
        return [{ ...formData }, ...prev];
      });

      // 2. Save to Firebase with timeout protection
      const docId = await savePetToFirestore(formData);
      setFormData((prev) => ({
        ...prev,
        firestoreDocId: docId,
        id: prev.id || docId,
      }));

      // Update state with confirmed firestoreDocId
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
        message: 'บันทึกในเครื่องแล้ว! (ยังไม่ขึ้น Firebase เนื่องจาก: ' + formatted + ')',
        type: 'error',
      });
      setIsGuideModalOpen(true);
      setTimeout(() => setSaveToast(null), 7000);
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
    setSaveToast({
      message: 'กำลังเปิดหน้าต่างพิมพ์เอกสาร A4 (หรือกดปุ่ม Ctrl+P)',
      type: 'success',
    });
    setTimeout(() => {
      try {
        window.focus();
        window.print();
      } catch (e) {
        console.error('Print trigger failed:', e);
      }
      setSaveToast(null);
    }, 300);
  };

  // 1. User requests deletion (Marks record as pending_deletion for admin approval)
  const handleRequestDeleteRecord = async (id: string, firestoreDocId?: string, reason?: string) => {
    try {
      const updatedReason = reason || 'ผู้ใช้ส่งคำขอให้ลบข้อมูลนี้';
      const now = new Date().toISOString();

      setRecords((prev) =>
        prev.map((r) => {
          if (r.id === id || (firestoreDocId && r.firestoreDocId === firestoreDocId)) {
            const updated: PetRegistrationFormData = {
              ...r,
              deletionStatus: 'pending_deletion',
              deletionRequestedAt: now,
              deletionReason: updatedReason,
              updatedAt: now,
            };
            saveRegistration(updated);
            return updated;
          }
          return r;
        })
      );

      if (formData.id === id || (firestoreDocId && formData.firestoreDocId === firestoreDocId)) {
        setFormData((prev) => ({
          ...prev,
          deletionStatus: 'pending_deletion',
          deletionRequestedAt: now,
          deletionReason: updatedReason,
        }));
      }

      if (firestoreDocId) {
        await requestDeletePetRecord(firestoreDocId, updatedReason).catch((err) => {
          console.warn('Firebase sync request delete error:', err);
        });
      }

      setSaveToast({
        message: 'ส่งคำขออนุมัติลบข้อมูลเรียบร้อยแล้ว (รอผู้ดูแลระบบ Admin ตรวจสอบและอนุมัติ)',
        type: 'success',
      });
      setTimeout(() => setSaveToast(null), 3500);
    } catch (err: any) {
      console.error('Request delete error:', err);
    }
  };

  // 2. Admin approves permanent deletion
  const handleApproveDeleteRecord = async (id: string, firestoreDocId?: string) => {
    try {
      const targetDocId = firestoreDocId || id;
      setRecords((prev) => prev.filter((r) => (firestoreDocId ? r.firestoreDocId !== firestoreDocId : true) && r.id !== id));
      deleteRegistration(id);
      if (firestoreDocId) deleteRegistration(firestoreDocId);

      if (formData.firestoreDocId === targetDocId || formData.id === id) {
        setFormData(getInitialFormData());
      }

      if (firestoreDocId) {
        await deletePetFromFirestore(targetDocId).catch((err) => {
          console.warn('Firebase permanent delete notice:', err);
        });
      }

      setSaveToast({
        message: 'ผู้ดูแลระบบ (Admin) อนุมัติลบข้อมูลออกจากระบบถาวรเรียบร้อยแล้ว',
        type: 'success',
      });
      setTimeout(() => setSaveToast(null), 3000);
    } catch (err: any) {
      console.error('Delete from Firebase error:', err);
      setSaveToast({
        message: `ไม่สามารถลบข้อมูลได้: ${err?.message || 'ข้อผิดพลาดเครือข่าย'}`,
        type: 'error',
      });
      setTimeout(() => setSaveToast(null), 4000);
    }
  };

  // 3. Admin or User cancels deletion request (Restores back to active)
  const handleCancelDeleteRecord = async (id: string, firestoreDocId?: string) => {
    try {
      const now = new Date().toISOString();
      setRecords((prev) =>
        prev.map((r) => {
          if (r.id === id || (firestoreDocId && r.firestoreDocId === firestoreDocId)) {
            const updated: PetRegistrationFormData = {
              ...r,
              deletionStatus: 'active',
              deletionRequestedAt: '',
              deletionReason: '',
              updatedAt: now,
            };
            saveRegistration(updated);
            return updated;
          }
          return r;
        })
      );

      if (formData.id === id || (firestoreDocId && formData.firestoreDocId === firestoreDocId)) {
        setFormData((prev) => ({
          ...prev,
          deletionStatus: 'active',
          deletionRequestedAt: '',
          deletionReason: '',
        }));
      }

      if (firestoreDocId) {
        await cancelDeleteRequest(firestoreDocId).catch((err) => {
          console.warn('Firebase cancel delete notice:', err);
        });
      }

      setSaveToast({
        message: 'ยกเลิกคำขอลบ คืนสถานะรายการเป็นปกติเรียบร้อยแล้ว',
        type: 'success',
      });
      setTimeout(() => setSaveToast(null), 2500);
    } catch (err: any) {
      console.error('Cancel delete error:', err);
    }
  };

  const handleDeleteRecord = handleApproveDeleteRecord;

  const handlePrint = () => {
    if (activeTab !== 'document') {
      setActiveTab('document');
      setSaveToast({
        message: 'กำลังเปิดหน้าต่างพิมพ์เอกสาร A4 (หรือกดปุ่ม Ctrl+P)',
        type: 'success',
      });
      setTimeout(() => {
        try {
          window.focus();
          window.print();
        } catch (e) {
          console.error('Print trigger failed:', e);
        }
        setSaveToast(null);
      }, 300);
    } else {
      try {
        window.focus();
        window.print();
      } catch (e) {
        console.error('Print trigger failed:', e);
      }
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

      {/* Firebase Status Banner when rules need setup */}
      {!isFirebaseConnected && (
        <div className="no-print bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 transition-all">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
              <span>
                <strong>แจ้งเตือน Firebase (pet2regis):</strong> ระบบบันทึกข้อมูลในเครื่องแล้ว หากต้องการให้ข้อมูลซิงค์เรียลไทม์ตรงกันทุกเครื่อง โปรดเปิด Rules ใน Firebase Console
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsGuideModalOpen(true)}
                className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg text-xs shadow-xs transition cursor-pointer"
              >
                ดูวิธีแก้ & คัดลอก Rules
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'form' && (
          <FormSection
            formData={formData}
            onChange={setFormData}
            onSave={handleSave}
            onPreviewA4={() => setActiveTab('document')}
            onPrint={handlePrint}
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
            onRequestDeleteRecord={handleRequestDeleteRecord}
            onApproveDeleteRecord={handleApproveDeleteRecord}
            onCancelDeleteRecord={handleCancelDeleteRecord}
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
