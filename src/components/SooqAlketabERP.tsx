/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Sooq Alketab ERP 2026 Master Operating System & POS
 * Multi-role: Admin (full financials) & Cashier (restricted view)
 */

import React, { useState, useMemo } from 'react';
import {
  ShoppingBag,
  Package,
  TrendingUp,
  Truck,
  BookmarkCheck,
  FileQuestion,
  FileSpreadsheet,
  Users,
  Settings,
  Shield,
  Search,
  Plus,
  Trash2,
  Edit2,
  DollarSign,
  Printer,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Filter,
  Eye,
  EyeOff,
  Building,
  CreditCard,
  Layers,
  Sparkles,
  Lock,
  LogOut,
  Sliders,
  ChevronDown,
} from 'lucide-react';
import {
  ERPProduct,
  CartItem,
  ERPSaleTransaction,
  ERPShippingOrder,
  ERPReservation,
  ERPRequestedBook,
  ERPPurchaseInvoice,
  ERPSupplier,
  ERPExpense,
  ERPAccount,
  ERPReturnRequest,
  ERPUser,
  UserRole,
  BookCategory,
  OrderStatus,
  OrderSource,
} from '../types/erpTypes';
import { loadERPState, saveERPState, initialERPState } from '../utils/erpStorage';
import { ERPInvoice } from './ERPInvoice';
import { sound } from '../utils/sound';
import { useApp } from '../context/AppContext';
import { getTodayString } from '../utils/dateUtils';
import { HelpGuideBanner } from './ui/HelpGuideBanner';
import { Tooltip } from './ui/Tooltip';

export const SooqAlketabERP: React.FC = () => {
  const { state: appState, triggerConfetti } = useApp();
  const [erpState, setErpState] = useState(loadERPState);

  // Authentication & Session
  const [currentUser, setCurrentUser] = useState<ERPUser>(erpState.currentUser || initialERPState.currentUser);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Navigation Sub-tab
  const [activeModule, setActiveModule] = useState<
    'pos' | 'orders' | 'reservations' | 'requested' | 'inventory' | 'purchases' | 'expenses' | 'analytics' | 'returns'
  >('pos');

  // POS State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [posSearch, setPosSearch] = useState('');
  const [posCategoryFilter, setPosCategoryFilter] = useState<string>('all');
  const [posCustomerName, setPosCustomerName] = useState('');
  const [posCustomerPhone, setPosCustomerPhone] = useState('');
  const [posPaymentMethod, setPosPaymentMethod] = useState<'cash' | 'bank_transfer'>('cash');
  const [posAccountId, setPosAccountId] = useState('cash_vault');
  const [activeInvoice, setActiveInvoice] = useState<ERPSaleTransaction | null>(null);

  // Shipping Order Modal & Form
  const [isShippingModalOpen, setIsShippingModalOpen] = useState(false);
  const [shipAddress, setShipAddress] = useState('');
  const [shipCity, setShipCity] = useState('دمشق');
  const [shipCompany, setShipCompany] = useState('القدموس للشحن');
  const [shipFee, setShipFee] = useState<number>(3.5);
  const [shipSource, setShipSource] = useState<OrderSource>('whatsapp');

  // Reservation Modal & Form
  const [isReservationModalOpen, setIsReservationModalOpen] = useState(false);
  const [resDeposit, setResDeposit] = useState<number>(0);
  const [resExpiryDate, setResExpiryDate] = useState<string>(getTodayString());
  const [resNotes, setResNotes] = useState('');

  // Requested Book Form
  const [isRequestBookModalOpen, setIsRequestBookModalOpen] = useState(false);
  const [reqBookTitle, setReqBookTitle] = useState('');
  const [reqAuthor, setReqAuthor] = useState('');
  const [reqCustomerName, setReqCustomerName] = useState('');
  const [reqCustomerPhone, setReqCustomerPhone] = useState('');
  const [reqUrgency, setReqUrgency] = useState<'normal' | 'urgent'>('normal');

  // Inventory & Batch Price Modal
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ERPProduct | null>(null);
  const [isBatchPriceModalOpen, setIsBatchPriceModalOpen] = useState(false);
  const [batchPercent, setBatchPercent] = useState<number>(10);
  const [batchCategory, setBatchCategory] = useState<string>('all');
  const [batchAction, setBatchAction] = useState<'increase' | 'decrease'>('increase');

  // Purchases & Supplier Modal
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);

  // Expense Modal
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseCategory, setExpenseCategory] = useState<any>('rent');
  const [expenseAmount, setExpenseAmount] = useState<number>(0);
  const [expenseAccountId, setExpenseAccountId] = useState('cash_vault');
  const [expenseNotes, setExpenseNotes] = useState('');

  // Save changes to persistent storage
  const updateErpState = (updater: (prev: typeof erpState) => typeof erpState) => {
    setErpState((prev) => {
      const next = updater(prev);
      saveERPState(next);
      return next;
    });
  };

  // Switch User / Auth Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (loginUsername === 'admin' && loginPassword === 'albasha.123') {
      const user: ERPUser = {
        username: 'admin',
        role: 'admin',
        displayName: 'المدير العام (Admin)',
        lastLogin: new Date().toISOString(),
      };
      setCurrentUser(user);
      updateErpState((prev) => ({ ...prev, currentUser: user }));
      setIsLoginModalOpen(false);
      sound.playCompleteChord(appState.settings.enableSounds);
      triggerConfetti();
    } else if (loginUsername === 'cashier' && loginPassword === '123') {
      const user: ERPUser = {
        username: 'cashier',
        role: 'cashier',
        displayName: 'الكاشير (Cashier)',
        lastLogin: new Date().toISOString(),
      };
      setCurrentUser(user);
      updateErpState((prev) => ({ ...prev, currentUser: user }));
      setIsLoginModalOpen(false);
      sound.playCheck(appState.settings.enableSounds);
    } else {
      setLoginError('بيانات الدخول غير صحيحة! تأكد من اسم المستخدم وكلمة المرور');
      sound.playClick(appState.settings.enableSounds);
    }
  };

  const isAdmin = currentUser.role === 'admin';

  // Category Translation Helper
  const getCategoryLabel = (cat: BookCategory) => {
    const map: Record<BookCategory, string> = {
      novels: 'روايات وأدب عالمي',
      self_development: 'تطوير الذات والإنتاجية',
      literature: 'أدب ولغة عربية',
      history: 'تاريخ وحضارات',
      philosophy: 'فلسفة وفكر',
      religion: 'علوم دينية ودراسات',
      business: 'إدارة وأعمال ومالية',
      stationery: 'قرطاسية ودفاتر فاخرة',
      services: 'خدمات إضافية وشحن',
      general: 'عام ومتنوع',
    };
    return map[cat] || cat;
  };

  // Filtered Products for POS
  const filteredPOSProducts = useMemo(() => {
    return erpState.products.filter((p) => {
      const matchesSearch =
        p.title.toLowerCase().includes(posSearch.toLowerCase()) ||
        p.author.toLowerCase().includes(posSearch.toLowerCase()) ||
        (p.isbn && p.isbn.includes(posSearch));
      const matchesCategory = posCategoryFilter === 'all' || p.category === posCategoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [erpState.products, posSearch, posCategoryFilter]);

  // Cart Calculations
  const cartSubtotal = cart.reduce((sum, item) => sum + (item.customPrice ?? item.product.sellingPrice) * item.quantity, 0);
  const cartDiscounts = cart.reduce((sum, item) => sum + item.customDiscount * item.quantity, 0);
  const cartTotal = Math.max(0, cartSubtotal - cartDiscounts);
  const cartCostTotal = cart.reduce((sum, item) => sum + item.product.costPrice * item.quantity, 0);
  const cartNetProfit = cartTotal - cartCostTotal;

  // Add Product to Cart
  const handleAddToCart = (product: ERPProduct) => {
    if (!product.isService && product.stockQuantity <= 0) {
      // Prompt request book
      setReqBookTitle(product.title);
      setReqAuthor(product.author);
      setIsRequestBookModalOpen(true);
      return;
    }

    const existingIndex = cart.findIndex((i) => i.product.id === product.id);
    if (existingIndex > -1) {
      const currentQty = cart[existingIndex].quantity;
      if (!product.isService && currentQty + 1 > product.stockQuantity) {
        alert(`عذراً، الكمية المتوفرة في المخزن هي ${product.stockQuantity} فقط`);
        return;
      }
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      setCart(updated);
    } else {
      setCart([...cart, { product, quantity: 1, customDiscount: 0 }]);
    }
    sound.playClick(appState.settings.enableSounds);
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const nextQty = item.quantity + delta;
            if (!item.product.isService && nextQty > item.product.stockQuantity) {
              alert(`الكمية القصوى المتوفرة في المخزن هي ${item.product.stockQuantity}`);
              return item;
            }
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleUpdateCartDiscount = (productId: string, discount: number) => {
    setCart((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, customDiscount: Math.max(0, discount) } : item))
    );
  };

  const handleClearCart = () => {
    if (cart.length === 0) return;
    if (confirm('هل أنت متأكد من إفراغ السلة بالكامل؟')) {
      setCart([]);
      sound.playClick(appState.settings.enableSounds);
    }
  };

  // Complete POS Sale
  const handleCompleteSale = () => {
    if (cart.length === 0) return;

    const invoiceNumber = `INV-2026-${String(erpState.sales.length + 1).padStart(3, '0')}`;
    const newSale: ERPSaleTransaction = {
      id: 'sale_' + Date.now(),
      invoiceNumber,
      customerName: posCustomerName.trim() || undefined,
      customerPhone: posCustomerPhone.trim() || undefined,
      items: cart.map((i) => ({
        productId: i.product.id,
        productTitle: i.product.title,
        author: i.product.author,
        quantity: i.quantity,
        unitPrice: i.customPrice ?? i.product.sellingPrice,
        costPrice: i.product.costPrice,
        discount: i.customDiscount,
        total: ((i.customPrice ?? i.product.sellingPrice) - i.customDiscount) * i.quantity,
      })),
      subtotal: cartSubtotal,
      totalDiscount: cartDiscounts,
      finalTotal: cartTotal,
      totalCost: cartCostTotal,
      netProfit: cartNetProfit,
      paymentMethod: posPaymentMethod,
      accountId: posAccountId,
      cashierName: currentUser.username,
      createdAt: new Date().toISOString(),
    };

    // Update state: Add sale, deduct stock, credit account balance
    updateErpState((prev) => {
      const updatedProducts = prev.products.map((p) => {
        const itemInCart = cart.find((i) => i.product.id === p.id);
        if (itemInCart && !p.isService) {
          return { ...p, stockQuantity: Math.max(0, p.stockQuantity - itemInCart.quantity) };
        }
        return p;
      });

      const updatedAccounts = prev.accounts.map((acc) => {
        if (acc.id === posAccountId) {
          return { ...acc, balance: acc.balance + cartTotal };
        }
        return acc;
      });

      return {
        ...prev,
        sales: [newSale, ...prev.sales],
        products: updatedProducts,
        accounts: updatedAccounts,
      };
    });

    sound.playCompleteChord(appState.settings.enableSounds);
    triggerConfetti();
    setActiveInvoice(newSale);

    // Reset POS form
    setCart([]);
    setPosCustomerName('');
    setPosCustomerPhone('');
  };

  // Convert Cart to Shipping Order
  const handleCreateShippingOrder = () => {
    if (cart.length === 0) return;
    if (!posCustomerName.trim() || !posCustomerPhone.trim() || !shipAddress.trim()) {
      alert('يرجى كتابة اسم العميل ورقم هاتفه وعنوان التوصيل بدقة');
      return;
    }

    const orderNumber = `ORD-2026-${String(erpState.orders.length + 1).padStart(3, '0')}`;
    const newOrder: ERPShippingOrder = {
      id: 'ord_' + Date.now(),
      orderNumber,
      customerName: posCustomerName.trim(),
      customerPhone: posCustomerPhone.trim(),
      customerAddress: shipAddress.trim(),
      city: shipCity,
      source: shipSource,
      shippingCompany: shipCompany,
      shippingFee: shipFee,
      items: cart.map((i) => ({
        productId: i.product.id,
        productTitle: i.product.title,
        author: i.product.author,
        quantity: i.quantity,
        unitPrice: i.product.sellingPrice,
        discount: i.customDiscount,
        total: (i.product.sellingPrice - i.customDiscount) * i.quantity,
        costPrice: i.product.costPrice,
      })),
      booksTotal: cartTotal,
      totalWithShipping: cartTotal + shipFee,
      status: 'processing',
      notes: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      cashierName: currentUser.username,
    };

    // Deduct stock for order
    updateErpState((prev) => {
      const updatedProducts = prev.products.map((p) => {
        const itemInCart = cart.find((i) => i.product.id === p.id);
        if (itemInCart && !p.isService) {
          return { ...p, stockQuantity: Math.max(0, p.stockQuantity - itemInCart.quantity) };
        }
        return p;
      });

      return {
        ...prev,
        orders: [newOrder, ...prev.orders],
        products: updatedProducts,
      };
    });

    sound.playCompleteChord(appState.settings.enableSounds);
    triggerConfetti();
    setIsShippingModalOpen(false);
    setCart([]);
    setPosCustomerName('');
    setPosCustomerPhone('');
    setShipAddress('');
    alert(`تم تسجيل طلب الشحن بنجاح برقم: ${orderNumber}`);
  };

  // Convert Cart to Reservation
  const handleCreateReservation = () => {
    if (cart.length === 0) return;
    if (!posCustomerName.trim() || !posCustomerPhone.trim()) {
      alert('يرجى كتابة اسم العميل ورقم هاتفه لإتمام الحجز');
      return;
    }

    const reservationNumber = `RES-2026-${String(erpState.reservations.length + 1).padStart(3, '0')}`;
    const newReservation: ERPReservation = {
      id: 'res_' + Date.now(),
      reservationNumber,
      customerName: posCustomerName.trim(),
      customerPhone: posCustomerPhone.trim(),
      items: cart.map((i) => ({
        productId: i.product.id,
        productTitle: i.product.title,
        quantity: i.quantity,
        unitPrice: i.product.sellingPrice,
      })),
      totalAmount: cartTotal,
      depositAmount: resDeposit,
      status: 'active',
      expiryDate: resExpiryDate,
      notes: resNotes,
      createdAt: new Date().toISOString(),
      cashierName: currentUser.username,
    };

    // Deduct stock for reserved books
    updateErpState((prev) => {
      const updatedProducts = prev.products.map((p) => {
        const itemInCart = cart.find((i) => i.product.id === p.id);
        if (itemInCart && !p.isService) {
          return { ...p, stockQuantity: Math.max(0, p.stockQuantity - itemInCart.quantity) };
        }
        return p;
      });

      // If deposit paid, credit to cash vault
      const updatedAccounts = prev.accounts.map((acc) => {
        if (acc.id === 'cash_vault' && resDeposit > 0) {
          return { ...acc, balance: acc.balance + resDeposit };
        }
        return acc;
      });

      return {
        ...prev,
        reservations: [newReservation, ...prev.reservations],
        products: updatedProducts,
        accounts: updatedAccounts,
      };
    });

    sound.playCheck(appState.settings.enableSounds);
    setIsReservationModalOpen(false);
    setCart([]);
    setPosCustomerName('');
    setPosCustomerPhone('');
    alert(`تم تسجيل الحجز بنجاح برقم: ${reservationNumber}`);
  };

  // Convert Reservation to Instant POS Sale
  const handleConvertReservationToSale = (res: ERPReservation) => {
    if (confirm(`هل تريد تحويل حجز العميل «${res.customerName}» إلى فاتورة بيع نهائية وتحصيل المبلغ المتبقي ($${(res.totalAmount - res.depositAmount).toFixed(2)})؟`)) {
      const invoiceNumber = `INV-2026-${String(erpState.sales.length + 1).padStart(3, '0')}`;
      const remainingToCollect = Math.max(0, res.totalAmount - res.depositAmount);

      const newSale: ERPSaleTransaction = {
        id: 'sale_' + Date.now(),
        invoiceNumber,
        customerName: res.customerName,
        customerPhone: res.customerPhone,
        items: res.items.map((i) => ({
          productId: i.productId,
          productTitle: i.productTitle,
          author: '',
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          costPrice: 0,
          discount: 0,
          total: i.unitPrice * i.quantity,
        })),
        subtotal: res.totalAmount,
        totalDiscount: 0,
        finalTotal: res.totalAmount,
        totalCost: 0,
        netProfit: res.totalAmount,
        paymentMethod: 'cash',
        accountId: 'cash_vault',
        cashierName: currentUser.username,
        createdAt: new Date().toISOString(),
      };

      updateErpState((prev) => {
        const updatedReservations = prev.reservations.map((r) =>
          r.id === res.id ? { ...r, status: 'completed' as const } : r
        );
        const updatedAccounts = prev.accounts.map((acc) =>
          acc.id === 'cash_vault' ? { ...acc, balance: acc.balance + remainingToCollect } : acc
        );
        return {
          ...prev,
          reservations: updatedReservations,
          sales: [newSale, ...prev.sales],
          accounts: updatedAccounts,
        };
      });

      sound.playCompleteChord(appState.settings.enableSounds);
      triggerConfetti();
      setActiveInvoice(newSale);
    }
  };

  // Batch Price Update (Admin Only)
  const handleApplyBatchPriceUpdate = () => {
    if (!isAdmin) return;
    if (confirm(`هل أنت متأكد من تطبيق تعديل الأسعار بنسبة ${batchPercent}% لـ ${batchCategory === 'all' ? 'كافة المنتجات' : batchCategory}؟`)) {
      updateErpState((prev) => {
        const multiplier = batchAction === 'increase' ? 1 + batchPercent / 100 : 1 - batchPercent / 100;
        const updatedProducts = prev.products.map((p) => {
          if (batchCategory === 'all' || p.category === batchCategory) {
            const newSelling = Math.round(p.sellingPrice * multiplier * 10) / 10;
            return { ...p, sellingPrice: newSelling, updatedAt: new Date().toISOString() };
          }
          return p;
        });
        return { ...prev, products: updatedProducts };
      });
      sound.playCompleteChord(appState.settings.enableSounds);
      setIsBatchPriceModalOpen(false);
      alert('تم تحديث الأسعار بنجاح لجميع الأصناف المحددة!');
    }
  };

  // Dashboard Financial Stats (Admin View)
  const todayString = getTodayString();
  const todaySales = erpState.sales.filter((s) => s.createdAt.startsWith(todayString));
  const netSalesToday = todaySales.reduce((sum, s) => sum + s.finalTotal, 0);
  const netProfitToday = todaySales.reduce((sum, s) => sum + s.netProfit, 0);

  const totalSalesAll = erpState.sales.reduce((sum, s) => sum + s.finalTotal, 0);
  const totalProfitAll = erpState.sales.reduce((sum, s) => sum + s.netProfit, 0);
  const totalExpensesAll = erpState.expenses.reduce((sum, e) => sum + e.amount, 0);
  const netProfitFinal = totalProfitAll - totalExpensesAll;

  // Capital in warehouse (sum of costPrice * stockQuantity)
  const totalCapitalInStock = erpState.products.reduce((sum, p) => (p.isService ? sum : sum + p.costPrice * p.stockQuantity), 0);
  const grandTotalValue = totalCapitalInStock + netProfitFinal;

  return (
    <div className="space-y-6">
      {/* Top ERP Header & RBAC Switcher */}
      <div className="p-6 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-600 to-amber-500 text-white flex items-center justify-center shadow-md">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-[var(--ink)] font-serif-arabic">
                  نظام سوق الكتاب 2026 (Sooq Alketab ERP)
                </h1>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 border border-amber-500/30 font-mono font-bold">
                  2026 Enterprise Edition
                </span>
              </div>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                إدارة المبيعات، المخزون، الطلبات والشحن، الحجوزات، الموردين، والمالية بسرية تامة
              </p>
            </div>
          </div>

          {/* User Profile & Role Badge */}
          <div className="flex items-center gap-2 p-2 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)]">
            <div className="flex items-center gap-2 px-3 py-1.5">
              <Shield className={`w-4 h-4 ${isAdmin ? 'text-amber-600' : 'text-blue-600'}`} />
              <div className="text-right">
                <div className="text-xs font-bold text-[var(--ink)]">{currentUser.displayName}</div>
                <div className="text-[10px] text-[var(--ink-muted)]">
                  {isAdmin ? 'صلاحية كاملة (Admin)' : 'كاشير تشغيلي (Cashier)'}
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="p-2 rounded-xl bg-[var(--paper)] hover:bg-[var(--paper-border)] text-[var(--ink)] text-xs font-bold border border-[var(--paper-border)] transition-colors flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5 text-[var(--copper)]" />
              <span>تبديل الحساب</span>
            </button>
          </div>
        </div>

        {/* Module Sub-Navigation */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-2 border-t border-[var(--paper-border)]">
          {[
            { id: 'pos', label: 'نقطة البيع (POS)', icon: ShoppingBag },
            { id: 'orders', label: 'الطلبات والشحن', icon: Truck, badge: erpState.orders.length },
            { id: 'reservations', label: 'الحجوزات', icon: BookmarkCheck, badge: erpState.reservations.filter((r) => r.status === 'active').length },
            { id: 'requested', label: 'الكتب المطلوبة', icon: FileQuestion, badge: erpState.requestedBooks.length },
            { id: 'inventory', label: 'المخزون والمنتجات', icon: Package, badge: erpState.products.length },
            { id: 'purchases', label: 'المشتريات والموردين', icon: FileSpreadsheet, adminOnly: true },
            { id: 'expenses', label: 'المصروفات والخزائن', icon: CreditCard, adminOnly: true },
            { id: 'analytics', label: 'لوحة التحكم والأرباح', icon: TrendingUp, adminOnly: true },
          ].map((tab) => {
            if (tab.adminOnly && !isAdmin) return null;
            const Icon = tab.icon;
            const isActive = activeModule === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveModule(tab.id as any);
                  sound.playClick(appState.settings.enableSounds);
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-[var(--olive)] text-white shadow-md shadow-[var(--olive)]/20'
                    : 'bg-[var(--paper)] hover:bg-[var(--paper-2)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--paper-border)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${isActive ? 'bg-[var(--olive-dark)] text-white' : 'bg-[var(--paper-2)] text-[var(--ink)]'}`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
          MODULE 1: POINT OF SALE (POS)
          ========================================================================= */}
      {activeModule === 'pos' && (
        <div className="space-y-4">
          {/* POS Quick Guide Banner */}
          <HelpGuideBanner
            id="erp_pos_guide"
            title="دليل شاشة نقطة البيع السريعة (POS Quick Guide)"
            summary="أضف الكتب للسلة بنقرة واحدة، تحكّم بالخصومات المباشرة، ونفّذ البيع الفوري أو حوّل السلة لطلب شحن أو حجز مسبق."
            defaultOpen={false}
            steps={[
              {
                title: 'اختيار الكتب والبحث الذكي',
                desc: 'ابحث بالاسم أو الباركود أو المؤلف واضغط على أي كتاب لإضافته لسلة المبيعات مع فحص فوري للكمية.',
              },
              {
                title: 'تخصيص الخصومات والكميات',
                desc: 'يمكنك تعديل الكمية مباشرة أو منح خصم خاص لكل كتاب على حدة وتحديد وسيلة الدفع والخزينة المستلمة.',
              },
              {
                title: 'مسارات التنفيذ الثلاثة',
                desc: '1. بيع مباشر وطباعة فاتورة | 2. إنشاء طلب شحن مع شركة التوصيل | 3. حجز مسبق للعميل مع دفعة عربون.',
              },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Products Catalogue (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
            <div className="p-4 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-xs space-y-3">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute right-3.5 top-3 text-[var(--ink-muted)]" />
                  <input
                    type="text"
                    value={posSearch}
                    onChange={(e) => setPosSearch(e.target.value)}
                    placeholder="ابحث باسم الكتاب، اسم المؤلف، أو الرقم الدولي (ISBN)..."
                    className="w-full pr-10 pl-4 py-2.5 rounded-2xl bg-[var(--paper)] border border-[var(--paper-border)] text-xs text-[var(--ink)] placeholder-[var(--ink-faint)] focus:outline-none focus:border-[var(--olive)]"
                  />
                </div>
                <select
                  value={posCategoryFilter}
                  onChange={(e) => setPosCategoryFilter(e.target.value)}
                  className="px-3 py-2.5 rounded-2xl bg-[var(--paper)] border border-[var(--paper-border)] text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--olive)]"
                >
                  <option value="all">جميع التصنيفات</option>
                  <option value="novels">روايات وأدب</option>
                  <option value="self_development">تطوير الذات</option>
                  <option value="history">تاريخ وفكر</option>
                  <option value="business">إدارة وأعمال</option>
                  <option value="stationery">قرطاسية</option>
                  <option value="services">خدمات خاصة</option>
                </select>
              </div>

              {/* Products Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[560px] overflow-y-auto pr-1">
                {filteredPOSProducts.map((p) => {
                  const isOutOfStock = !p.isService && p.stockQuantity <= 0;
                  const isLowStock = !p.isService && p.stockQuantity > 0 && p.stockQuantity <= p.minStockAlert;

                  return (
                    <div
                      key={p.id}
                      onClick={() => handleAddToCart(p)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2 shadow-2xs hover:scale-101 ${
                        isOutOfStock
                          ? 'bg-rose-500/5 border-rose-500/30'
                          : isLowStock
                          ? 'bg-amber-500/5 border-amber-500/30 hover:border-amber-500'
                          : 'bg-[var(--paper)] border-[var(--paper-border)] hover:border-[var(--olive)] hover:bg-[var(--paper-2)]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-bold text-[var(--ink)] leading-snug line-clamp-2">{p.title}</h4>
                          <span className="text-xs font-black font-mono text-[var(--olive)] shrink-0">
                            ${p.sellingPrice.toFixed(2)}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--ink-muted)] mt-1">{p.author}</p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[var(--paper-border)]/60 text-[10px]">
                        <span className="text-[var(--ink-muted)]">{getCategoryLabel(p.category)}</span>
                        {p.isService ? (
                          <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-700 font-bold">خدمة غير محدودة</span>
                        ) : isOutOfStock ? (
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700 font-bold">نفذ (انقر لطلب توفير)</span>
                        ) : isLowStock ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 font-bold">
                            متبقي {p.stockQuantity} فقط
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 font-bold">
                            متوفر: {p.stockQuantity}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* POS Cart & Checkout (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-md space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--paper-border)]">
                <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-[var(--olive)]" />
                  <span>سلة المبيعات الحالية ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
                </h3>
                {cart.length > 0 && (
                  <button
                    onClick={handleClearCart}
                    className="text-[11px] text-rose-600 hover:underline font-bold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>إفراغ</span>
                  </button>
                )}
              </div>

              {/* Cart Items List */}
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {cart.length === 0 ? (
                  <div className="text-center py-8 text-[var(--ink-muted)] space-y-2">
                    <ShoppingBag className="w-8 h-8 mx-auto opacity-40" />
                    <p className="text-xs">السلة فارغة. انقر على أي كتاب في القائمة لإضافته</p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div key={item.product.id} className="p-3 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-2 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-bold text-[var(--ink)] leading-snug">{item.product.title}</div>
                        <div className="text-xs font-mono font-bold text-[var(--ink)] shrink-0">
                          ${((item.product.sellingPrice - item.customDiscount) * item.quantity).toFixed(2)}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--paper-border)]/50">
                        {/* Qty Counter */}
                        <div className="flex items-center gap-1.5 bg-[var(--paper)] rounded-xl border border-[var(--paper-border)] p-1">
                          <button
                            onClick={() => handleUpdateCartQty(item.product.id, -1)}
                            className="w-6 h-6 rounded-lg bg-[var(--paper-2)] hover:bg-[var(--paper-border)] text-[var(--ink)] font-bold flex items-center justify-center"
                          >
                            -
                          </button>
                          <span className="w-6 text-center font-mono font-bold text-xs">{item.quantity}</span>
                          <button
                            onClick={() => handleUpdateCartQty(item.product.id, 1)}
                            className="w-6 h-6 rounded-lg bg-[var(--paper-2)] hover:bg-[var(--paper-border)] text-[var(--ink)] font-bold flex items-center justify-center"
                          >
                            +
                          </button>
                        </div>

                        {/* Direct Discount per item */}
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-[var(--ink-muted)]">خصم:</span>
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={item.customDiscount || ''}
                            onChange={(e) => handleUpdateCartDiscount(item.product.id, parseFloat(e.target.value) || 0)}
                            placeholder="0"
                            className="w-14 p-1 rounded-lg bg-[var(--paper)] border border-[var(--paper-border)] text-xs text-center font-mono focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Customer Inputs */}
              <div className="space-y-2 pt-2 border-t border-[var(--paper-border)] text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={posCustomerName}
                    onChange={(e) => setPosCustomerName(e.target.value)}
                    placeholder="اسم العميل (اختياري)"
                    className="w-full p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] text-xs focus:outline-none focus:border-[var(--olive)]"
                  />
                  <input
                    type="tel"
                    value={posCustomerPhone}
                    onChange={(e) => setPosCustomerPhone(e.target.value)}
                    placeholder="رقم الهاتف"
                    className="w-full p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] text-xs font-mono focus:outline-none focus:border-[var(--olive)]"
                  />
                </div>
              </div>

              {/* Financial Calculation Summary */}
              <div className="p-4 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-1.5 text-xs">
                <div className="flex justify-between text-[var(--ink-muted)]">
                  <span>المجموع الفرعي:</span>
                  <span className="font-mono font-bold">${cartSubtotal.toFixed(2)}</span>
                </div>
                {cartDiscounts > 0 && (
                  <div className="flex justify-between text-rose-600 font-bold">
                    <span>إجمالي الخصومات:</span>
                    <span className="font-mono">-${cartDiscounts.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-black text-[var(--ink)] pt-1 border-t border-[var(--paper-border)]">
                  <span>المبلغ النهائي:</span>
                  <span className="font-mono text-base text-[var(--olive)]">${cartTotal.toFixed(2)}</span>
                </div>
                {isAdmin && (
                  <div className="flex justify-between text-[11px] text-emerald-700 font-bold pt-1">
                    <span>صافي الربح المتوقع:</span>
                    <span className="font-mono">+${cartNetProfit.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {/* 3 Process Execution Paths */}
              <div className="space-y-2 pt-1">
                {/* 1. Direct Sale */}
                <Tooltip content="تسجيل فاتورة البيع وخصم المخزون وإصدار إيصال حراري قابل للطباعة" position="top" className="w-full">
                  <button
                    onClick={handleCompleteSale}
                    disabled={cart.length === 0}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white text-xs font-bold shadow-md transition-all active:scale-98 disabled:opacity-50"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>إتمام البيع المباشر وطباعة الفاتورة ➔</span>
                  </button>
                </Tooltip>

                {/* 2 & 3: Shipping & Reservation Buttons */}
                <div className="grid grid-cols-2 gap-2">
                  <Tooltip content="تحويل السلة لطلب شحن مع تسجيل العنوان وشركة التوصيل ومصاريف الشحن" position="top">
                    <button
                      onClick={() => {
                        if (cart.length === 0) return;
                        setIsShippingModalOpen(true);
                      }}
                      disabled={cart.length === 0}
                      className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-all disabled:opacity-50"
                    >
                      <Truck className="w-4 h-4" />
                      <span>طلب شحن (Shipping)</span>
                    </button>
                  </Tooltip>

                  <Tooltip content="حجز الكتب للعميل مع استلام عربون مقدم وتاريخ انتهاء للحجز" position="top">
                    <button
                      onClick={() => {
                        if (cart.length === 0) return;
                        setIsReservationModalOpen(true);
                      }}
                      disabled={cart.length === 0}
                      className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition-all disabled:opacity-50"
                    >
                      <BookmarkCheck className="w-4 h-4" />
                      <span>حجز لعميل (Reserve)</span>
                    </button>
                  </Tooltip>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* =========================================================================
          MODULE 2: ORDERS & SHIPPING MANAGEMENT
          ========================================================================= */}
      {activeModule === 'orders' && (
        <div className="p-6 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-xs space-y-4">
          <HelpGuideBanner
            id="erp_orders_guide"
            title="دليل تتبع الطلبات والشحن (Shipping Tracker Guide)"
            summary="متابعة دقيقة لمسار كل طرد، تحديث حالات التسليم من الانتظار وحتى الوصول، وحساب رسوم التوصيل تلقائياً."
            defaultOpen={false}
            steps={[
              {
                title: 'تتبع الحالات فورياً',
                desc: 'قم بتغيير حالة الطلب (قيد الانتظار ➔ قيد التجهيز ➔ تم الشحن ➔ تم التسليم) ليعكس واقع التوصيل.',
              },
              {
                title: 'بيانات التوصيل والشحن',
                desc: 'يعرض الجدول اسم شركة الشحن، المدينة، رقم هاتف العميل، وتكلفة الشحن المفصولة عن قيمة الكتب.',
              },
              {
                title: 'إلغاء الطلب واسترجاع المخزون',
                desc: 'في حال إلغاء الشحنة، سيؤدي حذف الطلب أو إلغاؤه إلى إعادة الكتب تلقائياً لرصيد المخزن المتاح.',
              },
            ]}
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[var(--ink)] font-serif-arabic">
                  إدارة الطلبات والشحن (Orders & Shipping Tracker)
                </h2>
                <Tooltip content="إدارة شحنات المتجر الإلكتروني ومبيعات التواصل الاجتماعي وربطها بشركات التوصيل">
                  <span className="p-1 text-slate-400 hover:text-[var(--olive)] cursor-pointer">
                    <Truck className="w-4 h-4" />
                  </span>
                </Tooltip>
              </div>
              <p className="text-xs text-[var(--ink-muted)]">
                متابعة مبيعات الأونلاين وشركات الشحن وتحديث الحالات تلقائياً
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse">
              <thead>
                <tr className="border-b border-[var(--paper-border)] bg-[var(--paper-2)] text-[var(--ink)]">
                  <th className="p-3 font-bold">رقم الطلب</th>
                  <th className="p-3 font-bold">العميل والموقع</th>
                  <th className="p-3 font-bold">المصدر</th>
                  <th className="p-3 font-bold">شركة الشحن</th>
                  <th className="p-3 font-bold">قيمة الكتب + الشحن</th>
                  <th className="p-3 font-bold">الحالة</th>
                  <th className="p-3 font-bold text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--paper-border)]">
                {erpState.orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[var(--paper)]">
                    <td className="p-3 font-mono font-bold text-[var(--olive)]">{ord.orderNumber}</td>
                    <td className="p-3">
                      <div className="font-bold text-[var(--ink)]">{ord.customerName}</div>
                      <div className="text-[10px] text-[var(--ink-muted)] font-mono">{ord.customerPhone} • {ord.city}</div>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full bg-[var(--paper-2)] border border-[var(--paper-border)] font-bold text-[10px]">
                        {ord.source}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-[var(--ink)]">{ord.shippingCompany}</td>
                    <td className="p-3 font-mono font-bold text-[var(--ink)]">
                      ${ord.totalWithShipping.toFixed(2)}
                      <span className="text-[10px] text-[var(--ink-muted)] block">شحن: ${ord.shippingFee}</span>
                    </td>
                    <td className="p-3">
                      <select
                        value={ord.status}
                        onChange={(e) => {
                          const newStatus = e.target.value as OrderStatus;
                          updateErpState((prev) => ({
                            ...prev,
                            orders: prev.orders.map((o) => (o.id === ord.id ? { ...o, status: newStatus } : o)),
                          }));
                          sound.playCheck(appState.settings.enableSounds);
                        }}
                        className="px-2.5 py-1 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] text-xs font-bold focus:outline-none"
                      >
                        <option value="pending">قيد الانتظار (Pending)</option>
                        <option value="processing">قيد التجهيز (Processing)</option>
                        <option value="shipped">تم الشحن (Shipped)</option>
                        <option value="delivered">تم التسليم (Delivered)</option>
                        <option value="cancelled">ملغي (Cancelled)</option>
                      </select>
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => {
                          if (confirm('هل تريد إلغاء هذا الطلب وإرجاع الكتب للمخزن؟')) {
                            updateErpState((prev) => {
                              const updatedProducts = prev.products.map((p) => {
                                const item = ord.items.find((i) => i.productId === p.id);
                                if (item && !p.isService) {
                                  return { ...p, stockQuantity: p.stockQuantity + item.quantity };
                                }
                                return p;
                              });
                              return {
                                ...prev,
                                products: updatedProducts,
                                orders: prev.orders.map((o) => (o.id === ord.id ? { ...o, status: 'cancelled' as const } : o)),
                              };
                            });
                            sound.playClick(appState.settings.enableSounds);
                          }
                        }}
                        className="p-1 text-rose-600 hover:bg-rose-500/10 rounded-lg"
                        title="إلغاء الطلب واسترجاع المخزون"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODULE 3: RESERVATIONS (الحجوزات والتحويل لبيع فوري)
          ========================================================================= */}
      {activeModule === 'reservations' && (
        <div className="p-6 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-xs space-y-4">
          <HelpGuideBanner
            id="erp_reservations_guide"
            title="دليل حجز الكتب للعملاء (Reservations Guide)"
            summary="احجز الكتب بطلب من القارئ مع استلام دفعة مقدمة (عربون) لحجز النسخة في المخزن وتحويلها لبيع نهائي عند الاستلام."
            defaultOpen={false}
            steps={[
              {
                title: 'تجميد الكمية في المخزن',
                desc: 'عند تسجيل الحجز يتم خصم الكتب من المخزن المتاح لضمان عدم بيعها لشخص آخر بالخطأ.',
              },
              {
                title: 'تسجيل الدفعة المقدمة (العربون)',
                desc: 'يتم تسجيل أي عربون مدفوع وإيداعه فوراً في الخزينة النقدية وحفظ المبلغ المتبقي على العميل.',
              },
              {
                title: 'التحويل المباشر إلى فاتورة',
                desc: 'عند حضور القارئ لاستلام كتبه، اضغط على "تحويل لبيع فوري" لتحصيل المتبقي وإصدار الفاتورة.',
              },
            ]}
          />

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-[var(--ink)] font-serif-arabic">
                دفتر الحجوزات النشطة (Reservations Book)
              </h2>
              <Tooltip content="حجز الكتب للزبائن مع استلام عربون وتحويلها لفاتورة مبيعات عند الحضور">
                <span className="p-1 text-slate-400 hover:text-[var(--olive)] cursor-pointer">
                  <BookmarkCheck className="w-4 h-4" />
                </span>
              </Tooltip>
            </div>
            <p className="text-xs text-[var(--ink-muted)]">
              تحويل الحجز إلى فاتورة بيع بضغطة زر واحدة بمجرد حضور العميل
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {erpState.reservations.map((res) => (
              <div key={res.id} className="p-4 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[var(--copper)]">{res.reservationNumber}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${res.status === 'active' ? 'bg-amber-500/15 text-amber-800' : 'bg-emerald-500/15 text-emerald-800'}`}>
                    {res.status === 'active' ? 'نشط بانتظار الاستلام' : 'مكتمل ومباع'}
                  </span>
                </div>

                <div>
                  <div className="font-bold text-sm text-[var(--ink)]">{res.customerName}</div>
                  <div className="text-[11px] text-[var(--ink-muted)] font-mono">{res.customerPhone}</div>
                </div>

                <div className="space-y-1 py-2 border-y border-[var(--paper-border)]">
                  {res.items.map((i, idx) => (
                    <div key={idx} className="flex justify-between text-[11px]">
                      <span>{i.productTitle} × {i.quantity}</span>
                      <span className="font-mono font-bold">${(i.unitPrice * i.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between text-xs">
                  <span>المبلغ الإجمالي: <b className="font-mono">${res.totalAmount.toFixed(2)}</b></span>
                  <span>الدفعة المقدمة: <b className="font-mono text-emerald-700">${res.depositAmount.toFixed(2)}</b></span>
                </div>

                {res.status === 'active' && (
                  <button
                    onClick={() => handleConvertReservationToSale(res)}
                    className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white font-bold transition-all active:scale-98"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>تحويل لبيع فوري وتحصيل المتبقي</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          MODULE 4: REQUESTED BOOKS (دفتر الكتب المطلوبة)
          ========================================================================= */}
      {activeModule === 'requested' && (
        <div className="p-6 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-xs space-y-4">
          <HelpGuideBanner
            id="erp_requested_guide"
            title="دليل سجل الكتب المطلوبة (Requested Books Guide)"
            summary="سجّل طلبات القراء للكتب غير المتوفرة في المخزن للتواصل مع دور النشر واستيرادها وإبلاغ العميل فور وصولها."
            defaultOpen={false}
            steps={[
              {
                title: 'تسجيل طلب القارئ',
                desc: 'سجّل اسم الكتاب، مؤلفه، اسم الزبون، ورقم هاتفه مع تحديد درجة الاستعجال ودار النشر المقترحة.',
              },
              {
                title: 'تحديث حالة الاستيراد',
                desc: 'حدّث المسار (تم الطلب ➔ تم طلبه من الناشر ➔ وصل للمخزن ➔ تم إبلاغ العميل) لتنظيم المشتريات.',
              },
              {
                title: 'الربط التلقائي بالمبيعات',
                desc: 'عند محاولة بيع كتاب نافذ من شاشة الـ POS، سينقلك النظام مباشرة إلى هنا لحفظ طلب القارئ فوراً.',
              },
            ]}
          />

          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[var(--ink)] font-serif-arabic">
                  سجل الكتب المطلوبة من القراء (Requested Books)
                </h2>
                <Tooltip content="سجل احتياجات الزبائن للكتب غير المتوفرة للتنسيق مع الموردين ودور النشر">
                  <span className="p-1 text-slate-400 hover:text-[var(--olive)] cursor-pointer">
                    <FileQuestion className="w-4 h-4" />
                  </span>
                </Tooltip>
              </div>
              <p className="text-xs text-[var(--ink-muted)]">
                تدوين العناوين غير المتوفرة للتواصل مع دور النشر وتوفيرها فوراً
              </p>
            </div>
            <Tooltip content="إضافة طلب كتاب جديد بناءً على رغبة قارئ أو استفسار عميل">
              <button
                onClick={() => setIsRequestBookModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--olive)] text-white text-xs font-bold shadow transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>تسجيل طلب كتاب جديد</span>
              </button>
            </Tooltip>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse">
              <thead>
                <tr className="border-b border-[var(--paper-border)] bg-[var(--paper-2)] text-[var(--ink)]">
                  <th className="p-3 font-bold">عنوان الكتاب المطلوب</th>
                  <th className="p-3 font-bold">اسم وموبايل العميل</th>
                  <th className="p-3 font-bold">الأهمية</th>
                  <th className="p-3 font-bold">دار النشر المقترحة</th>
                  <th className="p-3 font-bold">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--paper-border)]">
                {erpState.requestedBooks.map((req) => (
                  <tr key={req.id} className="hover:bg-[var(--paper)]">
                    <td className="p-3">
                      <div className="font-bold text-[var(--ink)]">{req.bookTitle}</div>
                      {req.author && <div className="text-[10px] text-[var(--ink-muted)]">المؤلف: {req.author}</div>}
                    </td>
                    <td className="p-3 font-bold text-[var(--ink)]">
                      {req.customerName}
                      <span className="block text-[10px] font-mono text-[var(--ink-muted)]">{req.customerPhone}</span>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${req.urgency === 'urgent' ? 'bg-rose-500/15 text-rose-700' : 'bg-blue-500/15 text-blue-700'}`}>
                        {req.urgency === 'urgent' ? 'عاجل جداً' : 'عادي'}
                      </span>
                    </td>
                    <td className="p-3 text-[var(--ink-muted)]">{req.publisherTarget || 'عام'}</td>
                    <td className="p-3">
                      <select
                        value={req.status}
                        onChange={(e) => {
                          const st = e.target.value as any;
                          updateErpState((prev) => ({
                            ...prev,
                            requestedBooks: prev.requestedBooks.map((r) => (r.id === req.id ? { ...r, status: st } : r)),
                          }));
                          sound.playCheck(appState.settings.enableSounds);
                        }}
                        className="px-2.5 py-1 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] text-xs font-bold"
                      >
                        <option value="requested">تم الطلب (Requested)</option>
                        <option value="ordered_from_publisher">تم طلبه من دار النشر</option>
                        <option value="received">وصل إلى المخزن (Received)</option>
                        <option value="notified">تم إبلاغ العميل</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODULE 5: INVENTORY & BATCH PRICING
          ========================================================================= */}
      {activeModule === 'inventory' && (
        <div className="p-6 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-xs space-y-4">
          <HelpGuideBanner
            id="erp_inventory_guide"
            title="دليل إدارة المخزون والتسعير الذكي (Inventory Guide)"
            summary="متابعة كميات الكتب، تنبيهات الأصناف المنخفضة والنافذة، وتعديل أسعار مجموعة كتب دفعة واحدة بنسبة مئوية."
            defaultOpen={false}
            steps={[
              {
                title: 'تنبيهات انخفاض المخزون',
                desc: 'يحدد النظام تلقائياً الأصناف ذات الرصيد المنخفض (باللون البرتقالي) أو النافذة (باللون الأحمر) للشراء.',
              },
              {
                title: 'التسعير الجماعي بالنسبة المئوية',
                desc: 'يمكن للمدير تعديل أسعار تصنيف محدد أو جميع الكتب بنسبة مئوية فورية مواكبةً لتغيرات أسعار الصرف.',
              },
              {
                title: 'حماية سرية تكلفة البضاعة',
                desc: 'تظهر خانة سعر التكلفة والأرباح لحساب الإدارة (Admin) فقط وتكون محجوبة تماماً عن شاشات الكاشير.',
              },
            ]}
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[var(--ink)] font-serif-arabic">
                  إدارة المخزون والتسعير (Inventory & Catalog)
                </h2>
                <Tooltip content="دليل مستودع الكتب والقرطاسية وحساب رأس المال ومراقبة النواقص">
                  <span className="p-1 text-slate-400 hover:text-[var(--olive)] cursor-pointer">
                    <Package className="w-4 h-4" />
                  </span>
                </Tooltip>
              </div>
              <p className="text-xs text-[var(--ink-muted)]">
                إجمالي الأصناف: {erpState.products.length} صنف | تنبيهات النواقص والتسعير الجماعي
              </p>
            </div>

            <div className="flex items-center gap-2">
              {isAdmin && (
                <Tooltip content="زيادة أو تخفيض أسعار الكتب بنسبة مئوية محددة للتصنيف المختار">
                  <button
                    onClick={() => setIsBatchPriceModalOpen(true)}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--copper)] text-white text-xs font-bold shadow hover:opacity-95"
                  >
                    <Sliders className="w-4 h-4" />
                    <span>تعديل الأسعار الجماعي (%)</span>
                  </button>
                </Tooltip>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse">
              <thead>
                <tr className="border-b border-[var(--paper-border)] bg-[var(--paper-2)] text-[var(--ink)]">
                  <th className="p-3 font-bold">عنوان الكتاب والصنف</th>
                  <th className="p-3 font-bold">التصنيف</th>
                  {isAdmin && <th className="p-3 font-bold">سعر التكلفة</th>}
                  <th className="p-3 font-bold">سعر البيع</th>
                  <th className="p-3 font-bold text-center">المخزون الحالي</th>
                  <th className="p-3 font-bold text-center">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--paper-border)]">
                {erpState.products.map((p) => {
                  const isLow = !p.isService && p.stockQuantity > 0 && p.stockQuantity <= p.minStockAlert;
                  const isOut = !p.isService && p.stockQuantity <= 0;

                  return (
                    <tr key={p.id} className="hover:bg-[var(--paper)]">
                      <td className="p-3 font-bold text-[var(--ink)]">
                        {p.title}
                        <span className="block text-[10px] text-[var(--ink-muted)] font-normal">{p.author}</span>
                      </td>
                      <td className="p-3 text-[var(--ink-muted)]">{getCategoryLabel(p.category)}</td>
                      {isAdmin && <td className="p-3 font-mono font-bold text-slate-500">${p.costPrice.toFixed(2)}</td>}
                      <td className="p-3 font-mono font-bold text-[var(--olive)]">${p.sellingPrice.toFixed(2)}</td>
                      <td className="p-3 text-center font-mono font-bold">
                        {p.isService ? '∞' : p.stockQuantity}
                      </td>
                      <td className="p-3 text-center">
                        {p.isService ? (
                          <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-700 font-bold text-[10px]">خدمة</span>
                        ) : isOut ? (
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700 font-bold text-[10px]">نفذ</span>
                        ) : isLow ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 font-bold text-[10px]">منخفض</span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 font-bold text-[10px]">متوفر</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODULE 6: FINANCIAL DASHBOARD & ANALYTICS (Admin Only)
          ========================================================================= */}
      {activeModule === 'analytics' && isAdmin && (
        <div className="space-y-6">
          <HelpGuideBanner
            id="erp_analytics_guide"
            title="دليل لوحة التحليل المالي والأرباح (Financial Dashboard Guide)"
            summary="نظرة استراتيجية شاملة لرأس مال المخزن، مبيعات اليوم، صافي الأرباح المحققة بعد خصم المصروفات، وأرصدة الخزائن."
            defaultOpen={false}
            steps={[
              {
                title: 'حساب رأس المال في المخزن',
                desc: 'يحسب النظام مجموع (سعر التكلفة × الكمية المتبقية) لكل كتاب ليعطيك القيمة الحقيقية للمخزون.',
              },
              {
                title: 'صافي الأرباح الحقيقية',
                desc: 'يتم احتساب صافي الربح من خلال (أرباح فواتير البيع - إجمالي المصروفات التشغيلية للمتجر).',
              },
              {
                title: 'أرصدة الخزائن والحسابات',
                desc: 'تحديث آلي ومباشر لرصيد الخزينة النقدية والحساب البنكي مع كل عملية بيع أو شراء أو تسجيل مصروف.',
              },
            ]}
          />

          {/* Main Key Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] space-y-2">
              <span className="text-xs text-[var(--ink-muted)] font-bold">مبيعات اليوم الصافية</span>
              <div className="text-2xl font-black font-mono text-[var(--ink)]">${netSalesToday.toFixed(2)}</div>
              <span className="text-[10px] text-emerald-700 font-bold block">ربح اليوم الصافي: +${netProfitToday.toFixed(2)}</span>
            </div>

            <div className="p-5 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] space-y-2">
              <span className="text-xs text-[var(--ink-muted)] font-bold">رأس المال في المخزن (Total Capital)</span>
              <div className="text-2xl font-black font-mono text-[var(--olive)]">${totalCapitalInStock.toFixed(2)}</div>
              <span className="text-[10px] text-[var(--ink-muted)] block">قيمة شراء البضاعة المتواجدة حالياً</span>
            </div>

            <div className="p-5 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] space-y-2">
              <span className="text-xs text-[var(--ink-muted)] font-bold">صافي الأرباح المحققة بعد المصاريف</span>
              <div className="text-2xl font-black font-mono text-emerald-700">${netProfitFinal.toFixed(2)}</div>
              <span className="text-[10px] text-rose-600 block">إجمالي المصروفات: -${totalExpensesAll.toFixed(2)}</span>
            </div>

            <div className="p-5 rounded-3xl bg-gradient-to-tr from-[var(--olive-dark)] to-[var(--olive)] text-white space-y-2 shadow-lg shadow-[var(--olive)]/20">
              <span className="text-xs text-amber-200 font-bold">إجمالي الكل (Grand Total)</span>
              <div className="text-2xl font-black font-mono text-white">${grandTotalValue.toFixed(2)}</div>
              <span className="text-[10px] text-emerald-200 block">رأس المال + صافي الأرباح</span>
            </div>
          </div>

          {/* Accounts & Vaults */}
          <div className="p-6 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
              <Building className="w-4 h-4 text-[var(--copper)]" />
              <span>أرصدة الخزائن النقدية والحسابات البنكية</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {erpState.accounts.map((acc) => (
                <div key={acc.id} className="p-4 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] flex items-center justify-between">
                  <div>
                    <div className="font-bold text-xs text-[var(--ink)]">{acc.nameAr}</div>
                    {acc.accountNumber && <div className="text-[10px] font-mono text-[var(--ink-muted)]">{acc.accountNumber}</div>}
                  </div>
                  <div className="text-lg font-black font-mono text-[var(--olive)]">${acc.balance.toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          ACTIVE INVOICE PREVIEW MODAL (Printable SVG Invoice)
          ========================================================================= */}
      {activeInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
          <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto">
            <ERPInvoice sale={activeInvoice} onClose={() => setActiveInvoice(null)} />
          </div>
        </div>
      )}

      {/* =========================================================================
          LOGIN / RBAC SWITCHER MODAL
          ========================================================================= */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-[var(--paper-card)] border border-[var(--paper-border)] w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4 text-[var(--ink)]">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-[var(--olive)] text-white mx-auto flex items-center justify-center shadow-md">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold font-serif-arabic">تسجيل الدخول وإدارة الصلاحيات (RBAC)</h3>
              <p className="text-xs text-[var(--ink-muted)]">اختر حساب المدير أو الكاشير للمتابعة</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">اسم المستخدم (Username):</label>
                <input
                  type="text"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  placeholder="admin أو cashier"
                  className="w-full p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] font-mono text-xs focus:outline-none focus:border-[var(--olive)]"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">كلمة المرور (Password):</label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] font-mono text-xs focus:outline-none focus:border-[var(--olive)]"
                />
              </div>

              {loginError && (
                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 text-[11px] font-bold">
                  {loginError}
                </div>
              )}

              <div className="p-3 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-1 text-[10px] text-[var(--ink-muted)]">
                <div><b>المدير (Admin):</b> admin | albasha.123 (صلاحيات غير محدودة)</div>
                <div><b>الكاشير (Cashier):</b> cashier | 123 (حجب الأرباح ورأس المال)</div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsLoginModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[var(--paper-2)] hover:bg-[var(--paper-border)] font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white font-bold shadow-md"
                >
                  دخول ➔
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          BATCH PRICE UPDATE MODAL (Admin Only)
          ========================================================================= */}
      {isBatchPriceModalOpen && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-[var(--paper-card)] border border-[var(--paper-border)] w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4 text-[var(--ink)]">
            <h3 className="text-base font-bold font-serif-arabic flex items-center gap-2">
              <Sliders className="w-5 h-5 text-[var(--copper)]" />
              <span>التعديل الجماعي للأسعار (Batch Price Update)</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">نوع التعديل:</label>
                <select
                  value={batchAction}
                  onChange={(e) => setBatchAction(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)]"
                >
                  <option value="increase">زيادة الأسعار (+) بسبب تغير الصرف</option>
                  <option value="decrease">تخفيض الأسعار (-) عروض وتصفيات</option>
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1">نسبة التعديل المئوية (%):</label>
                <input
                  type="number"
                  min="1"
                  max="200"
                  value={batchPercent}
                  onChange={(e) => setBatchPercent(parseFloat(e.target.value) || 0)}
                  className="w-full p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] font-mono"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">التصنيف المستهدف:</label>
                <select
                  value={batchCategory}
                  onChange={(e) => setBatchCategory(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)]"
                >
                  <option value="all">كافة الكتب والقرطاسية في المتجر</option>
                  <option value="novels">روايات وأدب</option>
                  <option value="self_development">تطوير الذات</option>
                  <option value="history">تاريخ وفكر</option>
                  <option value="stationery">قرطاسية</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBatchPriceModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[var(--paper-2)] hover:bg-[var(--paper-border)] font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={handleApplyBatchPriceUpdate}
                  className="flex-1 py-2.5 rounded-xl bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white font-bold shadow-md"
                >
                  تطبيق التعديل الجماعي فوراً
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SHIPPING ORDER MODAL
          ========================================================================= */}
      {isShippingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-[var(--paper-card)] border border-[var(--paper-border)] w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-4 text-[var(--ink)]">
            <h3 className="text-base font-bold font-serif-arabic flex items-center gap-2">
              <Truck className="w-5 h-5 text-blue-600" />
              <span>تسجيل وتأكيد طلب الشحن والتوصيل</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">المدينة:</label>
                  <input
                    type="text"
                    value={shipCity}
                    onChange={(e) => setShipCity(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)]"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">شركة الشحن:</label>
                  <input
                    type="text"
                    value={shipCompany}
                    onChange={(e) => setShipCompany(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">العنوان التفصيلي للتسليم:</label>
                <textarea
                  rows={2}
                  value={shipAddress}
                  onChange={(e) => setShipAddress(e.target.value)}
                  placeholder="الحي، الشارع، رقم البناء، المعلم القريب..."
                  className="w-full p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">أجور الشحن والتوصيل ($):</label>
                  <input
                    type="number"
                    step="0.5"
                    value={shipFee}
                    onChange={(e) => setShipFee(parseFloat(e.target.value) || 0)}
                    className="w-full p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">مصدر الطلب:</label>
                  <select
                    value={shipSource}
                    onChange={(e) => setShipSource(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)]"
                  >
                    <option value="whatsapp">واتساب (WhatsApp)</option>
                    <option value="facebook">فيسبوك (Facebook)</option>
                    <option value="instagram">انستقرام (Instagram)</option>
                    <option value="phone">مكالمة هاتفية</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsShippingModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[var(--paper-2)] hover:bg-[var(--paper-border)] font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={handleCreateShippingOrder}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md"
                >
                  تأكيد وحفظ طلب الشحن ➔
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
