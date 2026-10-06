import React, { useState } from 'react';
import { X, ExternalLink, ShieldAlert, CheckCircle, RefreshCw, Copy, Check } from 'lucide-react';

interface FirebaseGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRetry: () => void;
  lastErrorMessage?: string;
}

export const FirebaseGuideModal: React.FC<FirebaseGuideModalProps> = ({
  isOpen,
  onClose,
  onRetry,
  lastErrorMessage,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const rulesCode = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(rulesCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 border-b border-slate-150 pb-4 mb-4">
          <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 leading-tight">
              วิธีเปิดใช้งาน Firebase Cloud Firestore
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              โปรเจกต์: <code className="font-mono text-blue-700 bg-blue-50 px-1 py-0.5 rounded">pet2regis</code>
            </p>
          </div>
        </div>

        {lastErrorMessage && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 leading-relaxed">
            <strong className="font-bold">สาเหตุที่บันทึกค้าง:</strong>
            <p className="mt-1">{lastErrorMessage}</p>
          </div>
        )}

        <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="font-bold text-slate-900 text-sm mb-1 flex items-center gap-1.5">
              <span className="w-5 h-5 bg-blue-600 text-white rounded-full inline-flex items-center justify-center text-xs">1</span>
              สร้าง Firestore Database ใน Firebase Console
            </div>
            <p className="text-slate-600 mt-1">
              เข้าไปที่ Firebase Console เมนูด้านซ้ายเลือก <strong>Firestore Database</strong> หากยังไม่เคยกดสร้าง ให้คลิก <strong>"Create database"</strong> เลือก Location เช่น <em>asia-southeast1 (Singapore)</em> แล้วกดยืนยัน
            </p>
            <a
              href="https://console.firebase.google.com/project/pet2regis/firestore"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-800 font-semibold"
            >
              เปิดหน้า Firestore Database ใน Firebase Console <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="font-bold text-slate-900 text-sm mb-1 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 bg-blue-600 text-white rounded-full inline-flex items-center justify-center text-xs">2</span>
                ตั้งค่า Security Rules ให้เปิดใช้งาน (Test Mode)
              </div>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 px-2 py-0.5 bg-white border border-slate-200 text-slate-700 rounded text-[11px] hover:bg-slate-100 cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                {copied ? 'คัดลอกแล้ว' : 'คัดลอกโค้ด'}
              </button>
            </div>
            <p className="text-slate-600 mt-1 mb-2">
              ไปที่แท็บ <strong>Rules</strong> ของ Firestore Database วางโค้ดนี้แล้วกดปุ่ม <strong>Publish</strong>:
            </p>
            <pre className="bg-slate-900 text-slate-100 p-2.5 rounded-lg font-mono text-[11px] overflow-x-auto">
              {rulesCode}
            </pre>
            <a
              href="https://console.firebase.google.com/project/pet2regis/firestore/rules"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-800 font-semibold"
            >
              เปิดหน้าแท็บ Rules ใน Firebase Console โดยตรง <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-5 pt-3 border-t border-slate-150 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-xl font-medium transition cursor-pointer"
          >
            ปิดหน้าต่าง
          </button>

          <button
            onClick={() => {
              onRetry();
              onClose();
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition active:scale-95 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            ทดสอบเชื่อมต่อใหม่
          </button>
        </div>
      </div>
    </div>
  );
};
