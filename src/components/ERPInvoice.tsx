/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Sooq Alketab Official High-Precision Printable Invoice Component (Vector SVG & Multi-page Ready)
 */

import React, { useRef } from 'react';
import { Printer, Download, Share2, Check, Phone, MessageSquare, Globe, ArrowRight, BookOpen } from 'lucide-react';
import { ERPSaleTransaction } from '../types/erpTypes';

interface ERPInvoiceProps {
  sale: ERPSaleTransaction;
  onClose?: () => void;
}

export const ERPInvoice: React.FC<ERPInvoiceProps> = ({ sale, onClose }) => {
  const printContainerRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const formattedDate = new Date(sale.createdAt).toLocaleString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="space-y-4">
      {/* Top Action Bar (Screen Only) */}
      <div className="no-print flex items-center justify-between p-4 rounded-2xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--olive)] text-white flex items-center justify-center font-bold">
            <Printer className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--ink)]">معاينة وطباعة الفاتورة الرسمية</h3>
            <p className="text-xs text-[var(--ink-muted)]">رقم المعاملة: {sale.invoiceNumber}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onClose && (
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--paper-2)] hover:bg-[var(--paper-border)] text-[var(--ink)] transition-colors"
            >
              إغلاق
            </button>
          )}
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white shadow-md transition-all active:scale-95"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة الفاتورة (Print / PDF)</span>
          </button>
        </div>
      </div>

      {/* Printable Invoice Document Body */}
      <div
        ref={printContainerRef}
        id="erp-printable-invoice"
        className="printable-invoice bg-white text-slate-900 p-8 sm:p-10 rounded-2xl border border-slate-200 shadow-lg max-w-3xl mx-auto space-y-6"
        style={{ fontFamily: "'IBM Plex Sans Arabic', 'Noto Serif Arabic', system-ui, sans-serif" }}
      >
        {/* Header with Official SVG Vector Emblem */}
        <div className="flex items-start justify-between border-b-2 border-slate-900 pb-6">
          <div className="flex items-center gap-4">
            {/* Embedded High-Definition SVG Vector Logo */}
            <div className="w-16 h-16 rounded-2xl bg-slate-900 text-white flex items-center justify-center p-2.5 shadow-md">
              <svg viewBox="0 0 100 100" className="w-full h-full text-amber-400" fill="currentColor">
                <path d="M50 15 L85 30 L85 75 L50 90 L15 75 L15 30 Z" fill="none" stroke="currentColor" strokeWidth="4" />
                <path d="M50 15 L50 90" stroke="currentColor" strokeWidth="4" />
                <path d="M15 30 L50 45 L85 30" fill="none" stroke="currentColor" strokeWidth="4" />
                <circle cx="50" cy="45" r="5" fill="#f59e0b" />
                <path d="M30 48 Q50 35 70 48" fill="none" stroke="#f59e0b" strokeWidth="3" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 font-serif-arabic">
                سوق الكتاب 2026
              </h1>
              <p className="text-xs font-semibold text-slate-600">
                Sooq Alketab | دار النشر والتوزيع وخدمات القراء
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                سجل تجاري معتمد • دمشق / فروع الشحن لكافة المحافظات
              </p>
            </div>
          </div>

          <div className="text-left space-y-1">
            <span className="inline-block px-3 py-1 bg-slate-100 text-slate-900 font-mono font-bold text-xs rounded-lg border border-slate-300">
              فاتورة مبيعات نقدية
            </span>
            <div className="text-sm font-black font-mono text-slate-900">{sale.invoiceNumber}</div>
            <div className="text-[11px] text-slate-500">{formattedDate}</div>
          </div>
        </div>

        {/* Customer & Transaction Info */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <div>
            <span className="text-slate-500 block text-[10px]">العميل الكريم:</span>
            <span className="font-bold text-slate-900 text-sm">
              {sale.customerName || 'عميل المحل / بيع مباشر'}
            </span>
          </div>
          {sale.customerPhone && (
            <div>
              <span className="text-slate-500 block text-[10px]">رقم الهاتف:</span>
              <span className="font-mono font-bold text-slate-900 text-xs">{sale.customerPhone}</span>
            </div>
          )}
          <div>
            <span className="text-slate-500 block text-[10px]">الكاشير المسؤول:</span>
            <span className="font-bold text-slate-900">{sale.cashierName}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px]">طريقة السداد:</span>
            <span className="font-bold text-slate-900">
              {sale.paymentMethod === 'cash' ? 'نقداً (كاش)' : 'تحويل بنكي / دفع إلكتروني'}
            </span>
          </div>
        </div>

        {/* Items Table (Smart Layout supporting up to 130+ items with page-break) */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-900 bg-slate-100 text-slate-900">
                <th className="py-2.5 px-3 font-bold text-center w-12">#</th>
                <th className="py-2.5 px-3 font-bold">اسم الكتاب / الصنف</th>
                <th className="py-2.5 px-3 font-bold text-center w-16">الكمية</th>
                <th className="py-2.5 px-3 font-bold text-left w-24">السعر الفردي</th>
                <th className="py-2.5 px-3 font-bold text-left w-20">الخصم</th>
                <th className="py-2.5 px-3 font-bold text-left w-24">الإجمالي</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {sale.items.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 text-center text-slate-500 font-mono">{idx + 1}</td>
                  <td className="py-2.5 px-3">
                    <div className="font-bold text-slate-900">{item.productTitle}</div>
                    {item.author && <div className="text-[10px] text-slate-500">المؤلف: {item.author}</div>}
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-900">
                    {item.quantity}
                  </td>
                  <td className="py-2.5 px-3 text-left font-mono">${item.unitPrice.toFixed(2)}</td>
                  <td className="py-2.5 px-3 text-left font-mono text-amber-700">
                    {item.discount > 0 ? `-$${item.discount.toFixed(2)}` : '-'}
                  </td>
                  <td className="py-2.5 px-3 text-left font-mono font-bold text-slate-900">
                    ${item.total.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals Calculation Box */}
        <div className="flex justify-end pt-4 border-t-2 border-slate-900">
          <div className="w-full sm:w-72 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>المجموع الفرعي:</span>
              <span className="font-mono font-bold">${sale.subtotal.toFixed(2)}</span>
            </div>
            {sale.totalDiscount > 0 && (
              <div className="flex justify-between text-rose-600 font-semibold">
                <span>إجمالي الخصم الممنوح:</span>
                <span className="font-mono">-${sale.totalDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-300">
              <span>المبلغ النهائي المستحق:</span>
              <span className="font-mono text-lg text-emerald-700">${sale.finalTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Official Footer with Contacts & Social Channels */}
        <div className="pt-6 border-t border-slate-200 text-center space-y-3">
          <p className="text-xs font-bold text-slate-700">
            شكراً لتعاملكم مع سوق الكتاب 2026 • متعة القراءة تبدأ من هنا 📚
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-600 bg-slate-50 py-2.5 px-4 rounded-xl border border-slate-200">
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-emerald-600 font-bold">واتساب:</span>
              <span>0940392619</span>
            </div>
            <span className="text-slate-300">|</span>
            <div className="flex items-center gap-1.5">
              <span className="text-blue-600 font-bold">فيسبوك:</span>
              <span className="font-mono">SooqAlketab</span>
            </div>
            <span className="text-slate-300">|</span>
            <div className="flex items-center gap-1.5">
              <span className="text-pink-600 font-bold">انستقرام:</span>
              <span className="font-mono">Sooq_alketab</span>
            </div>
          </div>

          <p className="text-[10px] text-slate-400">
            البضاعة المباعة يمكن استبدالها خلال 3 أيام بشرط سلامة النسخة وإحضار الفاتورة الرسمية.
          </p>
        </div>
      </div>
    </div>
  );
};
