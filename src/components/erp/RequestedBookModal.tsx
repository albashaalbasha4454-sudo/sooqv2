import React, { useState } from 'react';
import { FileQuestion, CheckCircle2, AlertCircle, Plus, BookOpen, User, Phone, Building } from 'lucide-react';
import { AppModal } from '../ui/AppModal';
import { AppButton } from '../ui/AppButton';
import { AppInput } from '../ui/AppInput';
import { AppSelect } from '../ui/AppSelect';
import { ERPRequestedBook } from '../../types/erpTypes';

interface RequestedBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveRequestedBook: (req: ERPRequestedBook) => void;
  initialBookTitle?: string;
  initialAuthor?: string;
}

export const RequestedBookModal: React.FC<RequestedBookModalProps> = ({
  isOpen,
  onClose,
  onSaveRequestedBook,
  initialBookTitle = '',
  initialAuthor = '',
}) => {
  const [bookTitle, setBookTitle] = useState(initialBookTitle);
  const [author, setAuthor] = useState(initialAuthor);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [urgency, setUrgency] = useState<'normal' | 'urgent'>('normal');
  const [publisherTarget, setPublisherTarget] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!bookTitle.trim()) {
      setError('يرجى كتابة عنوان الكتاب المطلوب');
      return;
    }
    if (!customerName.trim() || !customerPhone.trim()) {
      setError('يرجى كتابة اسم العميل ورقم هاتفه للتواصل معه فور توفر الكتاب');
      return;
    }

    const newReq: ERPRequestedBook = {
      id: `req_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      productType: 'book',
      bookTitle: bookTitle.trim(),
      author: author.trim() || undefined,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      urgency,
      publisherTarget: publisherTarget.trim() || undefined,
      status: 'requested',
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString(),
      cashierName: 'admin',
    };

    onSaveRequestedBook(newReq);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
      // Reset form
      setBookTitle('');
      setAuthor('');
      setCustomerName('');
      setCustomerPhone('');
      setNotes('');
    }, 600);
  };

  return (
    <AppModal
      isOpen={isOpen}
      onClose={onClose}
      title="تسجيل طلب كتاب غير متوفر (Requested Book)"
      subtitle="سجل بيانات الكتاب والزبون لطلب النسخة من دور النشر والموردين وإبلاغ العميل فور وصولها"
      maxWidth="lg"
      icon={<FileQuestion className="w-5 h-5 text-[var(--olive)]" />}
    >
      {isSuccess ? (
        <div className="p-8 text-center flex flex-col items-center justify-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h4 className="text-lg font-black text-[var(--ink)]">تم تسجيل طلب الكتاب بنجاح!</h4>
          <p className="text-xs text-[var(--ink-light)]">أصبح الطلب مسجلاً في دفتر النواقص للتواصل مع الناشر.</p>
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
              label="عنوان الكتاب المطلوب"
              placeholder="مثال: تاريخ دمشق، فن الحرب..."
              value={bookTitle}
              onChange={(e) => setBookTitle(e.target.value)}
              required
              leftIcon={<BookOpen className="w-4 h-4 text-[var(--ink-light)]" />}
            />
            <AppInput
              label="اسم المؤلف"
              placeholder="اسم الكاتب أو المترجم"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AppInput
              label="اسم العميل"
              placeholder="الاسم الكامل للقارئ"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
              leftIcon={<User className="w-4 h-4 text-[var(--ink-light)]" />}
            />
            <AppInput
              label="رقم الهاتف أو الواتساب"
              placeholder="09XXXXXXXX"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              required
              leftIcon={<Phone className="w-4 h-4 text-[var(--ink-light)]" />}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AppSelect
              label="درجة الاستعجال"
              options={[
                { value: 'normal', label: 'عادي (مع أقرب شحنة مورد)' },
                { value: 'urgent', label: 'عاجل جداً (طلب فوري خاص)' },
              ]}
              value={urgency}
              onChange={(e: any) => setUrgency(e.target.value)}
            />
            <AppInput
              label="دار النشر المقترحة"
              placeholder="دار الفكر، دار التنوير، جرير..."
              value={publisherTarget}
              onChange={(e) => setPublisherTarget(e.target.value)}
              leftIcon={<Building className="w-4 h-4 text-[var(--ink-light)]" />}
            />
          </div>

          <AppInput
            label="ملاحظات العميل أو مواصفات النسخة"
            placeholder="مثال: يبحث عن الطبعة المجلدة، أو طبعة محددة..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[var(--paper-border)]">
            <AppButton type="button" variant="secondary" onClick={onClose}>
              إلغاء
            </AppButton>
            <AppButton type="submit" variant="primary" leftIcon={<Plus className="w-4 h-4" />}>
              تسجيل الطلب فوراً
            </AppButton>
          </div>
        </form>
      )}
    </AppModal>
  );
};
