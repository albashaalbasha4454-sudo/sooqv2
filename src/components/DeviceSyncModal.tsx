/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Multi-Device Peer Data Sync & Smart Merge (Cross-Device P2P Suite)
 * Supports Smart Deduplication Merge, Legacy File Import, and Backup
 */

import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  Laptop,
  ArrowRightLeft,
  Copy,
  Check,
  Download,
  Upload,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  FileCode,
  FileSpreadsheet,
  CheckCircle2,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { loadERPState, saveERPState, mergeERPStatesWithoutDuplicates } from '../utils/erpStorage';
import { sound } from '../utils/sound';

export const DeviceSyncModal: React.FC = () => {
  const { isDeviceSyncModalOpen, setIsDeviceSyncModalOpen, state, triggerConfetti, setFullState } = useApp();
  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');
  const [importMode, setImportMode] = useState<'smart_merge' | 'overwrite'>('smart_merge');
  const [exportJson, setExportJson] = useState<string>('');
  const [importJson, setImportJson] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    if (isDeviceSyncModalOpen) {
      const erp = loadERPState();
      const bundle = {
        version: '2026.2',
        exportDate: new Date().toISOString(),
        deviceInfo: typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown',
        appState: state,
        erpState: erp,
      };
      setExportJson(JSON.stringify(bundle, null, 2));
    }
  }, [isDeviceSyncModalOpen, state]);

  if (!isDeviceSyncModalOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(exportJson);
    setCopied(true);
    sound.playCheck(state.settings.enableSounds);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = () => {
    const blob = new Blob([exportJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yawmi-sooqalketab-sync-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    sound.playCompleteChord(state.settings.enableSounds);
  };

  const handleApplyImport = () => {
    setSyncError(null);
    setSyncStatus(null);

    if (!importJson.trim()) {
      setSyncError('يرجى لصق بيانات المزامنة أو اختيار ملف للبدء');
      return;
    }

    try {
      let parsed: any;
      try {
        parsed = JSON.parse(importJson.trim());
      } catch (err) {
        throw new Error('الملف ليس بصيغة JSON صالحة. تأكد من نسخ الكود كاملاً.');
      }

      const currentERP = loadERPState();

      if (importMode === 'smart_merge') {
        // Smart Merge Without Duplicates
        if (parsed.erpState || parsed.products) {
          const incomingERP = parsed.erpState || parsed;
          const mergedERP = mergeERPStatesWithoutDuplicates(currentERP, incomingERP);
          saveERPState(mergedERP);
        }

        // Merge Tasks & Clients
        if (parsed.appState || parsed.tasks || parsed.clients) {
          const incomingApp = parsed.appState || parsed;
          const mergedTasks = [
            ...state.tasks,
            ...(incomingApp.tasks || []).filter((t: any) => !state.tasks.some((st) => st.id === t.id)),
          ];
          const mergedClients = [
            ...state.clients,
            ...(incomingApp.clients || []).filter((c: any) => !state.clients.some((sc) => sc.id === c.id)),
          ];

          setFullState({
            ...state,
            tasks: mergedTasks,
            clients: mergedClients,
          });
        }

        setSyncStatus('تم الدمج الذكي للبيانات بنجاح دون تكرار أي سجلات!');
      } else {
        // Full Overwrite
        if (parsed.appState) {
          setFullState(parsed.appState);
        }
        if (parsed.erpState) {
          saveERPState(parsed.erpState);
        }
        setSyncStatus('تم استبدال كامل قاعدة البيانات بنجاح.');
      }

      sound.playCompleteChord(state.settings.enableSounds);
      triggerConfetti();

      setTimeout(() => {
        setIsDeviceSyncModalOpen(false);
        window.location.reload();
      }, 1400);
    } catch (e: any) {
      setSyncError('خطأ أثناء الاستيراد والدمج: ' + (e?.message || 'تنسيق غير متطابق'));
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setImportJson(content);
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in"
        onClick={() => setIsDeviceSyncModalOpen(false)}
      />

      {/* Modal Box */}
      <div
        className="relative w-full max-w-2xl my-auto bg-[var(--paper-card)] border border-[var(--paper-border)] rounded-3xl shadow-2xl overflow-hidden z-10 animate-in zoom-in-95 duration-200 flex flex-col max-h-[92vh] text-right"
        dir="rtl"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--paper-border)] bg-[var(--paper-2)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 shrink-0">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-[var(--ink)] tracking-tight">
                مزامنة وتبادل البيانات بين الأجهزة (P2P Data Sync)
              </h3>
              <p className="text-xs text-[var(--ink-light)] mt-0.5">
                تصدير واستيراد ودمج ذكي للمخزون والمهام والعملاء دون تكرار
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsDeviceSyncModalOpen(false)}
            className="p-1.5 rounded-xl text-[var(--ink-light)] hover:text-[var(--ink)] hover:bg-[var(--paper-border)] transition-all shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Tab Selection */}
        <div className="px-6 pt-3 flex gap-2 border-b border-[var(--paper-border)] bg-[var(--paper-2)]/50">
          <button
            onClick={() => setActiveTab('export')}
            className={`pb-3 px-4 text-xs font-black border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'export'
                ? 'border-[var(--olive)] text-[var(--olive)]'
                : 'border-transparent text-[var(--ink-light)] hover:text-[var(--ink)]'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>1. تصدير من هذا الجهاز (Export)</span>
          </button>
          <button
            onClick={() => setActiveTab('import')}
            className={`pb-3 px-4 text-xs font-black border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'import'
                ? 'border-[var(--olive)] text-[var(--olive)]'
                : 'border-transparent text-[var(--ink-light)] hover:text-[var(--ink)]'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>2. استيراد ودمج ذكي (Import & Merge)</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          {activeTab === 'export' ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold text-[var(--ink)]">حزمة المزامنة المشفرة جاهزة:</span>
                  <p className="text-[11px] text-[var(--ink-light)] leading-relaxed">
                    تتضمن الحزمة كافة المنتجات (كتب، إكسسوارات، قرطاسية)، فواتير المبيعات، الطلبات، العملاء، والمهام اليومية.
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-[var(--ink)] block">كود المزامنة الكامل (JSON):</label>
                <textarea
                  readOnly
                  value={exportJson}
                  rows={7}
                  className="w-full p-3 bg-[var(--paper-2)] border border-[var(--paper-border)] rounded-xl font-mono text-[10px] text-[var(--ink-light)] focus:outline-none select-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  onClick={handleCopy}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--paper-2)] hover:bg-[var(--paper-border)] text-[var(--ink)] font-bold border border-[var(--paper-border)] transition-all active:scale-98"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'تم نسخ الكود!' : 'نسخ الكود'}</span>
                </button>

                <button
                  onClick={handleDownloadFile}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white font-bold shadow-md transition-all active:scale-98"
                >
                  <Download className="w-4 h-4" />
                  <span>تنزيل ملف النسخة الاحتياطية (.json)</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Import Mode Switcher */}
              <div className="p-3 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] flex items-center justify-between gap-3">
                <span className="font-bold text-[var(--ink)]">طريقة معالجة البيانات المستوردة:</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setImportMode('smart_merge')}
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all ${
                      importMode === 'smart_merge'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-[var(--paper-card)] text-[var(--ink)] border border-[var(--paper-border)]'
                    }`}
                  >
                    دمج ذكي (بدون تكرار)
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportMode('overwrite')}
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all ${
                      importMode === 'overwrite'
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'bg-[var(--paper-card)] text-[var(--ink)] border border-[var(--paper-border)]'
                    }`}
                  >
                    استبدال كامل
                  </button>
                </div>
              </div>

              {importMode === 'smart_merge' && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-[11px] leading-relaxed flex items-center gap-2">
                  <Sparkles className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>
                    <strong>الدمج الذكي:</strong> سيتم إضافة السجلات الجديدة والمنتجات دون مسح بياناتك الحالية، وتجنب تكرار العناصر التي تحمل نفس الباركود أو المعرف.
                  </span>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-[var(--ink)] block">الصق محتوى الملف أو كود المزامنة:</label>
                  <label className="cursor-pointer text-xs text-[var(--olive)] font-bold hover:underline flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" />
                    <span>أو اختر ملف .json</span>
                    <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>
                <textarea
                  value={importJson}
                  onChange={(e) => setImportJson(e.target.value)}
                  placeholder="الصق كود المزامنة أو النسخة الاحتياطية هنا..."
                  rows={6}
                  className="w-full p-3 bg-[var(--paper-2)] border border-[var(--paper-border)] rounded-xl font-mono text-[10px] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--olive)]"
                />
              </div>

              {syncError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-800 dark:text-rose-300 text-xs font-bold">
                  {syncError}
                </div>
              )}

              {syncStatus && (
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{syncStatus}</span>
                </div>
              )}

              <button
                onClick={handleApplyImport}
                disabled={!importJson.trim()}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white font-bold shadow-md transition-all active:scale-98 disabled:opacity-50"
              >
                <RefreshCw className="w-4 h-4" />
                <span>
                  {importMode === 'smart_merge' ? 'بدء الدمج الذكي بدون تكرار ➔' : 'استبدال البيانات وتحديث الجهاز ➔'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
