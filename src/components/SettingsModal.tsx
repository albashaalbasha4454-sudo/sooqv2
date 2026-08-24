/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  X,
  RotateCcw,
  Volume2,
  Sparkles,
  Palette,
  Globe,
  Droplets,
  ShieldCheck,
  FileSpreadsheet,
  Database,
  DownloadCloud,
  Wifi,
  WifiOff,
  SlidersHorizontal,
  ArrowRightLeft,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UnifiedDataSyncUtility } from './UnifiedDataSyncUtility';

type SettingsTab = 'data_sync' | 'general' | 'csv_exports';

export const SettingsModal: React.FC = () => {
  const {
    state,
    t,
    isSettingsOpen,
    setIsSettingsOpen,
    updateSettings,
    resetToSampleData,
    exportTasksCSV,
    exportJournalCSV,
    isOnline,
    isInstallable,
    promptInstallApp,
  } = useApp();

  const [activeTab, setActiveTab] = useState<SettingsTab>('data_sync');

  if (!isSettingsOpen) return null;

  const handleReset = () => {
    if (window.confirm(t.settings.resetConfirm)) {
      resetToSampleData();
      setIsSettingsOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-[var(--paper-card)] border border-[var(--paper-border)] w-full max-w-2xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden text-[var(--ink)]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--paper-border)] flex items-center justify-between bg-[var(--paper-2)]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[var(--olive)]/15 text-[var(--olive-dark)]">
              <SlidersHorizontal className="w-5 h-5 text-[var(--olive)]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--ink)]">
                {t.settings.title}
              </h2>
              <p className="text-[11px] text-[var(--ink-muted)]">
                إدارة النسخ الاحتياطي الموحد، المزامنة، وتفضيلات بيئة العمل
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)] rounded-lg hover:bg-[var(--paper-border)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 py-2 border-b border-[var(--paper-border)] bg-[var(--paper)] flex items-center gap-2">
          <button
            onClick={() => setActiveTab('data_sync')}
            className={`flex items-center gap-2 py-2 px-3.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'data_sync'
                ? 'bg-[var(--olive)] text-white shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--paper-2)]'
            }`}
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span>استيراد وتصدير البيانات الموحد</span>
          </button>

          <button
            onClick={() => setActiveTab('general')}
            className={`flex items-center gap-2 py-2 px-3.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'general'
                ? 'bg-[var(--olive)] text-white shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--paper-2)]'
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>المظهر والتفضيلات العامة</span>
          </button>

          <button
            onClick={() => setActiveTab('csv_exports')}
            className={`flex items-center gap-2 py-2 px-3.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'csv_exports'
                ? 'bg-[var(--olive)] text-white shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--paper-2)]'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>جداول CSV السريعة</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1: UNIFIED DATA EXPORT & IMPORT UTILITY */}
          {activeTab === 'data_sync' && (
            <UnifiedDataSyncUtility onClose={() => setIsSettingsOpen(false)} />
          )}

          {/* TAB 2: GENERAL SETTINGS & THEMES */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              {/* Language Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[var(--ink-muted)] flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[var(--copper)]" />
                  <span>{t.settings.language}</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => updateSettings({ language: 'ar' })}
                    className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition-all ${
                      state.settings.language === 'ar'
                        ? 'bg-[var(--olive)] border-[var(--olive-dark)] text-white shadow-md'
                        : 'bg-[var(--paper-2)] border-[var(--paper-border)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--paper-border)]'
                    }`}
                  >
                    العربية (RTL)
                  </button>
                  <button
                    onClick={() => updateSettings({ language: 'en' })}
                    className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition-all ${
                      state.settings.language === 'en'
                        ? 'bg-[var(--olive)] border-[var(--olive-dark)] text-white shadow-md'
                        : 'bg-[var(--paper-2)] border-[var(--paper-border)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--paper-border)]'
                    }`}
                  >
                    English (LTR)
                  </button>
                </div>
              </div>

              {/* Theme Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[var(--ink-muted)] flex items-center gap-2">
                  <Palette className="w-4 h-4 text-[var(--copper)]" />
                  <span>{t.settings.theme}</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'paper', label: 'ورقي طبيعي (دفتر الصباح)', color: '#f8f6f0' },
                    { id: 'midnight', label: t.settings.themeMidnight, color: '#090d0b' },
                    { id: 'dark', label: t.settings.themeDark, color: '#16201b' },
                    { id: 'emerald', label: t.settings.themeEmerald, color: '#062f27' },
                    { id: 'sunset', label: t.settings.themeSunset, color: '#45261b' },
                    { id: 'light', label: t.settings.themeLight, color: '#ffffff' },
                  ].map((th) => (
                    <button
                      key={th.id}
                      onClick={() => updateSettings({ theme: th.id as any })}
                      className={`p-2.5 rounded-xl border text-xs font-medium flex items-center gap-2 transition-all ${
                        state.settings.theme === th.id
                          ? 'border-[var(--olive)] bg-[var(--paper-2)] text-[var(--ink)] ring-2 ring-[var(--olive)]/30 font-bold shadow-xs'
                          : 'border-[var(--paper-border)] bg-[var(--paper)] text-[var(--ink-muted)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-[var(--paper-border)] shrink-0 shadow-xs"
                        style={{ backgroundColor: th.color }}
                      />
                      <span className="truncate">{th.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Offline & App Installation Section */}
              <div className="p-4 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {isOnline ? (
                      <Wifi className="w-4 h-4 text-[var(--olive)]" />
                    ) : (
                      <WifiOff className="w-4 h-4 text-[var(--copper)]" />
                    )}
                    <span className="text-xs font-bold text-[var(--ink)]">
                      {isOnline ? 'حالة الاتصال: متصل بالإنترنت' : 'حالة الاتصال: غير متصل (Offline Mode)'}
                    </span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--olive)]/15 text-[var(--olive-dark)] border border-[var(--olive)]/30 font-bold">
                    PWA Ready ⚡
                  </span>
                </div>

                <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
                  هذا الموقع يعمل كـ Progressive Web App (PWA)، يمكنك فتحه واستخدامه وإضافة المنتجات والمهام والملاحظات دون الحاجة إلى إنترنت.
                </p>

                {isInstallable && (
                  <button
                    onClick={() => {
                      promptInstallApp();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[var(--olive)] to-[var(--olive-dark)] hover:opacity-95 text-xs font-bold text-white shadow-lg transition-all active:scale-95"
                  >
                    <DownloadCloud className="w-4 h-4" />
                    <span>تثبيت التطبيق على الشاشة الرئيسية (Install App)</span>
                  </button>
                )}
              </div>

              {/* Sound & Confetti Toggles */}
              <div className="space-y-3 pt-2 border-t border-[var(--paper-border)]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--ink)] flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-[var(--olive)]" />
                    {t.settings.sounds}
                  </span>
                  <input
                    type="checkbox"
                    checked={state.settings.enableSounds}
                    onChange={(e) => updateSettings({ enableSounds: e.target.checked })}
                    className="w-4 h-4 text-[var(--olive)] rounded bg-[var(--paper)] border-[var(--paper-border)] cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--ink)] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[var(--copper)]" />
                    {t.settings.confetti}
                  </span>
                  <input
                    type="checkbox"
                    checked={state.settings.enableConfetti}
                    onChange={(e) => updateSettings({ enableConfetti: e.target.checked })}
                    className="w-4 h-4 text-[var(--olive)] rounded bg-[var(--paper)] border-[var(--paper-border)] cursor-pointer"
                  />
                </div>
              </div>

              {/* Water Goal */}
              <div className="pt-2 border-t border-[var(--paper-border)] space-y-2">
                <label className="block text-xs font-semibold text-[var(--ink)] flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-[var(--copper)]" />
                  <span>{t.settings.waterGoal}</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={state.settings.dailyWaterGoal}
                  onChange={(e) => updateSettings({ dailyWaterGoal: Number(e.target.value) || 8 })}
                  className="w-full px-3.5 py-2 bg-[var(--paper)] border border-[var(--paper-border)] rounded-xl text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--olive)]"
                />
              </div>

              {/* Reset to defaults */}
              <div className="pt-4 border-t border-[var(--paper-border)]">
                <button
                  onClick={handleReset}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-xs font-semibold text-rose-600 transition-all active:scale-95"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t.settings.resetData}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: CSV EXPORT UTILITIES */}
          {activeTab === 'csv_exports' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-2">
                <h3 className="text-xs font-bold text-[var(--ink)] flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-[var(--olive)]" />
                  <span>تصدير الجداول بتنسيق CSV (Excel / Google Sheets)</span>
                </h3>
                <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
                  تصدير مباشر للمهام وقوائم اليوميات والتأملات بصيغة CSV مدعومة بترميز UTF-8 الخاص باللغة العربية لفتحها في جداول إكسل دون تشويه النصوص.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={exportTasksCSV}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-[var(--paper)] hover:bg-[var(--paper-2)] border border-[var(--paper-border)] text-xs font-bold text-[var(--ink)] transition-all text-start shadow-xs hover:border-[var(--olive)]/40"
                >
                  <div className="p-2.5 rounded-xl bg-[var(--olive)]/15 text-[var(--olive-dark)] shrink-0">
                    <FileSpreadsheet className="w-5 h-5 text-[var(--olive)]" />
                  </div>
                  <div>
                    <div className="font-bold">تصدير المهام (CSV)</div>
                    <div className="text-[10px] text-[var(--ink-muted)] font-normal mt-0.5">
                      قوائم المهام، الأوقات، الحالات والتصنيفات
                    </div>
                  </div>
                </button>

                <button
                  onClick={exportJournalCSV}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-[var(--paper)] hover:bg-[var(--paper-2)] border border-[var(--paper-border)] text-xs font-bold text-[var(--ink)] transition-all text-start shadow-xs hover:border-[var(--olive)]/40"
                >
                  <div className="p-2.5 rounded-xl bg-[var(--copper)]/15 text-[var(--copper)] shrink-0">
                    <FileSpreadsheet className="w-5 h-5 text-[var(--copper)]" />
                  </div>
                  <div>
                    <div className="font-bold">تصدير اليوميات والتأملات (CSV)</div>
                    <div className="text-[10px] text-[var(--ink-muted)] font-normal mt-0.5">
                      الملاحظات، التأملات الصباحية، والامتنان
                    </div>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[var(--paper-border)] bg-[var(--paper-2)] flex justify-end">
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="px-5 py-2 bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white text-xs font-bold rounded-xl transition-colors shadow-xs"
          >
            {t.common.close}
          </button>
        </div>
      </div>
    </div>
  );
};
