import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  DollarSign,
  Building2,
} from 'lucide-react';
import { AppModal } from '../ui/AppModal';
import { AppInput } from '../ui/AppInput';
import { AppSelect } from '../ui/AppSelect';
import { AppButton } from '../ui/AppButton';
import { ERPSupplier, ERPProductType } from '../../types/erpTypes';

export interface BulkPurchaseItem {
  id: string; // Temporary UI id
  productType: ERPProductType;
  title: string;
  category: string;
  barcode: string;
  author: string;
  publisher: string;
  costPrice: number;
  sellingPrice: number;
  quantity: number;
}

interface BulkPurchaseInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  suppliers: ERPSupplier[];
  onCompleteBulkPurchase: (
    items: BulkPurchaseItem[],
    invoiceData: {
      supplierId: string;
      supplierName: string;
      paidAmount: number;
      paymentMethod: 'cash' | 'bank_transfer' | 'card' | 'deferred';
      accountId: string;
      notes: string;
    }
  ) => void;
}

export const BulkPurchaseInvoiceModal: React.FC<BulkPurchaseInvoiceModalProps> = ({
  isOpen,
  onClose,
  suppliers,
  onCompleteBulkPurchase,
}) => {
  const [items, setItems] = useState<BulkPurchaseItem[]>([]);
  const [supplierId, setSupplierId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bank_transfer' | 'card' | 'deferred'>('cash');
  const [accountId, setAccountId] = useState<'cash_vault' | 'bank_account'>('cash_vault');
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [notes, setNotes] = useState('');
  
  const [pasteData, setPasteData] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (suppliers.length > 0 && !supplierId) {
      setSupplierId(suppliers[0].id);
    }
  }, [suppliers, supplierId]);

  const totalCost = items.reduce((sum, item) => sum + (item.costPrice * item.quantity), 0);

  useEffect(() => {
    if (paymentMethod === 'deferred') {
      setPaidAmount(0);
    } else {
      setPaidAmount(totalCost);
    }
  }, [totalCost, paymentMethod]);

  const generateId = () => Math.random().toString(36).substring(2, 9);
  
  const generateBarcode = () => `978${Math.floor(100000000 + Math.random() * 900000000).toString().slice(0, 9)}`;

  const addEmptyRow = () => {
    setItems((prev) => [
      ...prev,
      {
        id: generateId(),
        productType: 'book',
        title: '',
        category: 'عام',
        barcode: generateBarcode(),
        author: '',
        publisher: '',
        costPrice: 0,
        sellingPrice: 0,
        quantity: 1,
      },
    ]);
  };

  const updateItem = (id: string, field: keyof BulkPurchaseItem, value: any) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handlePasteProcess = () => {
    if (!pasteData.trim()) return;
    try {
      const rows = pasteData.split('\n').filter(r => r.trim());
      const newItems: BulkPurchaseItem[] = [];
      
      rows.forEach((row) => {
        const columns = row.split('\t');
        if (columns.length >= 2) { // At least title and something else
          // Assuming format: Title | Author | Publisher | CostPrice | SellingPrice | Qty
          const title = columns[0]?.trim() || '';
          const author = columns[1]?.trim() || '';
          const publisher = columns[2]?.trim() || '';
          const costStr = columns[3]?.replace(/[^0-9.]/g, '') || '0';
          const sellStr = columns[4]?.replace(/[^0-9.]/g, '') || '0';
          const qtyStr = columns[5]?.replace(/[^0-9]/g, '') || '1';

          newItems.push({
            id: generateId(),
            productType: 'book',
            title,
            category: 'عام',
            barcode: generateBarcode(),
            author,
            publisher,
            costPrice: parseFloat(costStr) || 0,
            sellingPrice: parseFloat(sellStr) || 0,
            quantity: parseInt(qtyStr, 10) || 1,
          });
        }
      });
      
      if (newItems.length > 0) {
        setItems(prev => [...prev, ...newItems]);
        setPasteData(''); // Clear after success
      }
    } catch (err) {
      console.error('Parse error:', err);
      setError('حدث خطأ أثناء معالجة البيانات المنسوخة. يرجى التأكد من التنسيق.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (items.length === 0) {
      setError('يرجى إضافة عنصر واحد على الأقل للفاتورة');
      return;
    }
    
    const invalidItems = items.filter(i => !i.title.trim() || i.costPrice <= 0 || i.quantity <= 0);
    if (invalidItems.length > 0) {
      setError('بعض العناصر تفتقر للعنوان أو سعر التكلفة أو الكمية بشكل صحيح.');
      return;
    }

    const supplierName = suppliers.find((s) => s.id === supplierId)?.name || 'مورد غير معروف';

    onCompleteBulkPurchase(items, {
      supplierId,
      supplierName,
      paidAmount,
      paymentMethod,
      accountId,
      notes,
    });
  };

  return (
    <AppModal isOpen={isOpen} onClose={onClose} title="استيراد فاتورة مشتريات متعددة (دفعة واحدة)" size="fullscreen">
      <div className="flex flex-col h-full bg-[var(--paper)]">
        {/* Header - Invoice Info */}
        <div className="p-4 border-b border-[var(--paper-border)] bg-[var(--paper-2)] grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="col-span-1 md:col-span-1">
            <AppSelect
              label="المورد / دار النشر"
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              options={suppliers.map((s) => ({ value: s.id, label: s.name }))}
              leftIcon={<Building2 className="w-4 h-4" />}
            />
          </div>
          <div className="col-span-1 md:col-span-1">
            <AppSelect
              label="طريقة الدفع"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as any)}
              options={[
                { value: 'cash', label: 'كاش / نقدي' },
                { value: 'bank_transfer', label: 'حوالة بنكية' },
                { value: 'card', label: 'بطاقة ائتمان' },
                { value: 'deferred', label: 'آجل / بالدين' },
              ]}
              leftIcon={<DollarSign className="w-4 h-4" />}
            />
          </div>
          <div className="col-span-1 md:col-span-1">
            <AppInput
              type="number"
              label="المبلغ المدفوع فعلياً"
              value={paidAmount}
              onChange={(e) => setPaidAmount(Number(e.target.value))}
              disabled={paymentMethod === 'deferred'}
            />
          </div>
          <div className="col-span-1 md:col-span-1 flex flex-col justify-end">
            <div className="p-3 bg-[var(--olive)]/10 text-[var(--olive-dark)] rounded-xl border border-[var(--olive)]/20">
              <div className="text-[10px] font-bold">إجمالي الفاتورة:</div>
              <div className="text-xl font-black font-mono">{totalCost.toLocaleString('en-US')}</div>
            </div>
          </div>
        </div>

        {/* Paste from Excel Section */}
        <div className="p-4 border-b border-[var(--paper-border)] bg-[var(--paper-card)]">
          <label className="text-xs font-black text-[var(--ink)] flex items-center gap-2 mb-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>لصق البيانات من Excel (أسرع طريقة لـ 600+ كتاب)</span>
          </label>
          <div className="flex gap-2">
            <textarea
              className="flex-1 text-xs border border-[var(--paper-border)] rounded-xl p-2 bg-[var(--paper-2)] focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              rows={2}
              placeholder="انسخ الأعمدة من Excel والصقها هنا. الترتيب المتوقع: العنوان | المؤلف | دار النشر | سعر التكلفة | سعر البيع | الكمية"
              value={pasteData}
              onChange={(e) => setPasteData(e.target.value)}
            />
            <button
              type="button"
              onClick={handlePasteProcess}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-colors shadow-md flex items-center gap-2"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>استخراج ولصق</span>
            </button>
          </div>
        </div>

        {/* Editable Data Grid */}
        <div className="flex-1 overflow-auto bg-[var(--paper-2)] relative">
          <table className="w-full text-right border-collapse min-w-[1000px]">
            <thead className="sticky top-0 bg-[var(--paper-card)] shadow-sm z-10 border-b border-[var(--paper-border)]">
              <tr className="text-[11px] text-[var(--ink-muted)]">
                <th className="p-2 w-12 text-center">#</th>
                <th className="p-2 w-48">عنوان الكتاب / الصنف</th>
                <th className="p-2 w-32">المؤلف</th>
                <th className="p-2 w-32">الناشر</th>
                <th className="p-2 w-28">الباركود</th>
                <th className="p-2 w-24 text-center">سعر التكلفة</th>
                <th className="p-2 w-24 text-center">سعر البيع</th>
                <th className="p-2 w-20 text-center">الكمية</th>
                <th className="p-2 w-24 text-center">الإجمالي</th>
                <th className="p-2 w-12 text-center"></th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {items.map((item, index) => (
                <tr key={item.id} className="border-b border-[var(--paper-border)] hover:bg-[var(--paper-card)] group">
                  <td className="p-1 text-center font-mono text-[var(--ink-muted)]">{index + 1}</td>
                  <td className="p-1">
                    <input
                      type="text"
                      className="w-full bg-transparent border border-transparent hover:border-[var(--paper-border)] focus:border-emerald-500 rounded px-2 py-1 outline-none transition-colors"
                      value={item.title}
                      onChange={(e) => updateItem(item.id, 'title', e.target.value)}
                      placeholder="عنوان الكتاب..."
                    />
                  </td>
                  <td className="p-1">
                    <input
                      type="text"
                      className="w-full bg-transparent border border-transparent hover:border-[var(--paper-border)] focus:border-emerald-500 rounded px-2 py-1 outline-none transition-colors"
                      value={item.author}
                      onChange={(e) => updateItem(item.id, 'author', e.target.value)}
                    />
                  </td>
                  <td className="p-1">
                    <input
                      type="text"
                      className="w-full bg-transparent border border-transparent hover:border-[var(--paper-border)] focus:border-emerald-500 rounded px-2 py-1 outline-none transition-colors"
                      value={item.publisher}
                      onChange={(e) => updateItem(item.id, 'publisher', e.target.value)}
                    />
                  </td>
                  <td className="p-1">
                    <input
                      type="text"
                      className="w-full bg-transparent border border-transparent hover:border-[var(--paper-border)] focus:border-emerald-500 rounded px-2 py-1 outline-none transition-colors font-mono text-left"
                      value={item.barcode}
                      onChange={(e) => updateItem(item.id, 'barcode', e.target.value)}
                    />
                  </td>
                  <td className="p-1">
                    <input
                      type="number"
                      className="w-full bg-transparent border border-transparent hover:border-[var(--paper-border)] focus:border-emerald-500 rounded px-2 py-1 outline-none transition-colors text-center font-mono"
                      value={item.costPrice || ''}
                      onChange={(e) => updateItem(item.id, 'costPrice', Number(e.target.value))}
                    />
                  </td>
                  <td className="p-1">
                    <input
                      type="number"
                      className="w-full bg-transparent border border-transparent hover:border-[var(--paper-border)] focus:border-emerald-500 rounded px-2 py-1 outline-none transition-colors text-center font-mono text-emerald-600 font-bold"
                      value={item.sellingPrice || ''}
                      onChange={(e) => updateItem(item.id, 'sellingPrice', Number(e.target.value))}
                    />
                  </td>
                  <td className="p-1">
                    <input
                      type="number"
                      className="w-full bg-transparent border border-transparent hover:border-[var(--paper-border)] focus:border-emerald-500 rounded px-2 py-1 outline-none transition-colors text-center font-mono font-bold"
                      value={item.quantity || ''}
                      onChange={(e) => updateItem(item.id, 'quantity', Number(e.target.value))}
                    />
                  </td>
                  <td className="p-1 text-center font-mono font-bold text-[var(--ink)]">
                    {((item.costPrice || 0) * (item.quantity || 0)).toLocaleString('en-US')}
                  </td>
                  <td className="p-1 text-center">
                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-1 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-900/30 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {items.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-[var(--ink-muted)]">
              <ShoppingBag className="w-12 h-12 mb-3 opacity-20" />
              <p className="text-sm font-bold">لم تقم بإضافة أي أصناف للفاتورة بعد</p>
              <p className="text-xs mt-1">ابدأ بلصق البيانات من إكسل، أو أضف سطراً يدوياً</p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-[var(--paper-border)] bg-[var(--paper-card)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={addEmptyRow}
              className="px-3 py-1.5 rounded-lg border-2 border-dashed border-[var(--paper-border)] hover:border-emerald-500 text-[var(--ink-muted)] hover:text-emerald-600 transition-colors text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة سطر يدوي</span>
            </button>
            <span className="text-xs font-bold text-[var(--ink-muted)] bg-[var(--paper-2)] px-2 py-1 rounded-lg">
              إجمالي الأصناف: <span className="text-[var(--ink)]">{items.length}</span>
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            {error && (
              <div className="text-xs text-rose-600 font-bold bg-rose-50 dark:bg-rose-900/20 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}
            <AppButton variant="ghost" onClick={onClose}>
              إلغاء
            </AppButton>
            <AppButton variant="primary" onClick={handleSubmit} disabled={items.length === 0} icon={<Save className="w-4 h-4" />}>
              حفظ الفاتورة وترحيل المخزون
            </AppButton>
          </div>
        </div>
      </div>
    </AppModal>
  );
};
