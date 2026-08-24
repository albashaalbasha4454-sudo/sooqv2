import React, { useState } from 'react';
import {
  Trash2,
  RotateCcw,
  AlertTriangle,
  Search,
  Package,
  CheckSquare,
  Users,
  ShoppingBag,
  FileText,
  DollarSign,
  CheckCircle2,
} from 'lucide-react';
import { AppModal } from './AppModal';
import { AppButton } from './AppButton';
import { AppBadge } from './AppBadge';
import { useApp } from '../../context/AppContext';

interface TrashItem {
  id: string;
  type: 'product' | 'task' | 'client' | 'order' | 'expense' | 'casestudy';
  typeLabel: string;
  title: string;
  subtitle?: string;
  deletedAt: string;
  originalItem: any;
}

export const TrashBinModal: React.FC = () => {
  const {
    isTrashModalOpen,
    setIsTrashModalOpen,
    state,
    restoreTrashItem,
    permanentlyDeleteTrashItem,
    emptyTrashBin,
    erpState,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('all');
  const [restoredNotification, setRestoredNotification] = useState<string | null>(null);

  if (!isTrashModalOpen) return null;

  // Gather all deleted items from state & erpState
  const deletedProducts: TrashItem[] = (erpState?.products || [])
    .filter((p) => p.isDeleted)
    .map((p) => ({
      id: p.id,
      type: 'product',
      typeLabel: p.type === 'accessory' ? 'إكسسوار/أجهزة' : 'كتاب/منتج',
      title: p.title,
      subtitle: p.author || p.brand || `باركود: ${p.barcode || '—'}`,
      deletedAt: p.deletedAt || new Date().toISOString(),
      originalItem: p,
    }));

  const deletedTasks: TrashItem[] = (state.tasks || [])
    .filter((t) => (t as any).isDeleted)
    .map((t) => ({
      id: t.id,
      type: 'task',
      typeLabel: 'مهمة يومية',
      title: t.title,
      subtitle: `الأولوية: ${t.priority}`,
      deletedAt: (t as any).deletedAt || new Date().toISOString(),
      originalItem: t,
    }));

  const deletedClients: TrashItem[] = (state.clients || [])
    .filter((c) => (c as any).isDeleted)
    .map((c) => ({
      id: c.id,
      type: 'client',
      typeLabel: 'ملف عميل',
      title: c.name,
      subtitle: c.company || c.phone,
      deletedAt: (c as any).deletedAt || new Date().toISOString(),
      originalItem: c,
    }));

  const deletedOrders: TrashItem[] = (erpState?.orders || [])
    .filter((o) => o.isDeleted)
    .map((o) => ({
      id: o.id,
      type: 'order',
      typeLabel: 'طلب شحن',
      title: `طلب: ${o.orderNumber} (${o.customerName})`,
      subtitle: `${o.city} - الإجمالي: ${o.totalWithShipping?.toLocaleString()} ل.س`,
      deletedAt: o.deletedAt || new Date().toISOString(),
      originalItem: o,
    }));

  const deletedExpenses: TrashItem[] = (erpState?.expenses || [])
    .filter((e) => e.isDeleted)
    .map((e) => ({
      id: e.id,
      type: 'expense',
      typeLabel: 'بند مصروفات',
      title: e.title,
      subtitle: `${e.amount?.toLocaleString()} ل.س (${e.date})`,
      deletedAt: e.deletedAt || new Date().toISOString(),
      originalItem: e,
    }));

  const allDeletedItems: TrashItem[] = [
    ...deletedProducts,
    ...deletedTasks,
    ...deletedClients,
    ...deletedOrders,
    ...deletedExpenses,
  ].sort((a, b) => new Date(b.deletedAt).getTime() - new Date(a.deletedAt).getTime());

  const filteredItems = allDeletedItems.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.subtitle && item.subtitle.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = selectedTypeFilter === 'all' || item.type === selectedTypeFilter;
    return matchesSearch && matchesType;
  });

  const handleRestore = (item: TrashItem) => {
    restoreTrashItem(item.type, item.id);
    setRestoredNotification(`تم استرجاع "${item.title}" بنجاح.`);
    setTimeout(() => setRestoredNotification(null), 3000);
  };

  const handlePermanentDelete = (item: TrashItem) => {
    if (confirm(`هل أنت متأكد من الحذف النهائي لـ "${item.title}"؟ لا يمكن التراجع عن هذا الإجراء.`)) {
      permanentlyDeleteTrashItem(item.type, item.id);
    }
  };

  const handleEmptyTrash = () => {
    if (confirm('هل أنت متأكد من إفراغ سلة المحذوفات بالكامل وحذف كل العناصر نهائياً؟')) {
      emptyTrashBin();
    }
  };

  const getTypeIcon = (type: TrashItem['type']) => {
    switch (type) {
      case 'product':
        return <Package className="w-4 h-4 text-[var(--olive)]" />;
      case 'task':
        return <CheckSquare className="w-4 h-4 text-[var(--copper)]" />;
      case 'client':
        return <Users className="w-4 h-4 text-sky-600" />;
      case 'order':
        return <ShoppingBag className="w-4 h-4 text-amber-600" />;
      case 'expense':
        return <DollarSign className="w-4 h-4 text-rose-600" />;
      default:
        return <FileText className="w-4 h-4 text-[var(--ink-light)]" />;
    }
  };

  return (
    <AppModal
      isOpen={isTrashModalOpen}
      onClose={() => setIsTrashModalOpen(false)}
      title="سلة المحذوفات واسترجاع البيانات (Recycle & Restore)"
      subtitle="استعراض وإرجاع أي صنف، كتاب، إكسسوار، مهمة، عميل أو فاتورة تم حذفها"
      maxWidth="3xl"
      icon={<Trash2 className="w-5 h-5 text-rose-600" />}
      footer={
        <div className="w-full flex items-center justify-between">
          <span className="text-xs text-[var(--ink-light)] font-bold">
            إجمالي المحذوفات: {allDeletedItems.length} عنصر
          </span>
          <div className="flex items-center gap-2">
            {allDeletedItems.length > 0 && (
              <AppButton
                type="button"
                variant="danger"
                size="sm"
                onClick={handleEmptyTrash}
                leftIcon={<AlertTriangle className="w-3.5 h-3.5" />}
              >
                إفراغ السلة نهائياً
              </AppButton>
            )}
            <AppButton
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setIsTrashModalOpen(false)}
            >
              إغلاق
            </AppButton>
          </div>
        </div>
      }
    >
      <div className="space-y-4 text-right">
        {restoredNotification && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{restoredNotification}</span>
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-2.5">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-light)]" />
            <input
              type="text"
              placeholder="ابحث في العناصر المحذوفة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pr-10 pl-4 py-2 bg-[var(--paper-2)] border border-[var(--paper-border)] rounded-xl text-xs text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--olive)]"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {[
              { id: 'all', label: 'الكل' },
              { id: 'product', label: 'المنتجات والكتب' },
              { id: 'task', label: 'المهام' },
              { id: 'client', label: 'العملاء' },
              { id: 'order', label: 'الطلبات' },
              { id: 'expense', label: 'المصروفات' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedTypeFilter(f.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  selectedTypeFilter === f.id
                    ? 'bg-[var(--olive)] text-white shadow-2xs'
                    : 'bg-[var(--paper-2)] text-[var(--ink)] hover:bg-[var(--paper-border)] border border-[var(--paper-border)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Deleted Items List */}
        {filteredItems.length === 0 ? (
          <div className="py-12 text-center flex flex-col items-center justify-center space-y-2 border-2 border-dashed border-[var(--paper-border)] rounded-2xl">
            <Trash2 className="w-10 h-10 text-[var(--ink-light)]/40 mb-1" />
            <h4 className="text-sm font-bold text-[var(--ink)]">سلة المحذوفات فارغة</h4>
            <p className="text-xs text-[var(--ink-light)]">لا توجد أي عناصر محذوفة حالياً مطابقة للبحث.</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
            {filteredItems.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                className="p-3 rounded-xl bg-[var(--paper-card)] border border-[var(--paper-border)] hover:border-[var(--olive)]/30 flex items-center justify-between gap-3 transition-all shadow-2xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-xl bg-[var(--paper-2)] shrink-0">
                    {getTypeIcon(item.type)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-[var(--ink)] truncate">{item.title}</span>
                      <AppBadge size="sm" variant="neutral">
                        {item.typeLabel}
                      </AppBadge>
                    </div>
                    {item.subtitle && (
                      <p className="text-[11px] text-[var(--ink-light)] mt-0.5 truncate">{item.subtitle}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <AppButton
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleRestore(item)}
                    leftIcon={<RotateCcw className="w-3.5 h-3.5 text-emerald-600" />}
                    className="text-xs hover:text-emerald-700"
                  >
                    استرجاع
                  </AppButton>
                  <button
                    type="button"
                    onClick={() => handlePermanentDelete(item)}
                    title="حذف نهائي"
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppModal>
  );
};
