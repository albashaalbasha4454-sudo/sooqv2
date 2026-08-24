/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Unified Data Export/Import & Verification Component
 */

import React, { useState, useRef } from 'react';
import {
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  FileCode,
  Copy,
  Check,
  ShieldCheck,
  Sparkles,
  Package,
  Receipt,
  ShoppingBag,
  DollarSign,
  Truck,
  CheckSquare,
  SunMedium,
  FileText,
  Users,
  Layers,
  ArrowRightLeft,
  RotateCcw,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  exportUnifiedBackupJSON,
  inspectBackupPayload,
  performSmartDeduplicationMerge,
  BackupInspectionResult,
} from '../utils/unifiedDataSync';
import { sound } from '../utils/sound';
import confetti from 'canvas-confetti';
import { saveAppState } from '../utils/storage';
import { saveERPState } from '../utils/erpStorage';

interface Props {
  onClose?: () => void;
  compact?: boolean;
}

export const UnifiedDataSyncUtility: React.FC<Props> = ({ onClose, compact = false }) => {
  const { state, setState, erpState, setErpState } = useApp() as any;
  const [copied, setCopied] = useState(false);
  const [rawJsonInput, setRawJsonInput] = useState('');
  const [showPasteArea, setShowPasteArea] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [inspection, setInspection] = useState<BackupInspectionResult | null>(null);
  const [importMode, setImportMode] = useState<'smart_merge' | 'overwrite'>('smart_merge');
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Quick stats of current device
  const currentStats = {
    products: erpState.products?.filter((p: any) => !p.isDeleted)?.length || 0,
    sales: erpState.sales?.filter((s: any) => !s.isDeleted)?.length || 0,
    orders: erpState.orders?.filter((o: any) => !o.isDeleted)?.length || 0,
    expenses: erpState.expenses?.filter((e: any) => !e.isDeleted)?.length || 0,
    tasks: state.tasks?.filter((t: any) => !t.isDeleted)?.length || 0,
    habits: state.habits?.length || 0,
    reflections: Object.keys(state.dailyReflections || {}).length,
    clients: state.clients?.filter((c: any) => !c.isDeleted)?.length || 0,
  };

  // Export Unified JSON
  const handleExportJSON = () => {
    exportUnifiedBackupJSON(state, erpState);
    sound.playCompleteChord(state.settings?.enableSounds ?? true);
    if (state.settings?.enableConfetti ?? true) {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
    }
  };

  // Copy JSON to clipboard
  const handleCopyJSON = () => {
    const bundle = {
      _format: 'sooq_alketab_unified_backup_2026',
      version: '2026.3',
      exportTimestamp: new Date().toISOString(),
      erpState,
      appState: state,
    };
    navigator.clipboard.writeText(JSON.stringify(bundle, null, 2));
    setCopied(true);
    sound.playCheck(state.settings?.enableSounds ?? true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Handle File Input
  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        processInspection(content);
      }
    };
    reader.readAsText(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  // Inspect raw text
  const processInspection = (jsonString: string) => {
    const result = inspectBackupPayload(jsonString, state, erpState);
    setInspection(result);
    setSuccessMessage(null);
    if (result.isValid) {
      sound.playClick(state.settings?.enableSounds ?? true);
    }
  };

  // Execute the Restore & Save
  const handleConfirmImport = () => {
    if (!inspection || !inspection.isValid) return;

    setIsProcessing(true);
    setTimeout(() => {
      try {
        const incomingApp = inspection.extractedAppState || {};
        const incomingERP = inspection.extractedERPState || erpState;

        if (importMode === 'overwrite') {
          // Complete Overwrite
          setState(incomingApp);
          setErpState(incomingERP);
          saveAppState(incomingApp as any);
          saveERPState(incomingERP);
          setSuccessMessage(
            `تمت استعادة النسخة الاحتياطية بالكامل بنجاح! (${inspection.totalIncomingRecords} سجل مسترجع)`
          );
        } else {
          // Smart Deduplication Merge
          const { mergedAppState, mergedERPState } = performSmartDeduplicationMerge(
            state,
            erpState,
            incomingApp,
            incomingERP
          );
          setState(mergedAppState);
          setErpState(mergedERPState);
          saveAppState(mergedAppState);
          saveERPState(mergedERPState);
          setSuccessMessage(
            `تم الدمج الذكي بنجاح! أضيف ${inspection.totalNewRecordsToAdd} سجل جديد، وتم حفظ ${inspection.totalExistingDuplicates} سجل مسبق دون أي تكرار.`
          );
        }

        sound.playCompleteChord(state.settings?.enableSounds ?? true);
        if (state.settings?.enableConfetti ?? true) {
          confetti({ particleCount: 70, spread: 80, origin: { y: 0.7 } });
        }
        setInspection(null);
        setRawJsonInput('');
        setShowPasteArea(false);
      } catch (err: any) {
        alert('حدث خطأ أثناء حفظ البيانات: ' + (err?.message || 'خطأ غير معروف'));
      } finally {
        setIsProcessing(false);
      }
    }, 400);
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Package':
        return <Package className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case 'Receipt':
        return <Receipt className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />;
      case 'ShoppingBag':
        return <ShoppingBag className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case 'DollarSign':
        return <DollarSign className="w-4 h-4 text-rose-600 dark:text-rose-400" />;
      case 'Truck':
        return <Truck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />;
      case 'CheckSquare':
        return <CheckSquare className="w-4 h-4 text-[var(--olive)]" />;
      case 'Sparkles':
        return <Sparkles className="w-4 h-4 text-amber-500" />;
      case 'SunMedium':
        return <SunMedium className="w-4 h-4 text-amber-600" />;
      case 'FileText':
        return <FileText className="w-4 h-4 text-blue-500" />;
      case 'Users':
        return <Users className="w-4 h-4 text-purple-500" />;
      default:
        return <Layers className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Info Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[var(--olive)]/15 via-[var(--paper-2)] to-amber-500/10 border border-[var(--olive)]/30 text-[var(--ink)] space-y-2 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[var(--olive)]" />
            <h3 className="text-sm font-bold">نظام التصدير والاستيراد الموحد (Unified Data Bridge)</h3>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--olive)] text-white shadow-xs">
            Zero-Duplication AI Sync
          </span>
        </div>
        <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
          يتيح لك هذا النظام حفظ كافة بيانات المنظومة (المخزون، المبيعات، الحسابات، فواتير المشتريات، المهام، اليوميات، العادات، وملفات العملاء) في ملف JSON موحد، واستعادتها على أي جهاز آخر مع فحص وتدقيق السجلات ومنع التكرار نهائياً.
        </p>

        {/* Live Workspace Counters Badge */}
        <div className="pt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[var(--ink)]">
          <span className="opacity-75">بياناتك الحالية على هذا الجهاز:</span>
          <span className="px-2 py-0.5 rounded-lg bg-[var(--paper)] border border-[var(--paper-border)] shadow-2xs">
            📦 {currentStats.products} منتج
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-[var(--paper)] border border-[var(--paper-border)] shadow-2xs">
            🛒 {currentStats.sales + currentStats.orders} مبيعات وطلبات
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-[var(--paper)] border border-[var(--paper-border)] shadow-2xs">
            ✅ {currentStats.tasks} مهمة
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-[var(--paper)] border border-[var(--paper-border)] shadow-2xs">
            📖 {currentStats.reflections} يومية
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-[var(--paper)] border border-[var(--paper-border)] shadow-2xs">
            🎯 {currentStats.habits} عادة
          </span>
        </div>
      </div>

      {/* Success Notification Banner */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-3 animate-fade-in shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <div className="flex-1">{successMessage}</div>
        </div>
      )}

      {/* Grid: Export Card vs Import Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* EXPORT CARD */}
        <div className="p-4 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] flex flex-col justify-between space-y-4 shadow-xs">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-[var(--olive)]/15 text-[var(--olive-dark)]">
                <Download className="w-5 h-5 text-[var(--olive)]" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[var(--ink)]">تصدير النسخة الاحتياطية الموحدة</h4>
                <p className="text-[11px] text-[var(--ink-muted)]">ملف JSON شامل لجميع أقسام المنظومة</p>
              </div>
            </div>
            <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed pt-1">
              يولد ملفاً يحتوي على جميع بيانات ERP والمهام واليوميات والعملاء لنقلها إلى هاتف، كمبيوتر، أو حفظها في سحابتك الخاصة.
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <button
              onClick={handleExportJSON}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[var(--olive)] to-[var(--olive-dark)] hover:opacity-95 text-xs font-bold text-white shadow-md transition-all active:scale-98"
            >
              <Download className="w-4 h-4" />
              <span>تحميل ملف النسخة الاحتياطية (JSON)</span>
            </button>

            <button
              onClick={handleCopyJSON}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[var(--paper)] hover:bg-[var(--paper-border)] border border-[var(--paper-border)] text-xs font-semibold text-[var(--ink)] transition-all"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 dark:text-emerald-400">تم نسخ كود JSON للحافظة!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[var(--copper)]" />
                  <span>نسخ كود JSON الموحد للحافظة</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* IMPORT & UPLOAD CARD */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-4 shadow-xs ${
            isDragging
              ? 'bg-[var(--olive)]/15 border-[var(--olive)] ring-2 ring-[var(--olive)]/40'
              : 'bg-[var(--paper-2)] border-[var(--paper-border)]'
          }`}
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-[var(--copper)]/15 text-[var(--copper)]">
                <Upload className="w-5 h-5 text-[var(--copper)]" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[var(--ink)]">استيراد وفحص نسخة احتياطية</h4>
                <p className="text-[11px] text-[var(--ink-muted)]">مع تدقيق السجلات والدمج الذكي</p>
              </div>
            </div>
            <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed pt-1">
              اسحب ملف JSON وأفلته هنا أو اختره من جهازك لفحصه والتحقق من محتوياته ومطابقتها قبل الاستيراد.
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileInputChange}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[var(--copper)] hover:opacity-95 text-xs font-bold text-white shadow-md transition-all active:scale-98"
            >
              <FileCode className="w-4 h-4" />
              <span>اختيار ملف JSON من الجهاز</span>
            </button>

            <button
              onClick={() => setShowPasteArea(!showPasteArea)}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[var(--paper)] hover:bg-[var(--paper-border)] border border-[var(--paper-border)] text-xs font-semibold text-[var(--ink)] transition-all"
            >
              <ArrowRightLeft className="w-4 h-4 text-[var(--olive)]" />
              <span>{showPasteArea ? 'إخفاء حقل اللصق المباشر' : 'لصق كود JSON مباشرة'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Paste JSON Raw Text Area */}
      {showPasteArea && (
        <div className="p-4 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-3 animate-fade-in">
          <label className="block text-xs font-bold text-[var(--ink)] flex items-center gap-2">
            <FileCode className="w-4 h-4 text-[var(--copper)]" />
            <span>الصق نص النسخة الاحتياطية (JSON Code):</span>
          </label>
          <textarea
            value={rawJsonInput}
            onChange={(e) => setRawJsonInput(e.target.value)}
            placeholder="الصق كود JSON الكامل هنا للبدء بالفحص والمطابقة..."
            rows={4}
            dir="ltr"
            className="w-full p-3 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] text-xs font-mono text-[var(--ink)] focus:outline-none focus:border-[var(--olive)] resize-y"
          />
          <div className="flex justify-end">
            <button
              disabled={!rawJsonInput.trim()}
              onClick={() => processInspection(rawJsonInput)}
              className="px-4 py-2 bg-[var(--olive)] disabled:opacity-50 hover:bg-[var(--olive-dark)] text-white text-xs font-bold rounded-xl shadow-xs transition-all"
            >
              فحص وتدقيق البيانات المدخلة
            </button>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* VERIFICATION & INSPECTION AUDIT PANEL (THE CORE PROMPT REQUIREMENT) */}
      {/* ======================================================== */}
      {inspection && (
        <div className="p-5 rounded-3xl bg-[var(--paper-card)] border-2 border-[var(--olive)]/40 shadow-xl space-y-5 animate-fade-in text-[var(--ink)]">
          {/* Audit Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[var(--paper-border)] gap-2">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[var(--ink)] flex items-center gap-2">
                  <span>تقرير فحص وتدقيق النسخة الاحتياطية</span>
                  {inspection.isValid ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                      ملف سليم ومطابق 100%
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-700 dark:text-rose-400 border border-rose-500/30">
                      تنبيه: ملف غير صالح
                    </span>
                  )}
                </h3>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  تاريخ النسخة:{' '}
                  {inspection.exportDate
                    ? new Date(inspection.exportDate).toLocaleString('ar-SY')
                    : 'غير محدد'}{' '}
                  • الإصدار: {inspection.version}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-[var(--olive-dark)] bg-[var(--olive)]/15 px-3 py-1 rounded-xl">
                إجمالي السجلات بالملف: {inspection.totalIncomingRecords}
              </span>
            </div>
          </div>

          {!inspection.isValid ? (
            <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>{inspection.errorMessage || 'الملف تالف أو غير متوافق.'}</span>
            </div>
          ) : (
            <>
              {/* Conflict & Deduplication Summary Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-right">
                  <div className="text-[11px] text-emerald-800 dark:text-emerald-300 font-semibold">
                    سجلات جديدة ستضاف
                  </div>
                  <div className="text-xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
                    +{inspection.totalNewRecordsToAdd}
                  </div>
                  <div className="text-[10px] text-emerald-700/80">غير موجودة في هذا الجهاز</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-right">
                  <div className="text-[11px] text-amber-800 dark:text-amber-300 font-semibold">
                    سجلات متطابقة (تمنع من التكرار)
                  </div>
                  <div className="text-xl font-black text-amber-700 dark:text-amber-400 mt-1">
                    {inspection.totalExistingDuplicates}
                  </div>
                  <div className="text-[10px] text-amber-700/80">ستُدمج بأمان دون مضاعفة</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-right">
                  <div className="text-[11px] text-blue-800 dark:text-blue-300 font-semibold">
                    السجلات الحالية بهذا الجهاز
                  </div>
                  <div className="text-xl font-black text-blue-700 dark:text-blue-400 mt-1">
                    {Object.values(currentStats).reduce((a, b) => a + b, 0)}
                  </div>
                  <div className="text-[10px] text-blue-700/80">محفوظة ومحمية</div>
                </div>
              </div>

              {/* Detailed Breakdown Matrix Table */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-[var(--olive)]" />
                  <span>تفاصيل ومطابقة أقسام البيانات (Entity Verification Matrix):</span>
                </h4>

                <div className="overflow-x-auto rounded-2xl border border-[var(--paper-border)] bg-[var(--paper)]">
                  <table className="w-full text-xs text-right">
                    <thead>
                      <tr className="bg-[var(--paper-2)] border-b border-[var(--paper-border)] text-[var(--ink-muted)] font-bold text-[11px]">
                        <th className="p-3">نوع البيانات (Entity)</th>
                        <th className="p-3 text-center">في الملف</th>
                        <th className="p-3 text-center">الحالي بالجهاز</th>
                        <th className="p-3 text-center">الجديد المكتشف</th>
                        <th className="p-3 text-center">المتطابق (بدون تكرار)</th>
                        <th className="p-3">حالة التدقيق</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--paper-border)]">
                      {inspection.stats.map((item) => (
                        <tr
                          key={item.id}
                          className="hover:bg-[var(--paper-2)]/60 transition-colors text-[var(--ink)]"
                        >
                          <td className="p-3 font-semibold flex items-center gap-2">
                            {getIcon(item.iconName)}
                            <span>{item.labelAr}</span>
                          </td>
                          <td className="p-3 text-center font-mono font-bold text-slate-700 dark:text-slate-300">
                            {item.fileCount}
                          </td>
                          <td className="p-3 text-center font-mono text-[var(--ink-muted)]">
                            {item.currentCount}
                          </td>
                          <td className="p-3 text-center font-mono font-bold text-emerald-600 dark:text-emerald-400">
                            {item.newCount > 0 ? `+${item.newCount}` : '0'}
                          </td>
                          <td className="p-3 text-center font-mono text-amber-600 dark:text-amber-400">
                            {item.duplicateCount}
                          </td>
                          <td className="p-3">
                            {item.newCount > 0 ? (
                              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold">
                                <CheckCircle2 className="w-3 h-3" />
                                سليم ومحدث
                              </span>
                            ) : item.fileCount > 0 ? (
                              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-blue-500/15 text-blue-700 dark:text-blue-400 font-medium">
                                متطابق ومحمي
                              </span>
                            ) : (
                              <span className="text-[10px] text-[var(--ink-muted)]">لا توجد سجلات</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mode Selection */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold text-[var(--ink)]">طريقة الاستعادة والدمج المطلوبة:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label
                    onClick={() => setImportMode('smart_merge')}
                    className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
                      importMode === 'smart_merge'
                        ? 'border-[var(--olive)] bg-[var(--olive)]/10 ring-2 ring-[var(--olive)]/30'
                        : 'border-[var(--paper-border)] bg-[var(--paper)] hover:bg-[var(--paper-2)]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'smart_merge'}
                      onChange={() => setImportMode('smart_merge')}
                      className="mt-1 text-[var(--olive)] cursor-pointer"
                    />
                    <div>
                      <div className="text-xs font-extrabold text-[var(--ink)] flex items-center gap-1.5">
                        <span>الدمج الذكي بدون تكرار (مستحسن)</span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-[var(--olive)] text-white font-bold">
                          Smart Merge
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed mt-1">
                        يضيف السجلات والمنتجات الجديدة فقط، ويدمج سجلات العادات واليوميات السابقة مع الحفاظ على البيانات الموجودة حالياً على هذا الجهاز بدون أي تكرار.
                      </p>
                    </div>
                  </label>

                  <label
                    onClick={() => setImportMode('overwrite')}
                    className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
                      importMode === 'overwrite'
                        ? 'border-rose-500 bg-rose-500/10 ring-2 ring-rose-500/30'
                        : 'border-[var(--paper-border)] bg-[var(--paper)] hover:bg-[var(--paper-2)]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'overwrite'}
                      onChange={() => setImportMode('overwrite')}
                      className="mt-1 text-rose-600 cursor-pointer"
                    />
                    <div>
                      <div className="text-xs font-extrabold text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                        <span>الاستعادة الكاملة والاستبدال</span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-600 text-white font-bold">
                          Overwrite
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed mt-1">
                        يستبدل كافة بيانات هذا الجهاز ببيانات ملف النسخة الاحتياطية بالكامل، مع حذف أي سجلات لم تكن موجودة في الملف.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-3 border-t border-[var(--paper-border)]">
                <button
                  onClick={() => {
                    setInspection(null);
                    setRawJsonInput('');
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[var(--paper-border)] hover:bg-[var(--paper-2)] text-xs font-semibold text-[var(--ink)] transition-colors"
                >
                  إلغاء وفحص ملف آخر
                </button>

                <button
                  disabled={isProcessing}
                  onClick={handleConfirmImport}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white text-xs font-bold shadow-lg transition-all active:scale-98 disabled:opacity-50"
                >
                  {isProcessing ? (
                    <RotateCcw className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>تأكيد واستيراد البيانات (Restore & Apply)</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
