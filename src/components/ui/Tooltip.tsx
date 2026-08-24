/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Tooltip Component: Accessible, hover/touch-friendly Arabic & English support
 */

import React, { useState, useRef, useEffect } from 'react';
import { HelpCircle, Info } from 'lucide-react';

interface TooltipProps {
  content: React.ReactNode;
  children?: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
  showIcon?: boolean;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  position = 'top',
  className = '',
  showIcon = false,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);

  // Close on outside click for mobile touch friendliness
  useEffect(() => {
    if (!isVisible) return;
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target as Node)) {
        setIsVisible(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isVisible]);

  const positionClasses = {
    top: 'bottom-full start-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full start-1/2 -translate-x-1/2 mt-2',
    left: 'end-full top-1/2 -translate-y-1/2 me-2',
    right: 'start-full top-1/2 -translate-y-1/2 ms-2',
  };

  return (
    <div
      ref={triggerRef}
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onClick={() => setIsVisible((prev) => !prev)}
      role="tooltip"
      aria-label={typeof content === 'string' ? content : undefined}
    >
      {children}
      {showIcon && !children && (
        <button
          type="button"
          className="p-1 text-[var(--ink-muted)] hover:text-[var(--olive)] rounded-md transition-colors inline-flex items-center"
          aria-label="مزيد من المعلومات"
        >
          <Info className="w-3.5 h-3.5" />
        </button>
      )}

      {isVisible && (
        <div
          className={`absolute z-50 px-3 py-2 text-xs font-normal text-white bg-slate-900/95 dark:bg-slate-800/95 border border-slate-700/80 rounded-xl shadow-xl backdrop-blur-xs max-w-xs min-w-[140px] text-right pointer-events-none transition-all duration-150 animate-in fade-in zoom-in-95 ${positionClasses[position]}`}
          style={{ width: 'max-content', maxWidth: '240px' }}
        >
          <div className="leading-relaxed text-[11px] text-slate-100">{content}</div>
        </div>
      )}
    </div>
  );
};
