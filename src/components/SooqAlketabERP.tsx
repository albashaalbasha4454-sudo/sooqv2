/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Sooq Alketab ERP 2026 Master Operating System & POS
 * Multi-role: Admin (full financials) & Cashier (restricted view)
 * Zero-error architecture with complete Book & Product Addition interfaces
 */

import React, { useState, useMemo } from 'react';
import {
  ShoppingBag,
  Package,
  TrendingUp,
  Truck,
  BookmarkCheck,
  FileQuestion,
  Users,
  Settings,
  Shield,
  Search,
  Plus,
  Trash2,
  Edit2,
  DollarSign,
  Printer,
  Download,
  Database,
  FileSpreadsheet,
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
  BookOpen,
  Headphones,
  PackagePlus,
  Tag,
  Barcode,
  Phone,
  Mail,
  MapPin,
  Calendar,
  AlertCircle,
  Building2,
  Check,
  X,
  Zap,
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
  ERPProductType,
} from '../types/erpTypes';
import { loadERPState, saveERPState, initialERPState } from '../utils/erpStorage';
import { ERPInvoice } from './ERPInvoice';
import { sound } from '../utils/sound';
import { useApp } from '../context/AppContext';
import { getTodayString } from '../utils/dateUtils';
import { HelpGuideBanner } from './ui/HelpGuideBanner';
import { Tooltip } from './ui/Tooltip';
import { ProductModal } from './erp/ProductModal';
import { QuickPurchaseProductModal } from './erp/QuickPurchaseProductModal';
import { BulkPurchaseInvoiceModal, BulkPurchaseItem } from './erp/BulkPurchaseInvoiceModal';
import { RequestedBookModal } from './erp/RequestedBookModal';
import { SupplierModal } from './erp/SupplierModal';
import { ExpenseModal } from './erp/ExpenseModal';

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
    'pos' | 'orders' | 'reservations' | 'requested' | 'inventory' | 'purchases' | 'expenses' | 'analytics'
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
  const [resAddress, setResAddress] = useState('');
  const [resCity, setResCity] = useState('دمشق');
  const [resDeliveryFee, setResDeliveryFee] = useState<number>(0);
  const [resNotes, setResNotes] = useState('');

  // Requested Book Form & Modal
  const [isRequestBookModalOpen, setIsRequestBookModalOpen] = useState(false);
  const [reqBookTitle, setReqBookTitle] = useState('');
  const [reqAuthor, setReqAuthor] = useState('');

  // Inventory & Product Management Modals & Filters
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ERPProduct | null>(null);
  const [isQuickPurchaseModalOpen, setIsQuickPurchaseModalOpen] = useState(false);
  const [isBulkPurchaseModalOpen, setIsBulkPurchaseModalOpen] = useState(false);
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState<string>('all');
  const [inventoryTypeFilter, setInventoryTypeFilter] = useState<string>('all');
  const [inventoryStockFilter, setInventoryStockFilter] = useState<'all' | 'available' | 'low' | 'out'>('all');

  // Batch Price Modal
  const [isBatchPriceModalOpen, setIsBatchPriceModalOpen] = useState(false);
  const [batchPercent, setBatchPercent] = useState<number>(10);
  const [batchCategory, setBatchCategory] = useState<string>('all');
  const [batchAction, setBatchAction] = useState<'increase' | 'decrease'>('increase');

  // Purchases & Supplier State
  const [purchasesSubTab, setPurchasesSubTab] = useState<'invoices' | 'suppliers'>('invoices');
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<ERPSupplier | null>(null);

  // Expense Modal State
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  // Save changes to persistent storage
  const updateErpState = (updater: (prev: typeof erpState) => typeof erpState) => {
    setErpState((prev) => {
      const next = updater(prev);
      saveERPState(next);
      return next;
    });
  };

  // Currency Formatter
  const formatMoney = (amount: number) => {
    return `${Number(amount || 0).toLocaleString()} ل.س`;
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
  const getCategoryLabel = (cat: string) => {
    const map: Record<string, string> = {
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

  // Safe Search Filter for POS Products
  const filteredPOSProducts = useMemo(() => {
    return erpState.products.filter((p) => {
      if (p.isDeleted) return false;
      const searchLower = posSearch.toLowerCase().trim();
      const matchesSearch =
        !searchLower ||
        (p.title || '').toLowerCase().includes(searchLower) ||
        (p.author || '').toLowerCase().includes(searchLower) ||
        (p.brand || '').toLowerCase().includes(searchLower) ||
        (p.category || '').toLowerCase().includes(searchLower) ||
        (p.barcode && p.barcode.includes(searchLower)) ||
        (p.isbn && p.isbn.includes(searchLower));

      const matchesCategory = posCategoryFilter === 'all' || p.category === posCategoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [erpState.products, posSearch, posCategoryFilter]);

  // Filtered Products for Inventory
  const filteredInventoryProducts = useMemo(() => {
    return erpState.products.filter((p) => {
      if (p.isDeleted) return false;
      const searchLower = inventorySearch.toLowerCase().trim();
      const matchesSearch =
        !searchLower ||
        (p.title || '').toLowerCase().includes(searchLower) ||
        (p.author || '').toLowerCase().includes(searchLower) ||
        (p.brand || '').toLowerCase().includes(searchLower) ||
        (p.category || '').toLowerCase().includes(searchLower) ||
        (p.barcode && p.barcode.includes(searchLower)) ||
        (p.isbn && p.isbn.includes(searchLower));

      const matchesCategory = inventoryCategoryFilter === 'all' || p.category === inventoryCategoryFilter;
      const matchesType = inventoryTypeFilter === 'all' || p.type === inventoryTypeFilter;

      let matchesStock = true;
      if (inventoryStockFilter === 'available') {
        matchesStock = p.isService || p.stockQuantity > p.minStockAlert;
      } else if (inventoryStockFilter === 'low') {
        matchesStock = !p.isService && p.stockQuantity > 0 && p.stockQuantity <= p.minStockAlert;
      } else if (inventoryStockFilter === 'out') {
        matchesStock = !p.isService && p.stockQuantity <= 0;
      }

      return matchesSearch && matchesCategory && matchesType && matchesStock;
    });
  }, [erpState.products, inventorySearch, inventoryCategoryFilter, inventoryTypeFilter, inventoryStockFilter]);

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
      setReqAuthor(product.author || '');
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
        author: i.product.author || i.product.brand,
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

    // Update state: Add sale, deduct stock, credit account balance, and save customer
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

      const updatedCustomers = [...(prev.customers || [])];
      if (newSale.customerName && newSale.customerPhone) {
        const existingCustomerIdx = updatedCustomers.findIndex(c => c.phone === newSale.customerPhone);
        if (existingCustomerIdx >= 0) {
          updatedCustomers[existingCustomerIdx] = {
            ...updatedCustomers[existingCustomerIdx],
            totalOrders: updatedCustomers[existingCustomerIdx].totalOrders + 1,
            totalSpent: updatedCustomers[existingCustomerIdx].totalSpent + newSale.finalTotal,
          };
        } else {
          updatedCustomers.push({
            id: 'cust_' + Date.now(),
            name: newSale.customerName,
            phone: newSale.customerPhone,
            totalOrders: 1,
            totalSpent: newSale.finalTotal,
            createdAt: new Date().toISOString(),
          });
        }
      }

      return {
        ...prev,
        sales: [newSale, ...prev.sales],
        products: updatedProducts,
        accounts: updatedAccounts,
        customers: updatedCustomers,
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
        author: i.product.author || i.product.brand,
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

    // Deduct stock for order and save customer
    updateErpState((prev) => {
      const updatedProducts = prev.products.map((p) => {
        const itemInCart = cart.find((i) => i.product.id === p.id);
        if (itemInCart && !p.isService) {
          return { ...p, stockQuantity: Math.max(0, p.stockQuantity - itemInCart.quantity) };
        }
        return p;
      });

      const updatedCustomers = [...(prev.customers || [])];
      const existingCustomerIdx = updatedCustomers.findIndex(c => c.phone === newOrder.customerPhone);
      if (existingCustomerIdx >= 0) {
        updatedCustomers[existingCustomerIdx] = {
          ...updatedCustomers[existingCustomerIdx],
          totalOrders: updatedCustomers[existingCustomerIdx].totalOrders + 1,
          totalSpent: updatedCustomers[existingCustomerIdx].totalSpent + newOrder.booksTotal,
          address: newOrder.customerAddress || updatedCustomers[existingCustomerIdx].address,
          city: newOrder.city || updatedCustomers[existingCustomerIdx].city,
        };
      } else {
        updatedCustomers.push({
          id: 'cust_' + Date.now(),
          name: newOrder.customerName,
          phone: newOrder.customerPhone,
          address: newOrder.customerAddress,
          city: newOrder.city,
          defaultShippingFee: newOrder.shippingFee,
          totalOrders: 1,
          totalSpent: newOrder.booksTotal,
          createdAt: new Date().toISOString(),
        });
      }

      return {
        ...prev,
        orders: [newOrder, ...prev.orders],
        products: updatedProducts,
        customers: updatedCustomers,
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
      customerAddress: resAddress.trim(),
      city: resCity,
      deliveryFee: resDeliveryFee,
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

    // Deduct stock for reserved books and save customer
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

      const updatedCustomers = [...(prev.customers || [])];
      const existingCustomerIdx = updatedCustomers.findIndex(c => c.phone === newReservation.customerPhone);
      if (existingCustomerIdx >= 0) {
        updatedCustomers[existingCustomerIdx] = {
          ...updatedCustomers[existingCustomerIdx],
          totalOrders: updatedCustomers[existingCustomerIdx].totalOrders + 1,
          totalSpent: updatedCustomers[existingCustomerIdx].totalSpent + newReservation.totalAmount,
          address: newReservation.customerAddress || updatedCustomers[existingCustomerIdx].address,
          city: newReservation.city || updatedCustomers[existingCustomerIdx].city,
        };
      } else {
        updatedCustomers.push({
          id: 'cust_' + Date.now(),
          name: newReservation.customerName,
          phone: newReservation.customerPhone,
          address: newReservation.customerAddress,
          city: newReservation.city,
          defaultShippingFee: newReservation.deliveryFee,
          totalOrders: 1,
          totalSpent: newReservation.totalAmount,
          createdAt: new Date().toISOString(),
        });
      }

      return {
        ...prev,
        reservations: [newReservation, ...prev.reservations],
        products: updatedProducts,
        accounts: updatedAccounts,
        customers: updatedCustomers,
      };
    });

    sound.playCheck(appState.settings.enableSounds);
    setIsReservationModalOpen(false);
    setCart([]);
    setPosCustomerName('');
    setPosCustomerPhone('');
    setResAddress('');
    setResDeliveryFee(0);
    alert(`تم تسجيل الحجز بنجاح برقم: ${reservationNumber}`);
  };

  // Convert Reservation to Instant POS Sale
  const handleConvertReservationToSale = (res: ERPReservation) => {
    const remainingToCollect = Math.max(0, res.totalAmount - res.depositAmount);
    if (confirm(`هل تريد تحويل حجز العميل «${res.customerName}» إلى فاتورة بيع نهائية وتحصيل المبلغ المتبقي (${formatMoney(remainingToCollect)})؟`)) {
      const invoiceNumber = `INV-2026-${String(erpState.sales.length + 1).padStart(3, '0')}`;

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
            const newSelling = Math.round(p.sellingPrice * multiplier);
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

  // Product Add / Edit Handler
  const handleSaveProduct = (product: ERPProduct) => {
    updateErpState((prev) => {
      const exists = prev.products.some((p) => p.id === product.id);
      let updatedProducts: ERPProduct[];
      if (exists) {
        updatedProducts = prev.products.map((p) => (p.id === product.id ? product : p));
      } else {
        updatedProducts = [product, ...prev.products];
      }
      return { ...prev, products: updatedProducts };
    });
    sound.playCompleteChord(appState.settings.enableSounds);
    triggerConfetti();
  };

  // Delete Product to Trash
  const handleDeleteProduct = (productId: string) => {
    const prod = erpState.products.find((p) => p.id === productId);
    if (!prod) return;
    if (confirm(`هل أنت متأكد من حذف الصنف «${prod.title}»؟`)) {
      updateErpState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== productId),
      }));
      sound.playClick(appState.settings.enableSounds);
    }
  };

  // Quick Stock Adjustment (+ / - 1 or custom)
  const handleAdjustStock = (productId: string, delta: number) => {
    updateErpState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, stockQuantity: Math.max(0, p.stockQuantity + delta) } : p
      ),
    }));
    sound.playClick(appState.settings.enableSounds);
  };

  // ============================================================================
  // BULK PURCHASE INVOICE HANDLER
  // ============================================================================
  const handleCompleteBulkPurchase = (
    items: BulkPurchaseItem[],
    purchaseData: {
      supplierId: string;
      supplierName: string;
      paidAmount: number;
      paymentMethod: 'cash' | 'bank_transfer' | 'card' | 'deferred';
      accountId: string;
      notes: string;
    }
  ) => {
    const totalCost = items.reduce((sum, item) => sum + item.costPrice * item.quantity, 0);
    const remainingBalance = Math.max(0, totalCost - purchaseData.paidAmount);

    const invoiceId = `pinv_${Date.now()}`;
    const invoiceNumber = `PINV-2026-${String(erpState.purchaseInvoices.length + 1).padStart(3, '0')}`;

    const newProducts: ERPProduct[] = [];
    const invoiceItems = items.map((item, idx) => {
      const productId = `prod_${Date.now()}_${idx}`;
      newProducts.push({
        id: productId,
        type: item.productType,
        title: item.title,
        category: item.category,
        barcode: item.barcode,
        author: item.author,
        publisher: item.publisher,
        costPrice: item.costPrice,
        sellingPrice: item.sellingPrice,
        stockQuantity: item.quantity,
        minStockAlert: 2,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      return {
        productId,
        productTitle: item.title,
        quantity: item.quantity,
        unitCostPrice: item.costPrice,
        suggestedSellingPrice: item.sellingPrice,
        total: item.costPrice * item.quantity,
      };
    });

    const newInvoice: ERPPurchaseInvoice = {
      id: invoiceId,
      invoiceNumber,
      supplierId: purchaseData.supplierId,
      supplierName: purchaseData.supplierName,
      date: getTodayString(),
      items: invoiceItems,
      totalAmount: totalCost,
      paidAmount: purchaseData.paidAmount,
      remainingAmount: remainingBalance,
      status: purchaseData.paidAmount >= totalCost ? 'paid' : purchaseData.paidAmount > 0 ? 'partial' : 'unpaid',
      paymentMethod: purchaseData.paymentMethod,
      accountId: purchaseData.accountId,
      notes: purchaseData.notes,
      createdAt: new Date().toISOString(),
    };

    updateErpState((prev) => {
      const updatedProducts = [...newProducts, ...prev.products];
      const updatedInvoices = [newInvoice, ...prev.purchaseInvoices];
      
      let updatedSuppliers = [...prev.suppliers];
      if (remainingBalance > 0 && purchaseData.supplierId) {
        updatedSuppliers = updatedSuppliers.map((sup) =>
          sup.id === purchaseData.supplierId
            ? { ...sup, balanceAmount: (sup.balanceAmount || 0) + remainingBalance }
            : sup
        );
      }

      let updatedAccounts = [...prev.accounts];
      if (purchaseData.paidAmount > 0) {
        updatedAccounts = updatedAccounts.map((acc) =>
          acc.id === purchaseData.accountId
            ? { ...acc, currentBalance: acc.currentBalance - purchaseData.paidAmount }
            : acc
        );
      }

      return {
        ...prev,
        products: updatedProducts,
        purchaseInvoices: updatedInvoices,
        suppliers: updatedSuppliers,
        accounts: updatedAccounts,
      };
    });

    setIsBulkPurchaseModalOpen(false);
    sound.playCompleteChord(appState.settings.enableSounds);
    triggerConfetti();
  };

  // Complete Quick Purchase Flow
  const handleCompleteQuickPurchase = (
    newProduct: ERPProduct,
    purchaseData: {
      quantity: number;
      unitCostPrice: number;
      suggestedSellingPrice: number;
      supplierId: string;
      supplierName: string;
      paidAmount: number;
      paymentMethod: 'cash' | 'bank_transfer' | 'card' | 'deferred';
      accountId: string;
      notes?: string;
    }
  ) => {
    const totalCost = purchaseData.quantity * purchaseData.unitCostPrice;
    const remainingBalance = Math.max(0, totalCost - purchaseData.paidAmount);

    const newInvoice: ERPPurchaseInvoice = {
      id: `pinv_${Date.now()}`,
      invoiceNumber: `PINV-2026-${String(erpState.purchaseInvoices.length + 1).padStart(3, '0')}`,
      supplierId: purchaseData.supplierId,
      supplierName: purchaseData.supplierName,
      date: getTodayString(),
      items: [
        {
          productId: newProduct.id,
          productTitle: newProduct.title,
          quantity: purchaseData.quantity,
          unitCostPrice: purchaseData.unitCostPrice,
          suggestedSellingPrice: purchaseData.suggestedSellingPrice,
          total: totalCost,
        },
      ],
      totalAmount: totalCost,
      paidAmount: purchaseData.paidAmount,
      remainingAmount: remainingBalance,
      paymentMethod: purchaseData.paymentMethod,
      accountId: purchaseData.accountId,
      status: purchaseData.paidAmount >= totalCost ? 'paid' : purchaseData.paidAmount > 0 ? 'partial' : 'unpaid',
      notes: purchaseData.notes,
      createdAt: new Date().toISOString(),
    };

    updateErpState((prev) => {
      // 1. Add / Update product in inventory
      const existingProductIdx = prev.products.findIndex((p) => p.id === newProduct.id);
      let updatedProducts = [...prev.products];
      if (existingProductIdx > -1) {
        const existing = updatedProducts[existingProductIdx];
        updatedProducts[existingProductIdx] = {
          ...existing,
          stockQuantity: existing.stockQuantity + purchaseData.quantity,
          costPrice: purchaseData.unitCostPrice,
          sellingPrice: purchaseData.suggestedSellingPrice,
          updatedAt: new Date().toISOString(),
        };
      } else {
        updatedProducts = [newProduct, ...updatedProducts];
      }

      // 2. Deduct paid amount from account
      const updatedAccounts = prev.accounts.map((acc) => {
        if (acc.id === purchaseData.accountId && purchaseData.paidAmount > 0) {
          return { ...acc, balance: Math.max(0, acc.balance - purchaseData.paidAmount) };
        }
        return acc;
      });

      // 3. Update supplier balance if exists
      const updatedSuppliers = prev.suppliers.map((s) => {
        if (s.id === purchaseData.supplierId) {
          return {
            ...s,
            totalPurchases: s.totalPurchases + totalCost,
            outstandingBalance: s.outstandingBalance + remainingBalance,
          };
        }
        return s;
      });

      return {
        ...prev,
        products: updatedProducts,
        purchaseInvoices: [newInvoice, ...prev.purchaseInvoices],
        accounts: updatedAccounts,
        suppliers: updatedSuppliers,
      };
    });

    sound.playCompleteChord(appState.settings.enableSounds);
    triggerConfetti();
  };

  // Supplier Add / Edit Handler
  const handleSaveSupplier = (supplier: ERPSupplier) => {
    updateErpState((prev) => {
      const exists = prev.suppliers.some((s) => s.id === supplier.id);
      let updatedSuppliers: ERPSupplier[];
      if (exists) {
        updatedSuppliers = prev.suppliers.map((s) => (s.id === supplier.id ? supplier : s));
      } else {
        updatedSuppliers = [supplier, ...prev.suppliers];
      }
      return { ...prev, suppliers: updatedSuppliers };
    });
    sound.playCompleteChord(appState.settings.enableSounds);
    triggerConfetti();
  };

  // Expense Add Handler
  const handleSaveExpense = (expense: ERPExpense) => {
    updateErpState((prev) => {
      const updatedAccounts = prev.accounts.map((acc) => {
        if (acc.id === expense.accountId) {
          return { ...acc, balance: Math.max(0, acc.balance - expense.amount) };
        }
        return acc;
      });

      return {
        ...prev,
        expenses: [expense, ...prev.expenses],
        accounts: updatedAccounts,
      };
    });
    sound.playCompleteChord(appState.settings.enableSounds);
    triggerConfetti();
  };

  // Delete Expense
  const handleDeleteExpense = (expenseId: string) => {
    if (confirm('هل أنت متأكد من حذف هذا المصروف؟ (ملاحظة: لن يتم تعديل رصيد الخزينة تلقائياً)')) {
      updateErpState((prev) => ({
        ...prev,
        expenses: prev.expenses.filter((e) => e.id !== expenseId),
      }));
      sound.playClick(appState.settings.enableSounds);
    }
  };

  // ============================================================================
  // DATABASE BACKUP & MONTHLY EXPORT
  // ============================================================================
  const handleBackupAndClearStorage = () => {
    if (!erpState.sales.length && !erpState.products.length) {
      alert('لا توجد بيانات محفوظة لتفريغها.');
      return;
    }

    const stateJson = JSON.stringify(erpState);
    const blob = new Blob([stateJson], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const currentDate = new Date().toISOString().slice(0, 10);
    
    link.href = url;
    link.setAttribute('download', `نسخة_احتياطية_النظام_${currentDate}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // التأكيد قبل مسح الذاكرة المحلية
    setTimeout(() => {
      const confirmClear = window.confirm('تم تحميل النسخة الاحتياطية بنجاح. هل تريد تفريغ الذاكرة المحلية (قاعدة البيانات) الآن؟ هذه العملية لا يمكن التراجع عنها.');
      if (confirmClear) {
        localStorage.removeItem('sooq_alketab_erp_2026_v2'); 
        alert('تم تفريغ الذاكرة بنجاح مع الحفاظ على ملفك المحفوظ!');
        window.location.reload();
      }
    }, 1000);
  };

  const handleExportMonthlySalesCSV = (targetYearMonth: string) => {
    const monthlySales = erpState.sales.filter(inv => inv.createdAt.startsWith(targetYearMonth));

    if (monthlySales.length === 0) {
      alert('لا توجد مبيعات مسجلة لهذا الشهر.');
      return;
    }

    // إضافة ترميز الخط العربي لبرنامج Excel (BOM)
    let csvContent = "\uFEFFرقم الفاتورة,التاريخ,اسم العميل,رقم الجوال,المبلغ الإجمالي,حالة الدفع,صافي الربح\n";

    monthlySales.forEach(inv => {
      const dateOnly = inv.createdAt.slice(0, 10);
      const name = inv.customerName || 'عميل نقدي';
      const phone = inv.customerPhone || '-';
      const method = inv.paymentMethod === 'cash' ? 'كاش' : 'حوالة';
      csvContent += `"${inv.invoiceNumber}","${dateOnly}","${name}","${phone}","${inv.finalTotal}","${method}","${inv.netProfit}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', `تقرير_مبيعات_${targetYearMonth}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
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
      <div className="p-6 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-xs space-y-4 no-print">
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
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 font-mono font-bold">
                  2026 Enterprise Edition
                </span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  الموقع مجاني 100%
                </span>
              </div>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                إدارة المبيعات، المخزون والكتب، المشتريات والموردين، الطلبات والشحن، الحجوزات، والمالية بسرية تامة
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
            { id: 'inventory', label: 'المخزون والكتب', icon: Package, badge: erpState.products.length },
            { id: 'purchases', label: 'المشتريات والموردين', icon: FileSpreadsheet, adminOnly: true, badge: erpState.purchaseInvoices.length },
            { id: 'expenses', label: 'المصروفات والخزائن', icon: CreditCard, adminOnly: true, badge: erpState.expenses.length },
            { id: 'orders', label: 'الطلبات والشحن', icon: Truck, badge: erpState.orders.length },
            { id: 'reservations', label: 'الحجوزات', icon: BookmarkCheck, badge: erpState.reservations.filter((r) => r.status === 'active').length },
            { id: 'requested', label: 'الكتب المطلوبة', icon: FileQuestion, badge: erpState.requestedBooks.length },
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
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                      isActive ? 'bg-[var(--olive-dark)] text-white' : 'bg-[var(--paper-2)] text-[var(--ink)]'
                    }`}
                  >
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
                <div className="flex flex-col sm:flex-row gap-2 items-center justify-between">
                  <div className="relative flex-1 w-full">
                    <Search className="w-4 h-4 absolute right-3.5 top-3 text-[var(--ink-muted)]" />
                    <input
                      type="text"
                      value={posSearch}
                      onChange={(e) => setPosSearch(e.target.value)}
                      placeholder="ابحث باسم الكتاب، المؤلف، الباركود، أو الـ ISBN..."
                      className="w-full pr-10 pl-4 py-2.5 rounded-2xl bg-[var(--paper)] border border-[var(--paper-border)] text-xs text-[var(--ink)] placeholder-[var(--ink-faint)] focus:outline-none focus:border-[var(--olive)]"
                    />
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <select
                      value={posCategoryFilter}
                      onChange={(e) => setPosCategoryFilter(e.target.value)}
                      className="px-3 py-2.5 rounded-2xl bg-[var(--paper)] border border-[var(--paper-border)] text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--olive)]"
                    >
                      <option value="all">جميع التصنيفات</option>
                      <option value="روايات وأدب">روايات وأدب</option>
                      <option value="تطوير ذات وإدارة">تطوير ذات وإدارة</option>
                      <option value="تاريخ وفلسفة">تاريخ وفلسفة</option>
                      <option value="شواحن وكابلات">شواحن وإكسسوارات</option>
                      <option value="دفاتر وأقلام">قرطاسية</option>
                      <option value="خدمات وشحن">خدمات</option>
                    </select>

                    <button
                      onClick={() => {
                        setEditingProduct(null);
                        setIsProductModalOpen(true);
                      }}
                      className="flex items-center gap-1.5 px-3 py-2.5 rounded-2xl bg-[var(--olive)] text-white text-xs font-bold hover:bg-[var(--olive-dark)] transition-all shadow-xs shrink-0"
                      title="إضافة صنف جديد"
                    >
                      <Plus className="w-4 h-4" />
                      <span className="hidden sm:inline">صنف جديد</span>
                    </button>
                  </div>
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
                              {formatMoney(p.sellingPrice)}
                            </span>
                          </div>
                          <p className="text-[11px] text-[var(--ink-muted)] mt-1">{p.author || p.brand || p.publisher || ''}</p>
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
                            {formatMoney(((item.product.sellingPrice - item.customDiscount) * item.quantity))}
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
                              value={item.customDiscount || ''}
                              onChange={(e) => handleUpdateCartDiscount(item.product.id, parseFloat(e.target.value) || 0)}
                              placeholder="0"
                              className="w-20 p-1 rounded-lg bg-[var(--paper)] border border-[var(--paper-border)] text-xs text-center font-mono focus:outline-none"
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
                    <span className="font-mono font-bold">{formatMoney(cartSubtotal)}</span>
                  </div>
                  {cartDiscounts > 0 && (
                    <div className="flex justify-between text-rose-600 font-bold">
                      <span>إجمالي الخصومات:</span>
                      <span className="font-mono">-{formatMoney(cartDiscounts)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-black text-[var(--ink)] pt-1 border-t border-[var(--paper-border)]">
                    <span>المبلغ النهائي المستحق:</span>
                    <span className="font-mono text-base text-[var(--olive)]">{formatMoney(cartTotal)}</span>
                  </div>
                  {isAdmin && (
                    <div className="flex justify-between text-[11px] text-emerald-700 font-bold pt-1">
                      <span>صافي الربح المتوقع:</span>
                      <span className="font-mono">+{formatMoney(cartNetProfit)}</span>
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
          MODULE 2: INVENTORY & BOOK CATALOG (إدارة المخزون والكتب)
          ========================================================================= */}
      {activeModule === 'inventory' && (
        <div className="p-6 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-xs space-y-5">
          <HelpGuideBanner
            id="erp_inventory_guide"
            title="دليل إدارة المخزون والمطبوعات (Inventory Guide)"
            summary="إضافة وتعديل بيانات الكتب والإكسسوارات، مراقبة النواقص، تسعير المنتجات، والتحكم الفوري بالأسعار."
            defaultOpen={false}
            steps={[
              {
                title: 'إضافة كتاب أو صنف جديد',
                desc: 'استخدم زر "+ إضافة كتاب / صنف جديد" لإدخال كافة تفاصيل النشر، الأسعار، الباركود، والكميات.',
              },
              {
                title: 'الشراء السريع وتحديث المستودع',
                desc: 'استخدم "شراء سريع للمخزن" لإنشاء فاتورة مشتريات وتحديث رصيد الصنف والخزينة آلياً.',
              },
              {
                title: 'التسعير الجماعي وتنبيهات النواقص',
                desc: 'يمكن تعديل أسعار تصنيف محدد بنسبة مئوية ومتابعة الأصناف المنخفضة (برتقالي) أو النافذة (أحمر).',
              },
            ]}
          />

          {/* Action & Filter Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[var(--ink)] font-serif-arabic">
                  إدارة المخزون وفهرس الكتب (Inventory & Catalog)
                </h2>
                <Tooltip content="دليل مستودع الكتب والقرطاسية وحساب رأس المال ومراقبة النواقص">
                  <span className="p-1 text-slate-400 hover:text-[var(--olive)] cursor-pointer">
                    <Package className="w-4 h-4" />
                  </span>
                </Tooltip>
              </div>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                إجمالي الأصناف المسجلة: {erpState.products.length} صنف | المعروض حالياً: {filteredInventoryProducts.length}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setIsProductModalOpen(true);
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white text-xs font-bold shadow transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>+ إضافة كتاب / صنف جديد</span>
              </button>

              <button
                onClick={() => setIsQuickPurchaseModalOpen(true)}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[var(--paper-2)] hover:bg-[var(--paper-border)] text-[var(--ink)] text-xs font-bold border border-[var(--paper-border)] transition-all"
              >
                <PackagePlus className="w-4 h-4 text-[var(--olive)]" />
                <span>شراء سريع للمخزن</span>
              </button>
              <button
                onClick={() => setIsBulkPurchaseModalOpen(true)}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[var(--paper-2)] hover:bg-[var(--paper-border)] text-[var(--ink)] text-xs font-bold border border-[var(--paper-border)] transition-all"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>استيراد فاتورة (متعددة)</span>
              </button>

              {isAdmin && (
                <button
                  onClick={() => setIsBatchPriceModalOpen(true)}
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[var(--copper)] hover:opacity-90 text-white text-xs font-bold shadow transition-all"
                >
                  <Sliders className="w-4 h-4" />
                  <span>تعديل الأسعار الجماعي (%)</span>
                </button>
              )}
            </div>
          </div>

          {/* Search and Filters Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 p-3 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)]">
            <div className="relative">
              <Search className="w-4 h-4 absolute right-3 top-3 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={inventorySearch}
                onChange={(e) => setInventorySearch(e.target.value)}
                placeholder="بحث بالاسم، المؤلف، الباركود..."
                className="w-full pr-9 pl-3 py-2 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] text-xs focus:outline-none focus:border-[var(--olive)]"
              />
            </div>

            <select
              value={inventoryTypeFilter}
              onChange={(e) => setInventoryTypeFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] text-xs focus:outline-none focus:border-[var(--olive)]"
            >
              <option value="all">كافة الأنواع (كتب، أجهزة، قرطاسية)</option>
              <option value="book">كتب ومطبوعات فقط</option>
              <option value="accessory">إكسسوارات وأجهزة فقط</option>
              <option value="stationery">قرطاسية ومستلزمات</option>
              <option value="service">خدمات وشحن</option>
            </select>

            <select
              value={inventoryCategoryFilter}
              onChange={(e) => setInventoryCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] text-xs focus:outline-none focus:border-[var(--olive)]"
            >
              <option value="all">كافة التصنيفات الفرعية</option>
              <option value="روايات وأدب">روايات وأدب</option>
              <option value="تطوير ذات وإدارة">تطوير ذات وإدارة</option>
              <option value="تاريخ وفلسفة">تاريخ وفلسفة</option>
              <option value="علوم وتكنولوجيا">علوم وتكنولوجيا</option>
              <option value="شواحن وكابلات">شواحن وكابلات</option>
              <option value="دفاتر وأقلام">دفاتر وأقلام</option>
            </select>

            <select
              value={inventoryStockFilter}
              onChange={(e) => setInventoryStockFilter(e.target.value as any)}
              className="px-3 py-2 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] text-xs focus:outline-none focus:border-[var(--olive)]"
            >
              <option value="all">كافة حالات المخزون</option>
              <option value="available">متوفر في المستودع</option>
              <option value="low">منخفض (تحت حد التنبيه)</option>
              <option value="out">نافذ تماماً (رصيد 0)</option>
            </select>
          </div>

          {/* Products Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse">
              <thead>
                <tr className="border-b border-[var(--paper-border)] bg-[var(--paper-2)] text-[var(--ink)]">
                  <th className="p-3 font-bold">نوع الصنف</th>
                  <th className="p-3 font-bold">عنوان الكتاب / الصنف</th>
                  <th className="p-3 font-bold">التصنيف والناشر</th>
                  {isAdmin && <th className="p-3 font-bold">سعر التكلفة</th>}
                  <th className="p-3 font-bold">سعر البيع</th>
                  <th className="p-3 font-bold text-center">المخزون الحالي</th>
                  <th className="p-3 font-bold text-center">الحالة</th>
                  <th className="p-3 font-bold text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--paper-border)]">
                {filteredInventoryProducts.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-[var(--ink-muted)]">
                      لا توجد أصناف تطابق معايير البحث أو التصفية الحالية.
                    </td>
                  </tr>
                ) : (
                  filteredInventoryProducts.map((p) => {
                    const isLow = !p.isService && p.stockQuantity > 0 && p.stockQuantity <= p.minStockAlert;
                    const isOut = !p.isService && p.stockQuantity <= 0;

                    return (
                      <tr key={p.id} className="hover:bg-[var(--paper)] transition-colors">
                        <td className="p-3">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--paper-2)] border border-[var(--paper-border)] text-[11px] font-bold">
                            {p.type === 'book' ? (
                              <BookOpen className="w-3.5 h-3.5 text-[var(--olive)]" />
                            ) : p.type === 'accessory' ? (
                              <Headphones className="w-3.5 h-3.5 text-sky-600" />
                            ) : p.type === 'stationery' ? (
                              <Layers className="w-3.5 h-3.5 text-[var(--copper)]" />
                            ) : (
                              <Zap className="w-3.5 h-3.5 text-indigo-600" />
                            )}
                            <span>
                              {p.type === 'book'
                                ? 'كتاب'
                                : p.type === 'accessory'
                                ? 'إكسسوار'
                                : p.type === 'stationery'
                                ? 'قرطاسية'
                                : 'خدمة'}
                            </span>
                          </span>
                        </td>
                        <td className="p-3 font-bold text-[var(--ink)]">
                          {p.title}
                          <span className="block text-[10px] text-[var(--ink-muted)] font-normal">
                            {p.author ? `المؤلف: ${p.author}` : p.brand ? `الماركة: ${p.brand}` : ''}
                            {p.barcode ? ` • باركود: ${p.barcode}` : ''}
                          </span>
                        </td>
                        <td className="p-3 text-[var(--ink-muted)]">
                          <div>{getCategoryLabel(p.category)}</div>
                          {p.publisher && <div className="text-[10px] text-slate-400">دار: {p.publisher}</div>}
                        </td>
                        {isAdmin && (
                          <td className="p-3 font-mono font-bold text-slate-500">
                            {formatMoney(p.costPrice)}
                          </td>
                        )}
                        <td className="p-3 font-mono font-bold text-[var(--olive)]">
                          {formatMoney(p.sellingPrice)}
                        </td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {!p.isService && (
                              <button
                                onClick={() => handleAdjustStock(p.id, -1)}
                                className="w-5 h-5 rounded bg-[var(--paper-2)] hover:bg-[var(--paper-border)] font-bold text-xs"
                                title="إنقاص الكمية 1"
                              >
                                -
                              </button>
                            )}
                            <span className="font-mono font-bold text-xs min-w-[24px]">
                              {p.isService ? '∞' : p.stockQuantity}
                            </span>
                            {!p.isService && (
                              <button
                                onClick={() => handleAdjustStock(p.id, 1)}
                                className="w-5 h-5 rounded bg-[var(--paper-2)] hover:bg-[var(--paper-border)] font-bold text-xs"
                                title="زيادة الكمية 1"
                              >
                                +
                              </button>
                            )}
                          </div>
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
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => {
                                setEditingProduct(p);
                                setIsProductModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg bg-[var(--paper-2)] hover:bg-[var(--paper-border)] text-[var(--ink)] transition-colors"
                              title="تعديل بيانات الصنف"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 transition-colors"
                              title="حذف الصنف"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODULE 3: PURCHASES & SUPPLIERS (المشتريات وفواتير التوريد والموردين)
          ========================================================================= */}
      {activeModule === 'purchases' && isAdmin && (
        <div className="p-6 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-xs space-y-5">
          <HelpGuideBanner
            id="erp_purchases_guide"
            title="دليل المشتريات والموردين (Purchases & Suppliers Guide)"
            summary="إدارة فواتير الشراء من دور النشر والشركات، متابعة الدفعات المستحقة، وتسجيل الموردين المعتمدين."
            defaultOpen={false}
            steps={[
              {
                title: 'شراء أصناف جديدة',
                desc: 'استخدم زر "فاتورة شراء جديدة" لشراء كتب أو إكسسوارات مع تحديث المخزون والخزينة تلقائياً.',
              },
              {
                title: 'إدارة دور النشر والموردين',
                desc: 'سجل معلومات الاتصال بدور النشر، حساباتهم، وإجمالي المسحوبات والديون المستحقة لهم.',
              },
              {
                title: 'تتبع حالات السداد',
                desc: 'يصنف النظام فواتير التوريد إلى (مدفوعة كلياً، مدفوعة جزئياً، أو آجلة بانتظار السداد).',
              },
            ]}
          />

          {/* Top Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-1">
              <span className="text-xs text-[var(--ink-muted)] font-bold">إجمالي فواتير المشتريات</span>
              <div className="text-xl font-black font-mono text-[var(--ink)]">
                {formatMoney(erpState.purchaseInvoices.reduce((s, i) => s + i.totalAmount, 0))}
              </div>
              <span className="text-[10px] text-[var(--ink-muted)] block">{erpState.purchaseInvoices.length} فاتورة مسجلة</span>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-1">
              <span className="text-xs text-[var(--ink-muted)] font-bold">عدد دور النشر والموردين</span>
              <div className="text-xl font-black font-mono text-[var(--olive)]">{erpState.suppliers.length} مورد</div>
              <span className="text-[10px] text-[var(--ink-muted)] block">دور نشر وشركات تقنية</span>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-1">
              <span className="text-xs text-[var(--ink-muted)] font-bold">أرصدة الموردين المستحقة (الديون)</span>
              <div className="text-xl font-black font-mono text-rose-600">
                {formatMoney(erpState.suppliers.reduce((s, sup) => s + sup.outstandingBalance, 0))}
              </div>
              <span className="text-[10px] text-rose-500 block">مبالغ آجلة بانتظار السداد</span>
            </div>
          </div>

          {/* Sub Tab Switcher & Action Buttons */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[var(--paper-border)]">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPurchasesSubTab('invoices')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  purchasesSubTab === 'invoices'
                    ? 'bg-[var(--olive)] text-white shadow-xs'
                    : 'bg-[var(--paper-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                فواتير المشتريات والتوريد ({erpState.purchaseInvoices.length})
              </button>
              <button
                onClick={() => setPurchasesSubTab('suppliers')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  purchasesSubTab === 'suppliers'
                    ? 'bg-[var(--olive)] text-white shadow-xs'
                    : 'bg-[var(--paper-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                سجل الموردين ودور النشر ({erpState.suppliers.length})
              </button>
            </div>

            <div className="flex items-center gap-2">
              {purchasesSubTab === 'invoices' ? (
                <>
                  <button
                    onClick={() => setIsBulkPurchaseModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--paper-2)] text-[var(--ink)] text-xs font-bold border border-[var(--paper-border)] transition-all hover:bg-[var(--paper-border)]"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                    <span>فاتورة شاملة (Excel)</span>
                  </button>
                  <button
                    onClick={() => setIsQuickPurchaseModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--olive)] text-white text-xs font-bold shadow hover:opacity-95"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ فاتورة شراء سريعة</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    setEditingSupplier(null);
                    setIsSupplierModalOpen(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--olive)] text-white text-xs font-bold shadow hover:opacity-95"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ إضافة مورد / دار نشر</span>
                </button>
              )}
            </div>
          </div>

          {/* Invoices Sub-View */}
          {purchasesSubTab === 'invoices' && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right border-collapse">
                <thead>
                  <tr className="border-b border-[var(--paper-border)] bg-[var(--paper-2)] text-[var(--ink)]">
                    <th className="p-3 font-bold">رقم الفاتورة</th>
                    <th className="p-3 font-bold">المورد / دار النشر</th>
                    <th className="p-3 font-bold">الأصناف المشتراة</th>
                    <th className="p-3 font-bold">المبلغ الإجمالي</th>
                    <th className="p-3 font-bold">المدفوع</th>
                    <th className="p-3 font-bold">المتبقي</th>
                    <th className="p-3 font-bold text-center">الحالة</th>
                    <th className="p-3 font-bold">التاريخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--paper-border)]">
                  {erpState.purchaseInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-[var(--ink-muted)]">
                        لم يتم تسجيل فواتير مشتريات بعد. انقر على "+ فاتورة شراء وصنف جديد".
                      </td>
                    </tr>
                  ) : (
                    erpState.purchaseInvoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-[var(--paper)]">
                        <td className="p-3 font-mono font-bold text-[var(--olive)]">{inv.invoiceNumber}</td>
                        <td className="p-3 font-bold text-[var(--ink)]">{inv.supplierName}</td>
                        <td className="p-3">
                          {inv.items.map((it, idx) => (
                            <div key={idx} className="text-[11px]">
                              {it.productTitle} <span className="font-mono text-slate-400">({it.quantity} × {formatMoney(it.unitCostPrice)})</span>
                            </div>
                          ))}
                        </td>
                        <td className="p-3 font-mono font-bold text-[var(--ink)]">{formatMoney(inv.totalAmount)}</td>
                        <td className="p-3 font-mono font-bold text-emerald-700">{formatMoney(inv.paidAmount)}</td>
                        <td className="p-3 font-mono font-bold text-rose-600">{formatMoney(inv.remainingAmount)}</td>
                        <td className="p-3 text-center">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              inv.status === 'paid'
                                ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                                : inv.status === 'partial'
                                ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                                : 'bg-rose-500/15 text-rose-800 dark:text-rose-300'
                            }`}
                          >
                            {inv.status === 'paid' ? 'مدفوعة بالكامل' : inv.status === 'partial' ? 'مدفوعة جزئياً' : 'آجلة'}
                          </span>
                        </td>
                        <td className="p-3 text-[11px] text-[var(--ink-muted)]">
                          {new Date(inv.createdAt).toLocaleDateString('ar-EG')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Suppliers Sub-View */}
          {purchasesSubTab === 'suppliers' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {erpState.suppliers.map((sup) => (
                <div
                  key={sup.id}
                  className="p-4 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-[var(--ink)]">{sup.name}</h4>
                      <span className="text-[10px] text-[var(--ink-muted)] block">{sup.categoryType}</span>
                    </div>
                    <button
                      onClick={() => {
                        setEditingSupplier(sup);
                        setIsSupplierModalOpen(true);
                      }}
                      className="p-1 text-[var(--ink-light)] hover:text-[var(--ink)]"
                      title="تعديل المورد"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-1 text-[11px] text-[var(--ink-muted)] py-2 border-y border-[var(--paper-border)]">
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[var(--olive)]" />
                      <span>المسؤول: {sup.contactPerson}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono">
                      <Phone className="w-3.5 h-3.5 text-[var(--olive)]" />
                      <span>{sup.phone}</span>
                    </div>
                    {sup.address && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[var(--olive)]" />
                        <span>{sup.address}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between text-xs pt-1">
                    <span>إجمالي المشتريات: <b className="font-mono">{formatMoney(sup.totalPurchases)}</b></span>
                    <span>الرصيد المتبقي: <b className="font-mono text-rose-600">{formatMoney(sup.outstandingBalance)}</b></span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          MODULE 4: EXPENSES & VAULTS (المصروفات والخزائن)
          ========================================================================= */}
      {activeModule === 'expenses' && isAdmin && (
        <div className="p-6 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-xs space-y-5">
          <HelpGuideBanner
            id="erp_expenses_guide"
            title="دليل المصروفات التشغيلية والخزائن (Expenses Guide)"
            summary="تسجيل كافة مصاريف المتجر (إيجار، رواتب، كهرباء، شحن) مع خصمها التلقائي من الخزينة لحساب صافي الربح."
            defaultOpen={false}
            steps={[
              {
                title: 'تسجيل مصروف جديد',
                desc: 'انقر على "+ تسجيل مصروف جديد" وحدد الفئة والمبلغ والخزينة المخصوم منها الإيصال.',
              },
              {
                title: 'تأثير المصروف على الأرباح',
                desc: 'تُخصم المصروفات فوراً من الأرباح الإجمالية لتظهر الأرباح الصافية الحقيقية في لوحة التحكم.',
              },
              {
                title: 'مراقبة أرصدة الخزائن',
                desc: 'يمكنك الاطلاع الدائم على رصيد الخزينة النقدية (الكاش) والحساب البنكي للتأكد من السيولة.',
              },
            ]}
          />

          {/* Vaults & Expenses Metric Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-1">
              <span className="text-xs text-[var(--ink-muted)] font-bold">إجمالي المصروفات المسجلة</span>
              <div className="text-xl font-black font-mono text-rose-600">{formatMoney(totalExpensesAll)}</div>
              <span className="text-[10px] text-[var(--ink-muted)] block">{erpState.expenses.length} عملية صرف</span>
            </div>

            {erpState.accounts.map((acc) => (
              <div key={acc.id} className="p-4 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-1">
                <span className="text-xs text-[var(--ink-muted)] font-bold">رصيد {acc.nameAr}</span>
                <div className="text-xl font-black font-mono text-[var(--olive)]">{formatMoney(acc.balance)}</div>
                <span className="text-[10px] text-[var(--ink-muted)] block font-mono">{acc.accountNumber || 'خزينة المتجر'}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[var(--paper-border)]">
            <h3 className="text-sm font-bold text-[var(--ink)] font-serif-arabic">
              سجل المصروفات التشغيلية (Operating Expenses Log)
            </h3>
            <button
              onClick={() => setIsExpenseModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--olive)] text-white text-xs font-bold shadow hover:opacity-95"
            >
              <Plus className="w-4 h-4" />
              <span>+ تسجيل مصروف جديد</span>
            </button>
          </div>

          {/* Expenses Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse">
              <thead>
                <tr className="border-b border-[var(--paper-border)] bg-[var(--paper-2)] text-[var(--ink)]">
                  <th className="p-3 font-bold">تاريخ الصرف</th>
                  <th className="p-3 font-bold">بيان المصروف</th>
                  <th className="p-3 font-bold">فئة المصروف</th>
                  <th className="p-3 font-bold">المبلغ المخصوم</th>
                  <th className="p-3 font-bold">الخزينة المخصوم منها</th>
                  <th className="p-3 font-bold">رقم الإيصال</th>
                  <th className="p-3 font-bold text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--paper-border)]">
                {erpState.expenses.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-[var(--ink-muted)]">
                      لا توجد مصروفات مسجلة بعد.
                    </td>
                  </tr>
                ) : (
                  erpState.expenses.map((exp) => (
                    <tr key={exp.id} className="hover:bg-[var(--paper)]">
                      <td className="p-3 font-mono text-[var(--ink-muted)]">{exp.date}</td>
                      <td className="p-3 font-bold text-[var(--ink)]">
                        {exp.title}
                        {exp.notes && <span className="block text-[10px] text-[var(--ink-muted)] font-normal">{exp.notes}</span>}
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-full bg-[var(--paper-2)] border border-[var(--paper-border)] font-bold text-[10px]">
                          {exp.category === 'rent'
                            ? 'إيجار'
                            : exp.category === 'salaries'
                            ? 'رواتب'
                            : exp.category === 'electricity_utilities'
                            ? 'كهرباء ومرافق'
                            : exp.category === 'shipping_logistics'
                            ? 'شحن ولوجستيات'
                            : exp.category === 'stationery_packaging'
                            ? 'تغليف وقرطاسية'
                            : exp.category === 'marketing_ads'
                            ? 'تسويق'
                            : 'أخرى'}
                        </span>
                      </td>
                      <td className="p-3 font-mono font-bold text-rose-600">{formatMoney(exp.amount)}</td>
                      <td className="p-3 text-[var(--ink-muted)]">
                        {exp.accountId === 'cash_vault' ? 'خزينة الكاشير (كاش)' : 'الحساب البنكي'}
                      </td>
                      <td className="p-3 font-mono text-[var(--ink-muted)]">{exp.receiptNumber || '-'}</td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => handleDeleteExpense(exp.id)}
                          className="p-1 text-rose-600 hover:bg-rose-500/10 rounded-lg transition-colors"
                          title="حذف المصروف"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODULE 5: ORDERS & SHIPPING MANAGEMENT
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
                      {formatMoney(ord.totalWithShipping)}
                      <span className="text-[10px] text-[var(--ink-muted)] block">شحن: {formatMoney(ord.shippingFee)}</span>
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
          MODULE 6: RESERVATIONS (الحجوزات والتحويل لبيع فوري)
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
                      <span className="font-mono font-bold">{formatMoney(i.unitPrice * i.quantity)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between text-xs">
                  <span>المبلغ الإجمالي: <b className="font-mono">{formatMoney(res.totalAmount)}</b></span>
                  <span>الدفعة المقدمة: <b className="font-mono text-emerald-700">{formatMoney(res.depositAmount)}</b></span>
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
          MODULE 7: REQUESTED BOOKS (دفتر الكتب المطلوبة)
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
          MODULE 8: FINANCIAL DASHBOARD & ANALYTICS (Admin Only)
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
              <div className="text-2xl font-black font-mono text-[var(--ink)]">{formatMoney(netSalesToday)}</div>
              <span className="text-[10px] text-emerald-700 font-bold block">ربح اليوم الصافي: +{formatMoney(netProfitToday)}</span>
            </div>

            <div className="p-5 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] space-y-2">
              <span className="text-xs text-[var(--ink-muted)] font-bold">رأس المال في المخزن (Total Capital)</span>
              <div className="text-2xl font-black font-mono text-[var(--olive)]">{formatMoney(totalCapitalInStock)}</div>
              <span className="text-[10px] text-[var(--ink-muted)] block">قيمة شراء البضاعة المتواجدة حالياً</span>
            </div>

            <div className="p-5 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] space-y-2">
              <span className="text-xs text-[var(--ink-muted)] font-bold">صافي الأرباح المحققة بعد المصاريف</span>
              <div className="text-2xl font-black font-mono text-emerald-700">{formatMoney(netProfitFinal)}</div>
              <span className="text-[10px] text-rose-600 block">إجمالي المصروفات: -{formatMoney(totalExpensesAll)}</span>
            </div>

            <div className="p-5 rounded-3xl bg-gradient-to-tr from-[var(--olive-dark)] to-[var(--olive)] text-white space-y-2 shadow-lg shadow-[var(--olive)]/20">
              <span className="text-xs text-amber-200 font-bold">إجمالي الكل (Grand Total)</span>
              <div className="text-2xl font-black font-mono text-white">{formatMoney(grandTotalValue)}</div>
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
                  <div className="text-lg font-black font-mono text-[var(--olive)]">{formatMoney(acc.balance)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* System Management & Monthly Exports */}
          <div className="p-6 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-xs space-y-4 no-print">
            <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
              <Database className="w-4 h-4 text-rose-600" />
              <span>إدارة النظام والنسخ الاحتياطي</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 flex flex-col gap-3">
                <div className="text-sm font-bold text-rose-800 dark:text-rose-400">تفريغ آمن للذاكرة المحلية (Backup & Reset)</div>
                <p className="text-xs text-rose-700/80 dark:text-rose-500/80">
                  يقوم بتحميل نسخة كاملة (JSON) من جميع بيانات النظام ثم تفريغ السجل استعداداً لشهر أو عام جديد.
                </p>
                <button
                  onClick={handleBackupAndClearStorage}
                  className="mt-auto flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-600/20 transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>تصدير النسخة الاحتياطية وتفريغ النظام</span>
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/30 flex flex-col gap-3">
                <div className="text-sm font-bold text-blue-800 dark:text-blue-400">تصدير مبيعات الشهر (Excel/CSV)</div>
                <p className="text-xs text-blue-700/80 dark:text-blue-500/80">
                  تحميل تقرير مبسط ومصفى يحتوي على الفواتير والأرباح بصيغة قابلة للفتح بواسطة إكسل.
                </p>
                <div className="mt-auto flex items-center gap-2">
                  <input 
                    type="month" 
                    id="exportMonthPicker"
                    defaultValue={new Date().toISOString().slice(0, 7)}
                    className="flex-1 p-2.5 rounded-xl bg-white dark:bg-[var(--paper)] border border-blue-200 dark:border-blue-900/30 text-xs font-mono focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      const monthInput = document.getElementById('exportMonthPicker') as HTMLInputElement;
                      if (monthInput) handleExportMonthlySalesCSV(monthInput.value);
                    }}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/20 transition-all"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>تصدير CSV</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="pt-2">
              <button
                onClick={() => window.print()}
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[var(--paper-2)] hover:bg-[var(--paper-border)] text-[var(--ink)] font-bold text-xs transition-all border border-[var(--paper-border)]"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة التقارير (تصدير كملف PDF)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          PRODUCT ADD / EDIT MODAL
          ========================================================================= */}
      {isProductModalOpen && (
        <ProductModal
          isOpen={isProductModalOpen}
          onClose={() => {
            setIsProductModalOpen(false);
            setEditingProduct(null);
          }}
          editingProduct={editingProduct}
          suppliers={erpState.suppliers}
          onSaveProduct={handleSaveProduct}
          isAdmin={isAdmin}
        />
      )}

      {/* =========================================================================
          QUICK PURCHASE MODAL
          ========================================================================= */}
      {isQuickPurchaseModalOpen && (
        <QuickPurchaseProductModal
          isOpen={isQuickPurchaseModalOpen}
          onClose={() => setIsQuickPurchaseModalOpen(false)}
          suppliers={erpState.suppliers}
          onCompletePurchase={handleCompleteQuickPurchase}
        />
      )}

      {/* =========================================================================
          BULK PURCHASE MODAL
          ========================================================================= */}
      {isBulkPurchaseModalOpen && (
        <BulkPurchaseInvoiceModal
          isOpen={isBulkPurchaseModalOpen}
          onClose={() => setIsBulkPurchaseModalOpen(false)}
          suppliers={erpState.suppliers}
          onCompleteBulkPurchase={handleCompleteBulkPurchase}
        />
      )}

      {/* =========================================================================
          REQUESTED BOOK MODAL
          ========================================================================= */}
      {isRequestBookModalOpen && (
        <RequestedBookModal
          isOpen={isRequestBookModalOpen}
          onClose={() => {
            setIsRequestBookModalOpen(false);
            setReqBookTitle('');
            setReqAuthor('');
          }}
          initialBookTitle={reqBookTitle}
          initialAuthor={reqAuthor}
          onSaveRequestedBook={(newReq) => {
            updateErpState((prev) => ({
              ...prev,
              requestedBooks: [newReq, ...prev.requestedBooks],
            }));
            sound.playCompleteChord(appState.settings.enableSounds);
            triggerConfetti();
          }}
        />
      )}

      {/* =========================================================================
          SUPPLIER ADD / EDIT MODAL
          ========================================================================= */}
      {isSupplierModalOpen && (
        <SupplierModal
          isOpen={isSupplierModalOpen}
          onClose={() => {
            setIsSupplierModalOpen(false);
            setEditingSupplier(null);
          }}
          editingSupplier={editingSupplier}
          onSaveSupplier={handleSaveSupplier}
        />
      )}

      {/* =========================================================================
          EXPENSE MODAL
          ========================================================================= */}
      {isExpenseModalOpen && (
        <ExpenseModal
          isOpen={isExpenseModalOpen}
          onClose={() => setIsExpenseModalOpen(false)}
          accounts={erpState.accounts}
          onSaveExpense={handleSaveExpense}
        />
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
                  <option value="increase">زيادة الأسعار (+) مواكبة لتغيرات السوق</option>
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
                  <option value="all">كافة الكتب والمنتجات في المتجر</option>
                  <option value="روايات وأدب">روايات وأدب</option>
                  <option value="تطوير ذات وإدارة">تطوير ذات وإدارة</option>
                  <option value="تاريخ وفلسفة">تاريخ وفلسفة</option>
                  <option value="شواحن وكابلات">شواحن وإكسسوارات</option>
                  <option value="دفاتر وأقلام">قرطاسية</option>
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
                  <label className="block font-bold mb-1">أجور الشحن والتوصيل (ل.س):</label>
                  <input
                    type="number"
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

      {/* =========================================================================
          RESERVATION MODAL
          ========================================================================= */}
      {isReservationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-[var(--paper-card)] border border-[var(--paper-border)] w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-4 text-[var(--ink)]">
            <h3 className="text-base font-bold font-serif-arabic flex items-center gap-2">
              <BookmarkCheck className="w-5 h-5 text-amber-600" />
              <span>تسجيل حجز كتب للعميل (Reservation)</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] space-y-1">
                <span className="text-[11px] text-[var(--ink-muted)]">إجمالي قيمة الكتب المحجوزة:</span>
                <div className="text-base font-black font-mono text-[var(--olive)]">{formatMoney(cartTotal)}</div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">الدفعة المقدمة / العربون (ل.س):</label>
                  <input
                    type="number"
                    min="0"
                    value={resDeposit}
                    onChange={(e) => setResDeposit(parseFloat(e.target.value) || 0)}
                    placeholder="0"
                    className="w-full p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] font-mono text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">تاريخ انتهاء صلاحية الحجز:</label>
                  <input
                    type="date"
                    value={resExpiryDate}
                    onChange={(e) => setResExpiryDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] font-mono text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">المدينة أو العنوان:</label>
                  <input
                    type="text"
                    value={resAddress}
                    onChange={(e) => setResAddress(e.target.value)}
                    placeholder="الحي، الشارع..."
                    className="w-full p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">أجور التوصيل (ل.س):</label>
                  <input
                    type="number"
                    min="0"
                    value={resDeliveryFee}
                    onChange={(e) => setResDeliveryFee(parseFloat(e.target.value) || 0)}
                    placeholder="0"
                    className="w-full p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] font-mono text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">ملاحظات الحجز:</label>
                <input
                  type="text"
                  value={resNotes}
                  onChange={(e) => setResNotes(e.target.value)}
                  placeholder="ملاحظات خاصة بموعد حضور العميل أو النسخة..."
                  className="w-full p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--paper-border)] text-xs focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsReservationModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[var(--paper-2)] hover:bg-[var(--paper-border)] font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={handleCreateReservation}
                  className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-md"
                >
                  تأكيد وتسجيل الحجز ➔
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          PRINT ONLY BATCH INVOICES & REPORT
          ========================================================================= */}
      <div className="print-only hidden">
        {activeModule === 'analytics' && (
          <div className="space-y-4 text-black bg-white p-8">
            <h1 className="text-2xl font-bold mb-6 text-center border-b pb-4">تقرير المبيعات والفواتير لشهر {new Date().toISOString().slice(0, 7)}</h1>
            
            {/* List of Invoices */}
            {erpState.sales
              .filter(s => s.createdAt.startsWith(new Date().toISOString().slice(0, 7)))
              .map(sale => (
                <div key={sale.id} className="invoice-card" style={{ pageBreakAfter: 'always', border: '1px solid #ddd', padding: '20px', marginBottom: '20px' }}>
                   <div className="flex justify-between items-center mb-4 border-b pb-4">
                     <div>
                       <h2 className="text-2xl font-black mb-1">مكتبة سوق الكتاب</h2>
                       <p className="text-sm text-gray-600">نسخة للطباعة والأرشيف</p>
                     </div>
                     <div className="text-left font-mono">
                       <p className="font-bold text-lg mb-1">{sale.invoiceNumber}</p>
                       <p className="text-sm">{new Date(sale.createdAt).toLocaleString('ar-EG', { dateStyle: 'long', timeStyle: 'short' })}</p>
                     </div>
                   </div>
                   
                   <div className="grid grid-cols-2 gap-4 mb-6 text-sm bg-gray-50 p-4 rounded-lg">
                     <div>
                       <p className="mb-1"><strong className="text-gray-600">العميل:</strong> <span className="font-bold">{sale.customerName || 'عميل نقدي'}</span></p>
                       <p><strong className="text-gray-600">الجوال:</strong> <span className="font-bold">{sale.customerPhone || '-'}</span></p>
                     </div>
                     <div className="text-left">
                       <p className="mb-1"><strong className="text-gray-600">طريقة الدفع:</strong> <span className="font-bold">{sale.paymentMethod === 'cash' ? 'كاش' : 'حوالة بنكية'}</span></p>
                       <p><strong className="text-gray-600">الكاشير:</strong> <span className="font-bold">{sale.cashierName}</span></p>
                     </div>
                   </div>

                   <table className="w-full text-sm mb-6">
                     <thead>
                       <tr className="border-b-2 border-gray-200">
                         <th className="text-right py-2">وصف الكتاب / المادة</th>
                         <th className="text-center py-2">الكمية</th>
                         <th className="text-left py-2">الإجمالي</th>
                       </tr>
                     </thead>
                     <tbody>
                       {sale.items.map((item, idx) => (
                         <tr key={idx} className="border-b border-gray-100">
                           <td className="py-3 font-bold">{item.productTitle}</td>
                           <td className="text-center py-3">{item.quantity}</td>
                           <td className="text-left py-3 font-mono font-bold">{item.total.toLocaleString()} ل.س</td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                   
                   <div className="flex justify-between items-center pt-4 border-t-2 border-gray-200">
                     <p className="text-lg font-bold">الإجمالي النهائي:</p>
                     <p className="text-2xl font-mono font-black">{sale.finalTotal.toLocaleString()} ل.س</p>
                   </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};
