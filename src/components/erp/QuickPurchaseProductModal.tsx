import React, { useState } from 'react';
import {
  ShoppingBag,
  BookOpen,
  Headphones,
  PackagePlus,
  Barcode,
  Building2,
  DollarSign,
  Layers,
  Sparkles,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { AppModal } from '../ui/AppModal';
import { AppButton } from '../ui/AppButton';
import { AppInput } from '../ui/AppInput';
import { AppSelect } from '../ui/AppSelect';
import { ERPProduct, ERPSupplier, ERPProductType } from '../../types/erpTypes';

interface QuickPurchaseProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  suppliers: ERPSupplier[];
  onCompletePurchase: (newProduct: ERPProduct, purchaseData: {
    quantity: number;
    unitCostPrice: number;
    suggestedSellingPrice: number;
    supplierId: string;
    supplierName: string;
    paidAmount: number;
    paymentMethod: 'cash' | 'bank_transfer' | 'card' | 'deferred';
    accountId: string;
    notes?: string;
  }) => void;
}

export const QuickPurchaseProductModal: React.FC<QuickPurchaseProductModalProps> = ({
  isOpen,
  onClose,
  suppliers,
  onCompletePurchase,
}) => {
  const [productType, setProductType] = useState<ERPProductType>('book');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('عام');
  const [customCategory, setCustomCategory] = useState('');
  const [barcode, setBarcode] = useState('');
  const [isbn, setIsbn] = useState('');
  
  // Book specific fields
  const [author, setAuthor] = useState('');
  const [publisher, setPublisher] = useState('');
  const [edition, setEdition] = useState('');

  // Accessory specific fields
  const [brand, setBrand] = useState('');
  const [modelNumber, setModelNumber] = useState('');
  const [warrantyMonths, setWarrantyMonths] = useState<number>(12);
  const [compatibility, setCompatibility] = useState('');

  // Financials & Stock Purchase Data
  const [quantity, setQuantity] = useState<number>(10);
  const [unitCostPrice, setUnitCostPrice] = useState<number>(0);
  const [suggestedSellingPrice, setSuggestedSellingPrice] = useState<number>(0);
  const [minStockAlert, setMinStockAlert] = useState<number>(2);

  // Supplier & Payment
  const [supplierId, setSupplierId] = useState<string>(suppliers[0]?.id || '');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bank_transfer' | 'card' | 'deferred'>('cash');
  const [accountId, setAccountId] = useState<'cash_vault' | 'bank_account'>('cash_vault');
  const [notes, setNotes] = useState('');
  const [coverImage, setCoverImage] = useState('');

  // State errors
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Auto barcode generator
  const generateBarcode = () => {
    const prefix = productType === 'book' ? '978' : '2026';
    const randomDigits = Math.floor(100000000 + Math.random() * 900000000).toString();
    setBarcode(`${prefix}${randomDigits.slice(0, 9)}`);
  };

  const handleProductTypeChange = (type: ERPProductType) => {
    setProductType(type);
    if (type === 'book') {
      setCategory('روايات وأدب');
    } else if (type === 'accessory') {
      setCategory('شواحن وكابلات');
    } else if (type === 'stationery') {
      setCategory('دفاتر وأقلام');
    } else {
      setCategory('عام');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('يرجى كتابة اسم المنتج أو عنوان الكتاب');
      return;
    }
    if (quantity <= 0) {
      setError('الكمية المشتراة يجب أن تكون 1 على الأقل');
      return;
    }
    if (unitCostPrice <= 0) {
      setError('سعر الشراء (التكلفة) يجب أن يكون أكبر من الصفر');
      return;
    }
    if (suggestedSellingPrice <= 0) {
      setError('سعر البيع المقترح يجب أن يكون أكبر من الصفر');
      return;
    }
    if (suggestedSellingPrice < unitCostPrice) {
      setError('تنبيه: سعر البيع أقل من سعر الشراء (تكلفة الخسارة)!');
      return;
    }

    const selectedSupplier = suppliers.find((s) => s.id === supplierId);
    const finalBarcode = barcode.trim() || `SKU-${Date.now().toString().slice(-8)}`;

    const newProduct: ERPProduct = {
      id: `prod_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: title.trim(),
      type: productType,
      category: category === 'أخرى' && customCategory ? customCategory.trim() : category,
      costPrice: Number(unitCostPrice),
      sellingPrice: Number(suggestedSellingPrice),
      stockQuantity: Number(quantity),
      minStockAlert: Number(minStockAlert) || 2,
      barcode: finalBarcode,
      isbn: productType === 'book' ? isbn.trim() : undefined,
      author: productType === 'book' ? author.trim() : undefined,
      publisher: productType === 'book' ? publisher.trim() : undefined,
      edition: productType === 'book' ? edition.trim() : undefined,
      brand: productType === 'accessory' ? brand.trim() : undefined,
      modelNumber: productType === 'accessory' ? modelNumber.trim() : undefined,
      warrantyMonths: productType === 'accessory' ? Number(warrantyMonths) : undefined,
      compatibility: productType === 'accessory' ? compatibility.trim() : undefined,
      supplierId: selectedSupplier?.id,
      supplierName: selectedSupplier?.name || 'مورد عام',
      coverImage: coverImage.trim() || undefined,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const totalCost = Number(quantity) * Number(unitCostPrice);

    onCompletePurchase(newProduct, {
      quantity: Number(quantity),
      unitCostPrice: Number(unitCostPrice),
      suggestedSellingPrice: Number(suggestedSellingPrice),
      supplierId: selectedSupplier?.id || 'general',
      supplierName: selectedSupplier?.name || 'مورد عام',
      paidAmount: paymentMethod === 'deferred' ? 0 : totalCost,
      paymentMethod,
      accountId,
      notes: notes.trim(),
    });

    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
      // Reset form
      setTitle('');
      setBarcode('');
      setIsbn('');
      setAuthor('');
      setBrand('');
      setUnitCostPrice(0);
      setSuggestedSellingPrice(0);
      setQuantity(10);
    }, 800);
  };

  return (
    <AppModal
      isOpen={isOpen}
      onClose={onClose}
      title="شراء وإضافة صنف جديد للمخزون فوراً"
      subtitle="إضافة المنتجات (كتب، إكسسوارات أجهزة، ملحقات) وتوليد فاتورة شراء وتحديث المخزن والخزينة تلقائياً"
      maxWidth="3xl"
      icon={<PackagePlus className="w-5 h-5 text-[var(--olive)]" />}
    >
      {isSuccess ? (
        <div className="p-8 text-center flex flex-col items-center justify-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h4 className="text-lg font-black text-[var(--ink)]">تمت عملية الشراء وإضافة الصنف بنجاح!</h4>
          <p className="text-xs text-[var(--ink-light)]">تم تحديث المخزون، وإنشاء فاتورة المشتريات، وخصم المبلغ من الخزينة.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 text-right">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-800 dark:text-rose-300 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Quick Auto-Fill Sample Data Bar */}
          <div className="flex items-center justify-between p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs">
            <div className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300 font-bold">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>تعبئة سريعة بالبيانات التجريبية (شراء وتوريد فوري):</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setProductType('book');
                  setTitle('سلسلة روايات هاري بوتر (طبعة دار نهضة مصر)');
                  setCategory('روايات وأدب');
                  setAuthor('ج. ك. رولينغ');
                  setPublisher('دار نهضة مصر');
                  setEdition('2025');
                  setIsbn('978-977-14-5501-2');
                  setBarcode('9789771455012');
                  setQuantity(50);
                  setUnitCostPrice(7.0);
                  setSuggestedSellingPrice(14.0);
                  setMinStockAlert(5);
                }}
                className="px-2.5 py-1 rounded-xl bg-amber-500 text-white font-bold hover:bg-amber-600 transition-colors shadow-2xs"
              >
                شراء كتب فورية
              </button>
              <button
                type="button"
                onClick={() => {
                  setProductType('accessory');
                  setTitle('سماعة بلوتوث Baseus Bowie H1 Pro');
                  setCategory('سماعات وصوتيات');
                  setBrand('Baseus');
                  setModelNumber('Bowie H1 Pro');
                  setWarrantyMonths(12);
                  setCompatibility('Bluetooth 5.3 / ANC 48dB');
                  setBarcode('202699318451');
                  setQuantity(20);
                  setUnitCostPrice(18.0);
                  setSuggestedSellingPrice(29.0);
                  setMinStockAlert(3);
                }}
                className="px-2.5 py-1 rounded-xl bg-sky-600 text-white font-bold hover:bg-sky-700 transition-colors shadow-2xs"
              >
                شراء إكسسوارات
              </button>
            </div>
          </div>

          {/* 1. اختيار نوع وفئة المنتج */}
          <div className="p-3.5 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-3">
            <label className="text-xs font-black text-[var(--ink)] block">نوع الصنف المراد شراؤه:</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => handleProductTypeChange('book')}
                className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                  productType === 'book'
                    ? 'bg-[var(--olive)] text-white border-[var(--olive)] shadow-xs'
                    : 'bg-[var(--paper-card)] text-[var(--ink)] border-[var(--paper-border)] hover:bg-[var(--paper-border)]'
                }`}
              >
                <BookOpen className="w-5 h-5" />
                <span>كتاب / مطبوعات</span>
              </button>

              <button
                type="button"
                onClick={() => handleProductTypeChange('accessory')}
                className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                  productType === 'accessory'
                    ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                    : 'bg-[var(--paper-card)] text-[var(--ink)] border-[var(--paper-border)] hover:bg-[var(--paper-border)]'
                }`}
              >
                <Headphones className="w-5 h-5" />
                <span>إكسسوار / أجهزة</span>
              </button>

              <button
                type="button"
                onClick={() => handleProductTypeChange('stationery')}
                className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                  productType === 'stationery'
                    ? 'bg-[var(--copper)] text-white border-[var(--copper)] shadow-xs'
                    : 'bg-[var(--paper-card)] text-[var(--ink)] border-[var(--paper-border)] hover:bg-[var(--paper-border)]'
                }`}
              >
                <Layers className="w-5 h-5" />
                <span>قرطاسية ومستلزمات</span>
              </button>

              <button
                type="button"
                onClick={() => handleProductTypeChange('general')}
                className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                  productType === 'general'
                    ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                    : 'bg-[var(--paper-card)] text-[var(--ink)] border-[var(--paper-border)] hover:bg-[var(--paper-border)]'
                }`}
              >
                <Sparkles className="w-5 h-5" />
                <span>فئة مخصصة أخرى</span>
              </button>
            </div>
          </div>

          {/* 2. تفاصيل الصنف الأساسية */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <AppInput
              label={productType === 'book' ? 'عنوان الكتاب' : 'اسم المنتج / الإكسسوار'}
              placeholder={productType === 'book' ? 'مثال: قواعد العشق الأربعون' : 'مثال: شاحن أنكر 65W GaN'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[var(--ink)]">التصنيف الفرعي:</label>
              {productType === 'book' ? (
                <AppSelect
                  options={[
                    { value: 'روايات وأدب', label: 'روايات وأدب' },
                    { value: 'تطوير ذات وإدارة', label: 'تطوير ذات وإدارة' },
                    { value: 'تاريخ وفلسفة', label: 'تاريخ وفلسفة' },
                    { value: 'علوم وتكنولوجيا', label: 'علوم وتكنولوجيا' },
                    { value: 'أطفال ويافعين', label: 'أطفال ويافعين' },
                    { value: 'دين وشريعة', label: 'دين وشريعة' },
                    { value: 'أخرى', label: 'تصنيف آخر (يدوي)' },
                  ]}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              ) : productType === 'accessory' ? (
                <AppSelect
                  options={[
                    { value: 'شواحن وكابلات', label: 'شواحن وكابلات' },
                    { value: 'سماعات وصوتيات', label: 'سماعات وصوتيات' },
                    { value: 'حوافظ وكفرات أجهزة', label: 'حوافظ وكفرات أجهزة' },
                    { value: 'ستاندات وإضاءات قراءة', label: 'ستاندات وإضاءات قراءة' },
                    { value: 'باور بنك وبطاريات', label: 'باور بنك وبطاريات' },
                    { value: 'محولات ووصلات Hub', label: 'محولات ووصلات Hub' },
                    { value: 'أخرى', label: 'تصنيف آخر (يدوي)' },
                  ]}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              ) : (
                <AppInput
                  placeholder="اكتب التصنيف (مثل: فلاش ميموري، كروت هدايا...)"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              )}
            </div>
          </div>

          {/* 3. الحقول الشرطية (خاص بالكتب أو الإكسسوارات) */}
          {productType === 'book' && (
            <div className="p-3.5 rounded-2xl bg-[var(--paper-2)]/60 border border-[var(--paper-border)] grid grid-cols-1 sm:grid-cols-3 gap-3">
              <AppInput
                label="المؤلف"
                placeholder="اسم الكاتب"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
              />
              <AppInput
                label="دار النشر"
                placeholder="دار النشر"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
              />
              <AppInput
                label="الرقم الدولي ISBN"
                placeholder="978-..."
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
              />
            </div>
          )}

          {productType === 'accessory' && (
            <div className="p-3.5 rounded-2xl bg-sky-500/5 border border-sky-500/20 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <AppInput
                label="العلامة التجارية (Brand)"
                placeholder="مثال: Anker, Apple, Baseus"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              />
              <AppInput
                label="رقم الموديل / الطراز"
                placeholder="مثال: A2663"
                value={modelNumber}
                onChange={(e) => setModelNumber(e.target.value)}
              />
              <AppInput
                label="فترة الضمان (بالأشهر)"
                type="number"
                value={warrantyMonths}
                onChange={(e) => setWarrantyMonths(Number(e.target.value))}
              />
              <div className="sm:col-span-3">
                <AppInput
                  label="التوافقية (Compatibility)"
                  placeholder="مثال: Type-C, iPhone 15/16, متوافق مع كافة الأجهزة"
                  value={compatibility}
                  onChange={(e) => setCompatibility(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* 4. الباركود والتنبيهات */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 flex items-end gap-2">
              <AppInput
                label="الباركود (Barcode / SKU)"
                placeholder="مسح بالماسح الضوئي أو توليد تلقائي"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                containerClassName="flex-1"
                leftIcon={<Barcode className="w-4 h-4 text-[var(--ink-light)]" />}
              />
              <AppButton
                type="button"
                variant="secondary"
                size="md"
                onClick={generateBarcode}
                className="shrink-0 mb-0.5"
              >
                توليد باركود
              </AppButton>
            </div>
            <AppInput
              label="حد تنبيه قرب النفاذ"
              type="number"
              min={1}
              value={minStockAlert}
              onChange={(e) => setMinStockAlert(Number(e.target.value))}
            />
          </div>

          {/* 5. البيانات المالية والشراء (الكمية + سعر الشراء + سعر البيع) */}
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                <DollarSign className="w-4 h-4" />
                <span>البيانات المالية وحساب الأرباح التقديرية</span>
              </span>
              {unitCostPrice > 0 && suggestedSellingPrice > 0 && (
                <span className="text-xs font-black px-2 py-0.5 rounded-lg bg-emerald-600 text-white">
                  هامش الربح للقطعة: {(suggestedSellingPrice - unitCostPrice).toLocaleString()} ل.س (
                  {Math.round(((suggestedSellingPrice - unitCostPrice) / unitCostPrice) * 100)}%)
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <AppInput
                label="الكمية المشتراة للمخزن"
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                required
              />
              <AppInput
                label="سعر الشراء للقطعة (التكلفة)"
                type="number"
                min={1}
                placeholder="0"
                value={unitCostPrice || ''}
                onChange={(e) => setUnitCostPrice(Number(e.target.value))}
                required
              />
              <AppInput
                label="سعر البيع المقترح للجمهور"
                type="number"
                min={1}
                placeholder="0"
                value={suggestedSellingPrice || ''}
                onChange={(e) => setSuggestedSellingPrice(Number(e.target.value))}
                required
              />
            </div>

            <div className="pt-2 flex items-center justify-between text-xs text-[var(--ink)] border-t border-emerald-500/20 font-bold">
              <span>إجمالي فاتورة الشراء:</span>
              <span className="text-sm font-black text-emerald-800 dark:text-emerald-300">
                {(quantity * unitCostPrice).toLocaleString()} ل.س
              </span>
            </div>
          </div>

          {/* 6. المورد وطريقة الدفع */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <AppSelect
              label="المورد / دار النشر / التاجر"
              options={[
                ...suppliers.map((s) => ({ value: s.id, label: s.name })),
                { value: 'new_supplier', label: '+ مورد عام آخر' },
              ]}
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
            />

            <AppSelect
              label="طريقة الدفع للمورد"
              options={[
                { value: 'cash', label: 'نقداً من الصندوق (كاش)' },
                { value: 'bank_transfer', label: 'تحويل بنكي / سيريتل كاش' },
                { value: 'deferred', label: 'آجل (ذمة مالية للمورد)' },
              ]}
              value={paymentMethod}
              onChange={(e: any) => setPaymentMethod(e.target.value)}
            />

            <AppSelect
              label="حساب الخصم المالي"
              options={[
                { value: 'cash_vault', label: 'خزينة الكاشير الرئيسية' },
                { value: 'bank_account', label: 'الحساب البنكي والمحافظ الإلكترونية' },
              ]}
              value={accountId}
              onChange={(e: any) => setAccountId(e.target.value)}
              disabled={paymentMethod === 'deferred'}
            />
          </div>

          {/* أزرار الحفظ والإلغاء */}
          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[var(--paper-border)]">
            <AppButton type="button" variant="secondary" onClick={onClose}>
              إلغاء
            </AppButton>
            <AppButton type="submit" variant="primary" leftIcon={<ShoppingBag className="w-4 h-4" />}>
              إتمام الشراء وإضافة الصنف فوراً
            </AppButton>
          </div>
        </form>
      )}
    </AppModal>
  );
};
