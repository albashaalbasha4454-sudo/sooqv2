import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Sparkles, X } from 'lucide-react';

interface GuideStep {
  title: string;
  desc: string;
  icon?: React.ReactNode;
}

interface HelpGuideBannerProps {
  id: string; // unique ID for dismissal persistence
  title: string;
  summary: string;
  steps: GuideStep[];
  defaultOpen?: boolean;
}

export const HelpGuideBanner: React.FC<HelpGuideBannerProps> = ({
  id,
  title,
  summary,
  steps,
  defaultOpen = false,
}) => {
  const storageKey = `guide_dismissed_${id}`;
  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(storageKey) === 'true';
    } catch {
      return false;
    }
  });

  const [isOpen, setIsOpen] = useState(defaultOpen);

  if (isDismissed) return null;

  const handleDismiss = () => {
    setIsDismissed(true);
    try {
      localStorage.setItem(storageKey, 'true');
    } catch {}
  };

  return (
    <div className="w-full mb-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[var(--paper-2)] to-amber-500/5 border border-amber-500/25 p-3.5 sm:p-4 text-right transition-all no-print">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-800 dark:text-amber-300 shrink-0">
            <HelpCircle className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="text-xs sm:text-sm font-black text-[var(--ink)] truncate">{title}</h4>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-300">
                دليل الاستخدام السريع
              </span>
            </div>
            <p className="text-xs text-[var(--ink-light)] mt-0.5 leading-relaxed">{summary}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="text-xs font-bold text-[var(--olive)] hover:underline flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-[var(--paper-border)] transition-all"
          >
            <span>{isOpen ? 'إخفاء التفاصيل' : 'عرض الشرح'}</span>
            {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={handleDismiss}
            title="إخفاء الدليل نهائياً"
            className="p-1 rounded-lg text-[var(--ink-light)] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="mt-3.5 pt-3.5 border-t border-amber-500/20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 animate-in fade-in duration-200">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-[var(--paper-card)] border border-[var(--paper-border)] flex items-start gap-2.5 text-xs shadow-2xs"
            >
              <div className="w-5 h-5 rounded-full bg-[var(--olive)]/15 text-[var(--olive)] font-black flex items-center justify-center text-[10px] shrink-0">
                {idx + 1}
              </div>
              <div className="min-w-0">
                <div className="font-bold text-[var(--ink)] mb-0.5">{step.title}</div>
                <div className="text-[11px] text-[var(--ink-light)] leading-relaxed">{step.desc}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
