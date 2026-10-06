/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  PetRegistrationFormData,
  getInitialFormData,
  sampleFormData,
} from './types/form';
import {
  loadSavedRegistrations,
  saveRegistration,
  deleteRegistration,
} from './utils/storage';
import { Header } from './components/Header';
import { FormSection } from './components/FormSection';
import { OfficialDocumentView } from './components/OfficialDocumentView';
import { RecordsTable } from './components/RecordsTable';
import { GuidelinesModal } from './components/GuidelinesModal';

export default function App() {
  const [formData, setFormData] = useState<PetRegistrationFormData>(() => {
    // Start with sample data so the user can immediately see everything working!
    return sampleFormData;
  });

  const [activeTab, setActiveTab] = useState<'form' | 'document' | 'records'>('form');
  const [records, setRecords] = useState<PetRegistrationFormData[]>([]);
  const [isGuidelinesOpen, setIsGuidelinesOpen] = useState(false);

  // Load saved records on mount
  useEffect(() => {
    const saved = loadSavedRegistrations();
    setRecords(saved);
  }, []);

  const handleSave = () => {
    saveRegistration(formData);
    const updated = loadSavedRegistrations();
    setRecords(updated);
  };

  const handleNewForm = () => {
    if (
      window.confirm(
        'ต้องการเขียนคำขอขึ้นทะเบียนใหม่หรือไม่? ข้อมูลปัจจุบันในแบบฟอร์มจะถูกรีเซ็ต'
      )
    ) {
      const fresh = getInitialFormData();
      setFormData(fresh);
      setActiveTab('form');
    }
  };

  const handleResetForm = () => {
    if (window.confirm('คุณแน่ใจหรือไม่ว่าต้องการล้างข้อมูลในฟอร์มปัจจุบันทั้งหมด?')) {
      const fresh = getInitialFormData();
      setFormData(fresh);
    }
  };

  const handleLoadSample = () => {
    setFormData(sampleFormData);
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

  const handleDeleteRecord = (id: string) => {
    const updated = deleteRegistration(id);
    setRecords(updated);
    if (formData.id === id) {
      setFormData(getInitialFormData());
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

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 antialiased">
      {/* Header with Navigation and Quick Actions */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenGuidelines={() => setIsGuidelinesOpen(true)}
        onNewForm={handleNewForm}
        onLoadSample={handleLoadSample}
        onSave={handleSave}
        onPrint={handlePrint}
        recordsCount={records.length}
        currentPetCount={formData.pets.length}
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
          />
        )}

        {activeTab === 'document' && (
          <OfficialDocumentView
            formData={formData}
            onEditPet={() => setActiveTab('form')}
          />
        )}

        {activeTab === 'records' && (
          <RecordsTable
            records={records}
            activeId={formData.id}
            onSelectRecord={handleSelectRecord}
            onDeleteRecord={handleDeleteRecord}
            onRefreshRecords={() => setRecords(loadSavedRegistrations())}
            onPrintRecord={handlePrintRecord}
          />
        )}
      </main>

      {/* Official Guidelines Modal */}
      <GuidelinesModal
        isOpen={isGuidelinesOpen}
        onClose={() => setIsGuidelinesOpen(false)}
      />
    </div>
  );
}
