import React, { useState } from 'react';
import { Building2, CheckCircle2, AlertCircle, Plus, Phone, Mail, MapPin, User, Tag } from 'lucide-react';
import { AppModal } from '../ui/AppModal';
import { AppButton } from '../ui/AppButton';
import { AppInput } from '../ui/AppInput';
import { AppSelect } from '../ui/AppSelect';
import { ERPSupplier } from '../../types/erpTypes';

interface SupplierModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveSupplier: (supplier: ERPSupplier) => void;
  editingSupplier?: ERPSupplier | null;
}

export const SupplierModal: React.FC<SupplierModalProps> = ({
  isOpen,
  onClose,
  onSaveSupplier,
  editingSupplier,
}) => {
  const [name, setName] = useState(editingSupplier?.name || '');
  const [categoryType, setCategoryType] = useState(editingSupplier?.categoryType || 'كتب ومطبوعات');
  const [contactPerson, setContactPerson] = useState(editingSupplier?.contactPerson || '');
  const [phone, setPhone] = useState(editingSupplier?.phone || '');
  const [email, setEmail] = useState(editingSupplier?.email || '');
  const [address, setAddress] = useState(editingSupplier?.address || '');
  const [notes, setNotes] = useState(editingSupplier?.notes || '');
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  React.useEffect(() => {
    if (editingSupplier) {
      setName(editingSupplier.name);
      setCategoryType(editingSupplier.categoryType || 'كتب ومطبوعات');
      setContactPerson(editingSupplier.contactPerson);
      setPhone(editingSupplier.phone);
      setEmail(editingSupplier.email || '');
      setAddress(editingSupplier.address || '');
      setNotes(editingSupplier.notes || '');
    } else {
      setName('');
      setCategoryType('كتب ومطبوعات');
      setContactPerson('');
      setPhone('');
      setEmail('');
      setAddress('');
      setNotes('');
    }
    setError(null);
    setIsSuccess(false);
  }, [editingSupplier, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('يرجى إدخال اسم دار النشر أو المورد');
      return;
    }
    if (!phone.trim()) {
      setError('يرجى إدخال رقم هاتف المورد');
      return;
    }

    const supplierData: ERPSupplier = {
      id: editingSupplier ? editingSupplier.id : `sup_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim(),
      categoryType: categoryType.trim(),
      contactPerson: contactPerson.trim() || 'المسؤول التجاري',
      phone: phone.trim(),
      email: email.trim() || undefined,
      address: address.trim() || undefined,
      notes: notes.trim() || undefined,
      totalPurchases: editingSupplier ? editingSupplier.totalPurchases : 0,
      outstandingBalance: editingSupplier ? editingSupplier.outstandingBalance : 0,
      isDeleted: editingSupplier ? editingSupplier.isDeleted : false,
      createdAt: editingSupplier ? editingSupplier.createdAt : new Date().toISOString(),
    };

    onSaveSupplier(supplierData);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 600);
  };

  return (
    <AppModal
      isOpen={isOpen}
      onClose={onClose}
      title={editingSupplier ? 'تعديل بيانات دار النشر / المورد' : 'إضافة دار نشر أو مورد جديد'}
      subtitle="سجل معلومات الاتصال بالمورد وتخصصه لمتابعة فواتير المشتريات والتوريد"
      maxWidth="lg"
      icon={<Building2 className="w-5 h-5 text-[var(--olive)]" />}
    >
      {isSuccess ? (
        <div className="p-8 text-center flex flex-col items-center justify-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h4 className="text-lg font-black text-[var(--ink)]">
            {editingSupplier ? 'تم تحديث بيانات المورد بنجاح!' : 'تمت إضافة المورد بنجاح!'}
          </h4>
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
              label="اسم دار النشر / المورد"
              placeholder="مثال: دار التنوير، شركة التقنية الحديثة..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              leftIcon={<Building2 className="w-4 h-4 text-[var(--ink-light)]" />}
            />

            <AppSelect
              label="تخصص المورد الرئيسي"
              options={[
                { value: 'كتب ومطبوعات', label: 'كتب ومطبوعات ودور نشر' },
                { value: 'إلكترونيات وملحقات', label: 'إلكترونيات وإكسسوارات' },
                { value: 'قرطاسية ومستلزمات', label: 'قرطاسية ودفاتر' },
                { value: 'عام ومتنوع', label: 'عام ومتنوع' },
              ]}
              value={categoryType}
              onChange={(e) => setCategoryType(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AppInput
              label="الشخص المسؤول (Contact Person)"
              placeholder="اسم مندوب المبيعات أو المدير"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              leftIcon={<User className="w-4 h-4 text-[var(--ink-light)]" />}
            />

            <AppInput
              label="رقم الهاتف أو الجوال"
              placeholder="09XXXXXXXX / 011-XXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              leftIcon={<Phone className="w-4 h-4 text-[var(--ink-light)]" />}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AppInput
              label="البريد الإلكتروني (اختياري)"
              type="email"
              placeholder="sales@publisher.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="w-4 h-4 text-[var(--ink-light)]" />}
            />

            <AppInput
              label="العنوان / المدينة والمقر"
              placeholder="دمشق - الحلبوني، بيروت..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              leftIcon={<MapPin className="w-4 h-4 text-[var(--ink-light)]" />}
            />
          </div>

          <AppInput
            label="ملاحظات وشروط التوريد"
            placeholder="مثال: خصم 30% على المطبوعات، الدفع آجل 30 يوم..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[var(--paper-border)]">
            <AppButton type="button" variant="secondary" onClick={onClose}>
              إلغاء
            </AppButton>
            <AppButton type="submit" variant="primary" leftIcon={<Plus className="w-4 h-4" />}>
              {editingSupplier ? 'حفظ التعديلات' : 'إضافة المورد فوراً'}
            </AppButton>
          </div>
        </form>
      )}
    </AppModal>
  );
};
