import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Headphones,
  Layers,
  Sparkles,
  Barcode,
  DollarSign,
  Package,
  CheckCircle2,
  AlertCircle,
  Building2,
  Tag,
  Zap,
  Image as ImageIcon,
} from 'lucide-react';
import { AppModal } from '../ui/AppModal';
import { AppButton } from '../ui/AppButton';
import { AppInput } from '../ui/AppInput';
import { AppSelect } from '../ui/AppSelect';
import { ERPProduct, ERPSupplier, ERPProductType } from '../../types/erpTypes';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingProduct: ERPProduct | null;
  suppliers: ERPSupplier[];
  onSaveProduct: (product: ERPProduct) => void;
  isAdmin?: boolean;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  editingProduct,
  suppliers,
  onSaveProduct,
  isAdmin = true,
}) => {
  const [productType, setProductType] = useState<ERPProductType>('book');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('روايات وأدب');
  const [customCategory, setCustomCategory] = useState('');
  const [barcode, setBarcode] = useState('');
  const [isbn, setIsbn] = useState('');

  // Book specific
  const [author, setAuthor] = useState('');
  const [publisher, setPublisher] = useState('');
  const [edition, setEdition] = useState('');

  // Accessory specific
  const [brand, setBrand] = useState('');
  const [modelNumber, setModelNumber] = useState('');
  const [warrantyMonths, setWarrantyMonths] = useState<number>(12);
  const [compatibility, setCompatibility] = useState('');

  // Inventory & Pricing
  const [costPrice, setCostPrice] = useState<number>(0);
  const [sellingPrice, setSellingPrice] = useState<number>(0);
  const [promoPrice, setPromoPrice] = useState<number>(0);
  const [stockQuantity, setStockQuantity] = useState<number>(10);
  const [minStockAlert, setMinStockAlert] = useState<number>(3);
  const [isService, setIsService] = useState(false);

  // Supplier & Metadata
  const [supplierId, setSupplierId] = useState<string>('');
  const [supplierName, setSupplierName] = useState<string>('');
  const [coverImage, setCoverImage] = useState('');
  const [notes, setNotes] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Initialize or reset form when modal opens or editingProduct changes
  useEffect(() => {
    if (editingProduct) {
      setProductType(editingProduct.type || 'book');
      setTitle(editingProduct.title || '');
      setCategory(editingProduct.category || 'عام');
      setCustomCategory('');
      setBarcode(editingProduct.barcode || '');
      setIsbn(editingProduct.isbn || '');
      setAuthor(editingProduct.author || '');
      setPublisher(editingProduct.publisher || '');
      setEdition(editingProduct.edition || '');
      setBrand(editingProduct.brand || '');
      setModelNumber(editingProduct.modelNumber || '');
      setWarrantyMonths(editingProduct.warrantyMonths || 12);
      setCompatibility(editingProduct.compatibility || '');
      setCostPrice(editingProduct.costPrice || 0);
      setSellingPrice(editingProduct.sellingPrice || 0);
      setPromoPrice(editingProduct.promoPrice || 0);
      setStockQuantity(editingProduct.stockQuantity || 0);
      setMinStockAlert(editingProduct.minStockAlert || 3);
      setIsService(!!editingProduct.isService);
      setSupplierId(editingProduct.supplierId || '');
      setSupplierName(editingProduct.supplierName || '');
      setCoverImage(editingProduct.coverImage || '');
      setNotes(editingProduct.notes || '');
    } else {
      setProductType('book');
      setTitle('');
      setCategory('روايات وأدب');
      setCustomCategory('');
      setBarcode('');
      setIsbn('');
      setAuthor('');
      setPublisher('');
      setEdition('');
      setBrand('');
      setModelNumber('');
      setWarrantyMonths(12);
      setCompatibility('');
      setCostPrice(0);
      setSellingPrice(0);
      setPromoPrice(0);
      setStockQuantity(10);
      setMinStockAlert(3);
      setIsService(false);
      setSupplierId(suppliers[0]?.id || '');
      setSupplierName(suppliers[0]?.name || 'مورد عام');
      setCoverImage('');
      setNotes('');
    }
    setError(null);
    setIsSuccess(false);
  }, [editingProduct, isOpen, suppliers]);

  const handleProductTypeChange = (type: ERPProductType) => {
    setProductType(type);
    if (type === 'book') {
      setCategory('روايات وأدب');
      setIsService(false);
    } else if (type === 'accessory') {
      setCategory('شواحن وكابلات');
      setIsService(false);
    } else if (type === 'stationery') {
      setCategory('دفاتر وأقلام');
      setIsService(false);
    } else if (type === 'service') {
      setCategory('خدمات وشحن');
      setIsService(true);
    } else {
      setCategory('عام');
      setIsService(false);
    }
  };

  const generateBarcode = () => {
    const prefix = productType === 'book' ? '978' : productType === 'accessory' ? '2026' : '100';
    const randomDigits = Math.floor(100000000 + Math.random() * 900000000).toString();
    setBarcode(`${prefix}${randomDigits.slice(0, 9)}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('يرجى إدخال عنوان الكتاب أو اسم المنتج بدقة');
      return;
    }

    if (sellingPrice <= 0) {
      setError('سعر البيع يجب أن يكون أكبر من الصفر');
      return;
    }

    if (isAdmin && costPrice > 0 && sellingPrice < costPrice) {
      setError('تحذير: سعر البيع أقل من سعر التكلفة (سعر الخسارة)!');
      return;
    }

    if (!isService && stockQuantity < 0) {
      setError('كمية المخزون لا يمكن أن تكون سالبة');
      return;
    }

    const selectedSupplier = suppliers.find((s) => s.id === supplierId);
    const finalBarcode = barcode.trim() || (editingProduct?.barcode || `SKU-${Date.now().toString().slice(-8)}`);
    const finalCategory = category === 'أخرى' && customCategory.trim() ? customCategory.trim() : category;

    const productData: ERPProduct = {
      id: editingProduct ? editingProduct.id : `prod_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      title: title.trim(),
      type: productType,
      category: finalCategory,
      costPrice: Number(costPrice) || 0,
      sellingPrice: Number(sellingPrice),
      promoPrice: promoPrice > 0 ? Number(promoPrice) : undefined,
      stockQuantity: isService ? 999999 : Number(stockQuantity),
      minStockAlert: Number(minStockAlert) || 2,
      isService,
      barcode: finalBarcode,
      isbn: productType === 'book' && isbn.trim() ? isbn.trim() : undefined,
      author: productType === 'book' ? author.trim() : undefined,
      publisher: productType === 'book' ? publisher.trim() : undefined,
      edition: productType === 'book' ? edition.trim() : undefined,
      brand: productType === 'accessory' ? brand.trim() : undefined,
      modelNumber: productType === 'accessory' ? modelNumber.trim() : undefined,
      warrantyMonths: productType === 'accessory' ? Number(warrantyMonths) : undefined,
      compatibility: productType === 'accessory' ? compatibility.trim() : undefined,
      supplierId: selectedSupplier?.id || supplierId || undefined,
      supplierName: selectedSupplier?.name || supplierName || 'مورد عام',
      coverImage: coverImage.trim() || undefined,
      notes: notes.trim() || undefined,
      isDeleted: editingProduct ? editingProduct.isDeleted : false,
      createdAt: editingProduct ? editingProduct.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSaveProduct(productData);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 600);
  };

  const profitPerUnit = sellingPrice - costPrice;
  const profitMarginPercent = costPrice > 0 ? Math.round((profitPerUnit / costPrice) * 100) : 0;

  return (
    <AppModal
      isOpen={isOpen}
      onClose={onClose}
      title={editingProduct ? 'تعديل بيانات الكتاب / الصنف' : 'إضافة كتاب أو صنف جديد للمخزون'}
      subtitle={
        editingProduct
          ? `تعديل السجل: ${editingProduct.title}`
          : 'سجل كتاباً أو إكسسواراً جديداً مع تحديد تفاصيل النشر، الأسعار، والكميات المتوفرة'
      }
      maxWidth="3xl"
      icon={editingProduct ? <Tag className="w-5 h-5 text-[var(--copper)]" /> : <BookOpen className="w-5 h-5 text-[var(--olive)]" />}
    >
      {isSuccess ? (
        <div className="p-8 text-center flex flex-col items-center justify-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h4 className="text-lg font-black text-[var(--ink)]">
            {editingProduct ? 'تم تحديث بيانات الصنف بنجاح!' : 'تمت إضافة الكتاب / الصنف إلى المخزون بنجاح!'}
          </h4>
          <p className="text-xs text-[var(--ink-light)]">تم حفظ البيانات وتحديث قائمة الأصناف والبحث التلقائي.</p>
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
          {!editingProduct && (
            <div className="flex items-center justify-between p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs">
              <div className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300 font-bold">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>تعبئة سريعة بالبيانات النموذجية التجريبية (للاختبار الفوري):</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setProductType('book');
                    setTitle('مقدمة ابن خلدون (طبعة محققة)');
                    setCategory('تاريخ وفلسفة');
                    setAuthor('عبد الرحمن بن خلدون');
                    setPublisher('دار الفكر المعاصر');
                    setEdition('الطبعة الرابعة 2024');
                    setIsbn('978-9953-25-102-4');
                    setBarcode('9789953251024');
                    setCostPrice(8.5);
                    setSellingPrice(15.0);
                    setStockQuantity(25);
                    setMinStockAlert(4);
                  }}
                  className="px-2.5 py-1 rounded-xl bg-amber-500 text-white font-bold hover:bg-amber-600 transition-colors shadow-2xs"
                >
                  كتاب تجريبي
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProductType('accessory');
                    setTitle('شاحن سريع Anker 65W GaN');
                    setCategory('شواحن وكابلات');
                    setBrand('Anker');
                    setModelNumber('A2663');
                    setWarrantyMonths(18);
                    setCompatibility('Type-C PD / laptops & phones');
                    setBarcode('202688471902');
                    setCostPrice(22.0);
                    setSellingPrice(34.0);
                    setStockQuantity(15);
                    setMinStockAlert(3);
                  }}
                  className="px-2.5 py-1 rounded-xl bg-sky-600 text-white font-bold hover:bg-sky-700 transition-colors shadow-2xs"
                >
                  إكسسوار تجريبي
                </button>
              </div>
            </div>
          )}

          {/* 1. نوع الصنف */}
          <div className="p-3 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-2.5">
            <label className="text-xs font-black text-[var(--ink)] block">نوع الصنف (Category Archetype):</label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <button
                type="button"
                onClick={() => handleProductTypeChange('book')}
                className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition-all text-xs font-bold ${
                  productType === 'book'
                    ? 'bg-[var(--olive)] text-white border-[var(--olive)] shadow-xs'
                    : 'bg-[var(--paper-card)] text-[var(--ink)] border-[var(--paper-border)] hover:bg-[var(--paper-border)]'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>كتاب ومطبوعات</span>
              </button>

              <button
                type="button"
                onClick={() => handleProductTypeChange('accessory')}
                className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition-all text-xs font-bold ${
                  productType === 'accessory'
                    ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                    : 'bg-[var(--paper-card)] text-[var(--ink)] border-[var(--paper-border)] hover:bg-[var(--paper-border)]'
                }`}
              >
                <Headphones className="w-4 h-4" />
                <span>إكسسوار أجهزة</span>
              </button>

              <button
                type="button"
                onClick={() => handleProductTypeChange('stationery')}
                className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition-all text-xs font-bold ${
                  productType === 'stationery'
                    ? 'bg-[var(--copper)] text-white border-[var(--copper)] shadow-xs'
                    : 'bg-[var(--paper-card)] text-[var(--ink)] border-[var(--paper-border)] hover:bg-[var(--paper-border)]'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>قرطاسية ومستلزمات</span>
              </button>

              <button
                type="button"
                onClick={() => handleProductTypeChange('service')}
                className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition-all text-xs font-bold ${
                  productType === 'service'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-[var(--paper-card)] text-[var(--ink)] border-[var(--paper-border)] hover:bg-[var(--paper-border)]'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>خدمات وشحن</span>
              </button>

              <button
                type="button"
                onClick={() => handleProductTypeChange('general')}
                className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition-all text-xs font-bold ${
                  productType === 'general'
                    ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                    : 'bg-[var(--paper-card)] text-[var(--ink)] border-[var(--paper-border)] hover:bg-[var(--paper-border)]'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>صنف مخصص</span>
              </button>
            </div>
          </div>

          {/* 2. تفاصيل الصنف الأساسية */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AppInput
              label={productType === 'book' ? 'عنوان الكتاب' : 'اسم المنتج / الصنف'}
              placeholder={productType === 'book' ? 'مثال: قواعد العشق الأربعون' : 'مثال: شاحن سريع 65W GaN'}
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
                    { value: 'شعر ولغة', label: 'شعر ولغة' },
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
                  placeholder="اكتب اسم التصنيف (مثل: هدايا، أدوات رسم...)"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              )}
            </div>

            {category === 'أخرى' && (
              <div className="sm:col-span-2">
                <AppInput
                  label="اسم التصنيف المخصص:"
                  placeholder="اكتب اسم التصنيف الجديد هنا"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  required
                />
              </div>
            )}
          </div>

          {/* 3. حقول مخصصة للكتب أو الإكسسوارات */}
          {productType === 'book' && (
            <div className="p-3.5 rounded-2xl bg-[var(--paper-2)]/60 border border-[var(--paper-border)] grid grid-cols-1 sm:grid-cols-3 gap-3">
              <AppInput
                label="المؤلف"
                placeholder="اسم الكاتب / المؤلف"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
              />
              <AppInput
                label="دار النشر"
                placeholder="اسم دار النشر"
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
                label="مدة الضمان (بالأشهر)"
                type="number"
                value={warrantyMonths}
                onChange={(e) => setWarrantyMonths(Number(e.target.value))}
              />
              <div className="sm:col-span-3">
                <AppInput
                  label="التوافقية (Compatibility)"
                  placeholder="مثال: Type-C, iPhone 15/16, Universal"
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

          {/* 5. البيانات المالية والمخزون */}
          <div className="p-4 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-[var(--ink)] flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-[var(--olive)]" />
                <span>الأسعار والتسعير والكميات</span>
              </span>
              {isAdmin && costPrice > 0 && sellingPrice > 0 && (
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-lg ${
                    profitPerUnit >= 0
                      ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                      : 'bg-rose-500/15 text-rose-800 dark:text-rose-300'
                  }`}
                >
                  الربح التقديري: {profitPerUnit.toLocaleString()} ل.س ({profitMarginPercent}%)
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {isAdmin && (
                <AppInput
                  label="سعر التكلفة / الشراء"
                  type="number"
                  min={0}
                  placeholder="0"
                  value={costPrice || ''}
                  onChange={(e) => setCostPrice(Number(e.target.value))}
                  helperText="خاص بالإدارة فقط ومحجوب عن الكاشير"
                />
              )}

              <AppInput
                label="سعر البيع المعتمد للجمهور"
                type="number"
                min={1}
                placeholder="0"
                value={sellingPrice || ''}
                onChange={(e) => setSellingPrice(Number(e.target.value))}
                required
              />

              <AppInput
                label="سعر العرض الترويجي (اختياري)"
                type="number"
                min={0}
                placeholder="0"
                value={promoPrice || ''}
                onChange={(e) => setPromoPrice(Number(e.target.value))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--paper-border)]">
              <AppInput
                label="الكمية المتوفرة في المخزن"
                type="number"
                min={0}
                value={isService ? 999 : stockQuantity}
                onChange={(e) => setStockQuantity(Number(e.target.value))}
                disabled={isService}
                helperText={isService ? 'الخدمات تحتوي على رصيد غير محدود' : 'الرصيد الفعلي في رفوف المستودع'}
              />

              <AppSelect
                label="المورد أو دار النشر المعتمدة"
                options={[
                  ...suppliers.map((s) => ({ value: s.id, label: s.name })),
                  { value: 'general', label: 'مورد عام / شراء مباشر' },
                ]}
                value={supplierId}
                onChange={(e) => {
                  setSupplierId(e.target.value);
                  const found = suppliers.find((s) => s.id === e.target.value);
                  if (found) setSupplierName(found.name);
                }}
              />
            </div>
          </div>

          {/* 6. صورة المنتج وتوليد الصور بالذكاء الاصطناعي */}
          <div className="p-4 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-3">
            <label className="text-xs font-black text-[var(--ink)] flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-sky-600" />
              <span>صورة المنتج أو غلاف الكتاب (AI)</span>
            </label>
            
            <div className="flex flex-col sm:flex-row gap-3 items-start">
              <div className="flex-1 w-full space-y-2">
                <AppInput
                  placeholder="رابط الصورة (URL) أو توليد عبر الذكاء الاصطناعي"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  leftIcon={<ImageIcon className="w-4 h-4 text-[var(--ink-light)]" />}
                />
                
                <button
                  type="button"
                  onClick={async () => {
                    if (!title.trim()) {
                      alert('الرجاء إدخال عنوان الكتاب أو اسم المنتج أولاً لتوليد الصورة.');
                      return;
                    }
                    const btn = document.getElementById('ai-gen-btn');
                    if (btn) btn.innerHTML = '<span class="animate-pulse">جارِ التوليد...</span>';
                    try {
                      const promptText = productType === 'book' 
                        ? `غلاف كتاب احترافي بعنوان "${title}"${author ? ` للمؤلف ${author}` : ''}، تصميم أنيق وعصري عالي الجودة` 
                        : `صورة منتج احترافية لـ "${title}"، إضاءة استوديو، خلفية بيضاء نقية`;
                      
                      const res = await fetch('/api/gemini/generate-image', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ prompt: promptText, aspectRatio: productType === 'book' ? '3:4' : '1:1', imageSize: '1K' })
                      });
                      const data = await res.json();
                      if (data.success && data.imageUrl) {
                        setCoverImage(data.imageUrl);
                      }
                    } catch (e) {
                      console.error(e);
                    } finally {
                      if (btn) btn.innerHTML = '✨ توليد الغلاف بالذكاء الاصطناعي';
                    }
                  }}
                  id="ai-gen-btn"
                  className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>توليد الغلاف بالذكاء الاصطناعي</span>
                </button>
              </div>
              
              {coverImage && (
                <div className="shrink-0 w-24 h-24 sm:w-32 sm:h-32 rounded-xl border border-[var(--paper-border)] overflow-hidden bg-[var(--paper-card)] flex items-center justify-center">
                  <img src={coverImage} alt="Cover Preview" className="max-w-full max-h-full object-cover" />
                </div>
              )}
            </div>
          </div>

          {/* 7. الملاحظات */}
          <AppInput
            label="ملاحظات إضافية أو مواصفات خاصة"
            placeholder="مثال: طبعة ورقية شمواه، تغليف سلوفان، ملحقات خاصة..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          {/* أزرار الحفظ والإلغاء */}
          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[var(--paper-border)]">
            <AppButton type="button" variant="secondary" onClick={onClose}>
              إلغاء
            </AppButton>
            <AppButton type="submit" variant="primary" leftIcon={<Package className="w-4 h-4" />}>
              {editingProduct ? 'حفظ التعديلات' : 'إضافة الكتاب / الصنف للمخزن'}
            </AppButton>
          </div>
        </form>
      )}
    </AppModal>
  );
};
