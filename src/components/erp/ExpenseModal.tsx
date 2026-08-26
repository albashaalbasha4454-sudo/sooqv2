import React, { useState } from 'react';
import { CreditCard, CheckCircle2, AlertCircle, Plus, DollarSign, Calendar, FileText } from 'lucide-react';
import { AppModal } from '../ui/AppModal';
import { AppButton } from '../ui/AppButton';
import { AppInput } from '../ui/AppInput';
import { AppSelect } from '../ui/AppSelect';
import { ERPExpense, ERPAccount, ExpenseCategory } from '../../types/erpTypes';
import { getTodayString } from '../../utils/dateUtils';

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveExpense: (expense: ERPExpense) => void;
  accounts: ERPAccount[];
}

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  isOpen,
  onClose,
  onSaveExpense,
  accounts,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('rent');
  const [amount, setAmount] = useState<number>(0);
  const [accountId, setAccountId] = useState<string>(accounts[0]?.id || 'cash_vault');
  const [date, setDate] = useState<string>(getTodayString());
  const [receiptNumber, setReceiptNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('يرجى كتابة بيان أو عنوان المصروف');
      return;
    }
    if (amount <= 0) {
      setError('قيمة المصروف يجب أن تكون أكبر من الصفر');
      return;
    }

    const newExpense: ERPExpense = {
      id: `exp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: title.trim(),
      category,
      amount: Number(amount),
      accountId,
      date,
      receiptNumber: receiptNumber.trim() || undefined,
      notes: notes.trim() || undefined,
      recordedBy: 'admin',
      isDeleted: false,
      createdAt: new Date().toISOString(),
    };

    onSaveExpense(newExpense);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
      // Reset form
      setTitle('');
      setAmount(0);
      setReceiptNumber('');
      setNotes('');
    }, 600);
  };

  return (
    <AppModal
      isOpen={isOpen}
      onClose={onClose}
      title="تسجيل مصروف تشغيلي جديد"
      subtitle="سجل مصاريف المحل والرواتب والخدمات مع الخصم التلقائي من الخزينة المختارة"
      maxWidth="lg"
      icon={<CreditCard className="w-5 h-5 text-[var(--copper)]" />}
    >
      {isSuccess ? (
        <div className="p-8 text-center flex flex-col items-center justify-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h4 className="text-lg font-black text-[var(--ink)]">تم تسجيل المصروف بنجاح!</h4>
          <p className="text-xs text-[var(--ink-light)]">تم خصم القيمة من رصيد الخزينة وتحديث صافي الأرباح.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 text-right">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-800 dark:text-rose-300 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AppInput
              label="بيان / عنوان المصروف"
              placeholder="مثال: فاتورة كهرباء، كراتين شحن، راتب كاشير..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <AppSelect
              label="فئة المصروف"
              options={[
                { value: 'rent', label: 'إيجار الفرع والمستودع' },
                { value: 'salaries', label: 'رواتب وأجور الموظفين' },
                { value: 'electricity_utilities', label: 'كهرباء ومرافق وانترنت' },
                { value: 'shipping_logistics', label: 'شحن ولوجستيات وتوصيل' },
                { value: 'stationery_packaging', label: 'تغليف وأكياس وقرطاسية' },
                { value: 'marketing_ads', label: 'تسويق وإعلانات وترويج' },
                { value: 'maintenance', label: 'صيانة ومعدات' },
                { value: 'other', label: 'مصاريف نثرية أخرى' },
              ]}
              value={category}
              onChange={(e: any) => setCategory(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AppInput
              label="قيمة المصروف (ل.س)"
              type="number"
              min={1}
              placeholder="0"
              value={amount || ''}
              onChange={(e) => setAmount(Number(e.target.value))}
              required
              leftIcon={<DollarSign className="w-4 h-4 text-[var(--ink-light)]" />}
            />

            <AppSelect
              label="الخزينة المخصوم منها"
              options={accounts.map((acc) => ({
                value: acc.id,
                label: `${acc.nameAr} (الرصيد: ${acc.balance.toLocaleString()} ل.س)`,
              }))}
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AppInput
              label="تاريخ الصرف"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              leftIcon={<Calendar className="w-4 h-4 text-[var(--ink-light)]" />}
            />

            <AppInput
              label="رقم الإيصال / السند (اختياري)"
              placeholder="REC-001"
              value={receiptNumber}
              onChange={(e) => setReceiptNumber(e.target.value)}
              leftIcon={<FileText className="w-4 h-4 text-[var(--ink-light)]" />}
            />
          </div>

          <AppInput
            label="ملاحظات وتفاصيل إضافية"
            placeholder="تفاصيل إضافية عن المصروف..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[var(--paper-border)]">
            <AppButton type="button" variant="secondary" onClick={onClose}>
              إلغاء
            </AppButton>
            <AppButton type="submit" variant="primary" leftIcon={<Plus className="w-4 h-4" />}>
              تسجيل المصروف وخصمه
            </AppButton>
          </div>
        </form>
      )}
    </AppModal>
  );
};
