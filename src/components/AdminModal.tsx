import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Shield,
  Plus,
  Trash2,
  Save,
  RotateCcw,
  Check,
  TrendingUp,
  MapPin,
  Lock,
  Unlock,
  Upload,
  DollarSign,
  Wallet,
  ImageIcon,
  Pencil,
  Tag,
  Ruler,
  RefreshCw,
  Megaphone,
  Search,
  Layers,
  Clock,
  Bookmark,
  PackageCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product, OrderCrmStatus, DeliveryType, Order } from '../types';
import { getVariantStockKey } from '../utils/variantHelpers';

export const AdminModal: React.FC = () => {
  const {
    isAdminModalOpen,
    setIsAdminModalOpen,
    isAdminAuthenticated,
    loginAdmin,
    logoutAdmin,
    settings,
    updateSettings,
    products,
    addProduct,
    updateProduct,
    updateProductPrice,
    updateProductStockUnits,
    deleteProduct,
    toggleProductStock,
    resetToDefaults,
    totalInventoryUnits,
    totalInventoryValuationUSD,
    financialRecords,
    addFinancialRecord,
    deleteFinancialRecord,
    totalIncomeUSD,
    totalExpensesUSD,
    netProfitUSD,
    incomeDivisasUSD,
    incomeBolivaresBs,
    incomeBolivaresEquivUSD,
    expensesDivisasUSD,
    expensesBolivaresBs,
    expensesBolivaresEquivUSD,
    categories,
    addCategory,
    deleteCategory,
    deliveryZones,
    addDeliveryZone,
    updateDeliveryZone,
    deleteDeliveryZone,
    orders,
    addManualOrder,
    updateOrder,
    deleteOrder,
    formatUSD,
    formatBs,
    exchangeRateBs,
    syncBcvRate,
  } = useStore();

  const [passwordInput, setPasswordInput] = useState('');
  const [activeTab, setActiveTab] = useState<'inventory' | 'product-form' | 'delivery-zones' | 'finances' | 'rates-banner' | 'orders'>('inventory');

  // Editing product prices inline
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [tempPriceValue, setTempPriceValue] = useState<number>(0);

  // Editing product stock units inline
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [tempStockValue, setTempStockValue] = useState<number>(0);

  // Editing delivery zones inline
  const [editingZoneId, setEditingZoneId] = useState<string | null>(null);
  const [tempZoneName, setTempZoneName] = useState<string>('');
  const [tempZoneCost, setTempZoneCost] = useState<number>(0);

  // New delivery zone form
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneCostUSD, setNewZoneCostUSD] = useState<number>(3);

  // New / Edit product form state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState(categories[0] || 'Ropa');
  const [prodPriceUSD, setProdPriceUSD] = useState<number>(35);
  const [prodPromoCashUSD, setProdPromoCashUSD] = useState<string>('');
  const [prodStockUnits, setProdStockUnits] = useState<number>(20);
  const [prodInStock, setProdInStock] = useState<boolean>(true);
  const [prodColors, setProdColors] = useState<string>('Negro, Blanco, Verde Moxie');
  const [prodSizingType, setProdSizingType] = useState<'clothing' | 'accessory_dimensions'>('clothing');
  const [prodSelectedSizes, setProdSelectedSizes] = useState<string[]>(['S', 'M', 'L', 'XL']);
  const [prodVariantStock, setProdVariantStock] = useState<Record<string, boolean>>({});
  const [prodWidthCm, setProdWidthCm] = useState<string>('');
  const [prodLengthCm, setProdLengthCm] = useState<string>('');
  const [prodSpecs, setProdSpecs] = useState<string>('100% Algodón Peinado 260 GSM\nCorte Boxy Streetwear\nCosturas reforzadas');
  const [prodImagesList, setProdImagesList] = useState<string[]>([]);
  const [prodImageInput, setProdImageInput] = useState('');

  // Rate and BCV sync state
  const [isSyncingBcv, setIsSyncingBcv] = useState(false);

  // Enhanced Finance Record Form (Divisas vs Bolívares & Lotes)
  const [finType, setFinType] = useState<'ingreso' | 'gasto'>('ingreso');
  const [finCurrency, setFinCurrency] = useState<'USD' | 'BS'>('USD');
  const [finDesc, setFinDesc] = useState('');
  const [finAmount, setFinAmount] = useState<number>(50);
  const [finCategory, setFinCategory] = useState('Ventas de Ropa');
  const [finBatchName, setFinBatchName] = useState('Drop 01');
  const [finDate, setFinDate] = useState(() =>
    new Date().toLocaleDateString('es-VE', { day: '2-digit', month: 'short', year: 'numeric' })
  );
  const [finFilter, setFinFilter] = useState<'all' | 'ingreso' | 'gasto' | 'USD' | 'BS'>('all');

  // Rate, banner & Weekly Dynamic Announcement form
  const [tempRate, setTempRate] = useState<number>(exchangeRateBs);
  const [tempBannerUrl, setTempBannerUrl] = useState<string>(settings.heroBannerImage || '');
  const [tempWhatsApp, setTempWhatsApp] = useState(settings.whatsappNumber);
  const [tempAnnouncementTitle, setTempAnnouncementTitle] = useState(
    settings.announcementTitle || 'AVISO DE LA SEMANA'
  );
  const [tempAnnouncement, setTempAnnouncement] = useState(settings.announcement || '');
  const [tempShowAnnouncement, setTempShowAnnouncement] = useState<boolean>(
    Boolean(settings.showAnnouncement)
  );

  // Orders CRM state
  const [crmSearch, setCrmSearch] = useState('');
  const [crmStatusFilter, setCrmStatusFilter] = useState<'all' | 'pendiente' | 'apartado' | 'entregado'>('all');
  const [showManualOrderForm, setShowManualOrderForm] = useState(false);
  const [crmClientName, setCrmClientName] = useState('');
  const [crmClientPhone, setCrmClientPhone] = useState('');
  const [crmOrderDate, setCrmOrderDate] = useState(() =>
    new Date().toLocaleDateString('es-VE', { day: '2-digit', month: 'short', year: 'numeric' })
  );
  const [crmProductName, setCrmProductName] = useState(products[0]?.name || '');
  const [crmColor, setCrmColor] = useState('Negro');
  const [crmSize, setCrmSize] = useState('M');
  const [crmQty, setCrmQty] = useState<number>(1);
  const [crmDeliveryType, setCrmDeliveryType] = useState<DeliveryType>('pickup');
  const [crmAddress, setCrmAddress] = useState('');
  const [crmPaymentMethod, setCrmPaymentMethod] = useState<'divisas_cash' | 'bolivares_bcv'>('divisas_cash');
  const [crmStatus, setCrmStatus] = useState<OrderCrmStatus>('pendiente');
  const [crmTotalUSD, setCrmTotalUSD] = useState<number>(48);
  const [crmDepositUSD, setCrmDepositUSD] = useState<number>(0);
  const [crmNotes, setCrmNotes] = useState('');
  const [editingDepositId, setEditingDepositId] = useState<string | null>(null);
  const [tempDepositValue, setTempDepositValue] = useState<number>(0);

  useEffect(() => {
    setTempRate(exchangeRateBs);
  }, [exchangeRateBs]);

  useEffect(() => {
    setTempAnnouncementTitle(settings.announcementTitle || 'AVISO DE LA SEMANA');
    setTempAnnouncement(settings.announcement || '');
    setTempShowAnnouncement(Boolean(settings.showAnnouncement));
  }, [settings.announcementTitle, settings.announcement, settings.showAnnouncement]);

  if (!isAdminModalOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginAdmin(passwordInput);
    setPasswordInput('');
  };

  const handleSavePrice = (id: string) => {
    updateProductPrice(id, tempPriceValue);
    setEditingPriceId(null);
  };

  const handleSaveStockUnits = (id: string) => {
    updateProductStockUnits(id, tempStockValue);
    setEditingStockId(null);
  };

  // Open Product Form in Edit Mode
  const startEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProdName(p.name);
    setProdCategory(p.category);
    setProdPriceUSD(p.priceUSD);
    setProdPromoCashUSD(p.promoCashUSD ? String(p.promoCashUSD) : '');
    setProdStockUnits(p.stockUnits ?? 0);
    setProdInStock(p.inStock);

    // Extract colors
    if (p.colors && p.colors.length > 0) {
      setProdColors(p.colors.join(', '));
    } else {
      const colorVar = p.variants?.find((v) => v.name.toLowerCase() === 'color');
      setProdColors(colorVar ? colorVar.options.join(', ') : 'Negro, Blanco');
    }

    // Sizing type & dimensions
    const isAccessory = p.sizingType === 'accessory_dimensions' || (p.widthCm !== undefined && p.lengthCm !== undefined);
    setProdSizingType(isAccessory ? 'accessory_dimensions' : 'clothing');
    setProdWidthCm(p.widthCm ? String(p.widthCm) : '');
    setProdLengthCm(p.lengthCm ? String(p.lengthCm) : '');

    // Variant stock map
    setProdVariantStock(p.variantStock || {});

    // Sizes
    const tallaVar = p.variants?.find((v) => v.name.toLowerCase() === 'talla');
    setProdSelectedSizes(tallaVar ? tallaVar.options : ['S', 'M', 'L', 'XL']);

    // Technical specs (manual)
    setProdSpecs(p.technicalSpecs ? p.technicalSpecs.join('\n') : '');

    // Images
    setProdImagesList(p.images || []);
    setProdImageInput('');

    setActiveTab('product-form');
  };

  // Open Product Form in Create Mode
  const startCreateProduct = () => {
    setEditingProductId(null);
    setProdName('');
    setProdCategory(categories[0] || 'Ropa');
    setProdPriceUSD(35);
    setProdPromoCashUSD('');
    setProdStockUnits(20);
    setProdInStock(true);
    setProdColors('Negro, Blanco, Verde Moxie');
    setProdSizingType('clothing');
    setProdSelectedSizes(['S', 'M', 'L', 'XL']);
    setProdVariantStock({});
    setProdWidthCm('');
    setProdLengthCm('');
    setProdSpecs('100% Algodón Peinado 260 GSM\nCorte Boxy Streetwear\nCosturas reforzadas');
    setProdImagesList([]);
    setProdImageInput('');
    setActiveTab('product-form');
  };

  const colorsArray = useMemo(() => {
    return prodColors
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
  }, [prodColors]);

  const currentCombinations = useMemo(() => {
    const list: { key: string; label: string; sub: string }[] = [];
    const colors = colorsArray.length > 0 ? colorsArray : ['Color Único'];

    if (prodSizingType === 'clothing') {
      const sizes = prodSelectedSizes.length > 0 ? prodSelectedSizes : ['Estándar'];
      for (const col of colors) {
        for (const sz of sizes) {
          const key = getVariantStockKey(col === 'Color Único' ? '' : col, sz === 'Estándar' ? '' : sz);
          list.push({
            key,
            label: `${col} · Talla ${sz}`,
            sub: `Talla: ${sz}`,
          });
        }
      }
    } else {
      for (const col of colors) {
        const key = getVariantStockKey(col === 'Color Único' ? '' : col, '');
        list.push({
          key,
          label: col,
          sub: prodWidthCm && prodLengthCm ? `${prodWidthCm}x${prodLengthCm} cm` : 'Accesorio',
        });
      }
    }
    return list;
  }, [colorsArray, prodSelectedSizes, prodSizingType, prodWidthCm, prodLengthCm]);

  // Save Product (Create or Edit)
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim()) return;

    const specsArray = prodSpecs
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const promoCashNum = prodPromoCashUSD.trim() ? Number(prodPromoCashUSD) : undefined;
    const widthNum = prodWidthCm.trim() ? Number(prodWidthCm) : undefined;
    const lengthNum = prodLengthCm.trim() ? Number(prodLengthCm) : undefined;

    const imagesToUse =
      prodImagesList.length > 0
        ? prodImagesList
        : ['/assets/aistudio/logo_aad0827b.jpg'];

    // Construct variants array
    const variantsList = [];
    if (prodSizingType === 'clothing' && prodSelectedSizes.length > 0) {
      variantsList.push({ name: 'Talla', options: prodSelectedSizes });
    }
    if (colorsArray.length > 0) {
      variantsList.push({ name: 'Color', options: colorsArray });
    }

    // Compute variant stock map
    const finalVariantStock: Record<string, boolean> = {};
    currentCombinations.forEach((combo) => {
      finalVariantStock[combo.key] = prodVariantStock[combo.key] !== false;
    });

    const hasAnyInStock = Object.values(finalVariantStock).some((v) => v === true);

    if (editingProductId) {
      // Update existing product
      updateProduct(editingProductId, {
        name: prodName.trim(),
        category: prodCategory,
        priceUSD: Number(prodPriceUSD) || 1,
        promoCashUSD: promoCashNum,
        stockUnits: Number(prodStockUnits) || 0,
        inStock: hasAnyInStock,
        images: imagesToUse,
        technicalSpecs: specsArray,
        colors: colorsArray,
        sizingType: prodSizingType,
        widthCm: widthNum,
        lengthCm: lengthNum,
        variants: variantsList,
        variantStock: finalVariantStock,
      });
    } else {
      // Add new product
      addProduct({
        name: prodName.trim(),
        category: prodCategory,
        priceUSD: Number(prodPriceUSD) || 1,
        promoCashUSD: promoCashNum,
        stockUnits: Number(prodStockUnits) || 0,
        inStock: hasAnyInStock,
        images: imagesToUse,
        technicalSpecs: specsArray,
        colors: colorsArray,
        sizingType: prodSizingType,
        widthCm: widthNum,
        lengthCm: lengthNum,
        variants: variantsList,
        variantStock: finalVariantStock,
      });
    }

    setActiveTab('inventory');
  };

  const handleAddDeliveryZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newZoneName.trim()) return;
    addDeliveryZone(newZoneName.trim(), Number(newZoneCostUSD) || 0);
    setNewZoneName('');
    setNewZoneCostUSD(3);
  };

  const handleSaveDeliveryZone = (id: string) => {
    updateDeliveryZone(id, tempZoneName, tempZoneCost);
    setEditingZoneId(null);
  };

  const handleAddFinance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!finDesc.trim() || finAmount <= 0) return;

    const rate = exchangeRateBs || 904.45;
    const isBs = finCurrency === 'BS';
    const computedUSD = isBs ? Number((finAmount / rate).toFixed(2)) : Number(finAmount);
    const computedBs = isBs ? Number(finAmount) : undefined;

    addFinancialRecord({
      type: finType,
      description: finDesc.trim(),
      amountUSD: computedUSD,
      currency: finCurrency,
      amountBs: computedBs,
      exchangeRateAtTime: rate,
      category: finCategory,
      batchName: finBatchName.trim() || 'General',
      date:
        finDate.trim() ||
        new Date().toLocaleDateString('es-VE', { day: '2-digit', month: 'short', year: 'numeric' }),
    });

    setFinDesc('');
    setFinAmount(isBs ? 10000 : 50);
  };

  const handleSyncBcv = async () => {
    setIsSyncingBcv(true);
    try {
      const res = await syncBcvRate();
      if (res && res.success && res.rate) {
        setTempRate(res.rate);
      }
    } catch (err) {
      console.error('Error syncing BCV rate:', err);
    } finally {
      setIsSyncingBcv(false);
    }
  };

  const handleSaveRateAndBanner = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      exchangeRateBs: Number(tempRate) || 904.45,
      heroBannerImage: tempBannerUrl.trim(),
      whatsappNumber: tempWhatsApp.trim(),
    });
  };

  const handleSaveWeeklyAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      announcementTitle: tempAnnouncementTitle.trim() || 'AVISO DE LA SEMANA',
      announcement: tempAnnouncement.trim(),
      showAnnouncement: tempShowAnnouncement,
    });
  };

  const handleCreateManualOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crmClientName.trim() || !crmProductName.trim()) return;

    const total = Math.max(0, Number(crmTotalUSD) || 0);
    const deposit = Math.min(total, Math.max(0, Number(crmDepositUSD) || 0));
    const remaining = Math.max(0, total - deposit);

    await addManualOrder({
      date:
        crmOrderDate.trim() ||
        new Date().toLocaleDateString('es-VE', { day: '2-digit', month: 'short', year: 'numeric' }),
      items: [],
      manualItemSummary: [
        {
          productName: crmProductName.trim(),
          color: crmColor.trim(),
          size: crmSize.trim(),
          quantity: Math.max(1, Number(crmQty) || 1),
        },
      ],
      subtotalUSD: total,
      deliveryCostUSD: 0,
      totalUSD: total,
      depositUSD: deposit,
      remainingUSD: remaining,
      exchangeRateBs,
      totalBs: total * exchangeRateBs,
      customer: {
        name: crmClientName.trim(),
        phone: crmClientPhone.trim() || 'Por confirmar',
      },
      delivery: {
        type: crmDeliveryType,
        deliveryCostUSD: 0,
        deliveryAddress:
          crmDeliveryType === 'pickup'
            ? crmAddress.trim() || 'Tocuyito, Valencia'
            : crmAddress.trim() || 'Por confirmar',
        deliveryZoneName: crmDeliveryType === 'delivery' ? 'Valencia' : undefined,
      },
      paymentMethod: crmPaymentMethod,
      status: crmStatus,
      crmNotes: crmNotes.trim() || undefined,
    });

    setCrmClientName('');
    setCrmClientPhone('');
    setCrmAddress('');
    setCrmDepositUSD(0);
    setCrmNotes('');
    setShowManualOrderForm(false);
  };

  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setTempBannerUrl(reader.result);
          updateSettings({ heroBannerImage: reader.result });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLocalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setProdImagesList((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddImageUrl = () => {
    if (prodImageInput.trim()) {
      setProdImagesList((prev) => [...prev, prodImageInput.trim()]);
      setProdImageInput('');
    }
  };

  const toggleSizeSelection = (size: string) => {
    setProdSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md overflow-y-auto"
      onClick={() => setIsAdminModalOpen(false)}
    >
      <div
        className="relative bg-neutral-950 text-white w-full max-w-5xl rounded-xl shadow-2xl border border-neutral-800 overflow-hidden my-4 sm:my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-[#4ade80]" />
            <div>
              <h2 id="admin-title" className="font-display font-extrabold uppercase text-lg sm:text-xl text-white">
                {isAdminAuthenticated ? 'Panel de Control MOXIE' : 'MOXIE'}
              </h2>
              {isAdminAuthenticated && (
                <p className="text-xs text-neutral-400">
                  Inventario, Edición de Prendas, Zonas de Delivery, Tasa Bs y Finanzas
                </p>
              )}
            </div>
          </div>
          <button
            onClick={() => setIsAdminModalOpen(false)}
            aria-label="Cerrar"
            className="p-1.5 text-neutral-400 hover:text-white rounded-md hover:bg-neutral-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Protection Screen if not authenticated */}
        {!isAdminAuthenticated ? (
          <div className="p-8 sm:p-14 text-center max-w-sm mx-auto">
            <div className="w-14 h-14 rounded-full bg-[#003314] text-[#4ade80] flex items-center justify-center mx-auto mb-6 border border-[#005220]">
              <Lock className="w-7 h-7" />
            </div>
            <h3 className="font-display font-black uppercase text-xl text-white mb-6 tracking-wide">
              Acceso Restringido
            </h3>

            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="password"
                placeholder=""
                aria-label="Contraseña"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full px-4 py-3 text-sm bg-neutral-900 border border-neutral-800 rounded-md text-white text-center tracking-[0.3em] focus:outline-hidden focus:border-[#005220] transition-colors"
                autoFocus
              />
              <button
                type="submit"
                className="w-full py-3 px-4 text-xs font-bold uppercase tracking-wider text-black bg-white hover:bg-neutral-200 active:scale-98 transition-all rounded-md cursor-pointer"
              >
                Entrar
              </button>
            </form>
          </div>
        ) : (
          <div>
            {/* Authenticated Navigation Tabs */}
            <div className="flex border-b border-neutral-800 bg-neutral-900/60 px-4 sm:px-6 gap-2 text-xs font-mono overflow-x-auto scrollbar-none">
              <button
                type="button"
                onClick={() => setActiveTab('inventory')}
                className={`py-3 px-3 border-b-2 font-bold uppercase whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'inventory'
                    ? 'border-[#4ade80] text-white'
                    : 'border-transparent text-neutral-400 hover:text-white'
                }`}
              >
                Inventario ({products.length})
              </button>

              <button
                type="button"
                onClick={startCreateProduct}
                className={`py-3 px-3 border-b-2 font-bold uppercase whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'product-form'
                    ? 'border-[#4ade80] text-white'
                    : 'border-transparent text-neutral-400 hover:text-white'
                }`}
              >
                {editingProductId ? <Pencil className="w-3.5 h-3.5 text-amber-400" /> : <Plus className="w-3.5 h-3.5 text-[#4ade80]" />}
                <span>{editingProductId ? 'Editar Prenda' : 'Nueva Prenda'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('delivery-zones')}
                className={`py-3 px-3 border-b-2 font-bold uppercase whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'delivery-zones'
                    ? 'border-[#4ade80] text-white'
                    : 'border-transparent text-neutral-400 hover:text-white'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 text-[#4ade80]" />
                <span>Zonas de Delivery ({deliveryZones.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('finances')}
                className={`py-3 px-3 border-b-2 font-bold uppercase whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'finances'
                    ? 'border-[#4ade80] text-white'
                    : 'border-transparent text-neutral-400 hover:text-white'
                }`}
              >
                <Wallet className="w-3.5 h-3.5 text-[#4ade80]" />
                <span>Finanzas</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('rates-banner')}
                className={`py-3 px-3 border-b-2 font-bold uppercase whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'rates-banner'
                    ? 'border-[#4ade80] text-white'
                    : 'border-transparent text-neutral-400 hover:text-white'
                }`}
              >
                <Megaphone className="w-3.5 h-3.5 text-[#4ade80]" />
                <span>Tasa Bs &amp; Anuncio</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`py-3 px-3 border-b-2 font-bold uppercase whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'orders'
                    ? 'border-[#4ade80] text-white'
                    : 'border-transparent text-neutral-400 hover:text-white'
                }`}
              >
                Pedidos CRM ({orders.length})
              </button>
            </div>

            {/* TAB 1: Inventory & Stock with Direct Edit Actions */}
            {activeTab === 'inventory' && (
              <div className="p-5 sm:p-6 max-h-[70vh] overflow-y-auto space-y-5 font-mono text-xs">
                {/* Inventory KPI Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 bg-neutral-900 rounded-lg border border-neutral-800">
                    <span className="text-[10px] text-neutral-400 uppercase block">Total Unidades en Stock</span>
                    <span className="text-xl font-bold text-white tabular-nums">{totalInventoryUnits} prendas</span>
                  </div>

                  <div className="p-3.5 bg-neutral-900 rounded-lg border border-neutral-800">
                    <span className="text-[10px] text-neutral-400 uppercase block">Valoración de Inventario</span>
                    <span className="text-xl font-bold text-[#4ade80] tabular-nums">
                      {formatUSD(totalInventoryValuationUSD)}
                    </span>
                    <span className="text-[10px] text-neutral-500 block">≈ {formatBs(totalInventoryValuationUSD)}</span>
                  </div>

                  <div className="p-3.5 bg-neutral-900 rounded-lg border border-neutral-800">
                    <span className="text-[10px] text-neutral-400 uppercase block">Prendas Activas en Catálogo</span>
                    <span className="text-xl font-bold text-white tabular-nums">{products.length} modelos</span>
                  </div>
                </div>

                <div className="text-neutral-400 text-[11px] flex items-center justify-between">
                  <span>
                    Edita precios, unidades, disponibilidad o presiona <strong>Editar</strong> para modificar todos los datos de la prenda:
                  </span>
                  <button
                    onClick={startCreateProduct}
                    className="px-3 py-1 bg-white text-black font-bold uppercase rounded hover:bg-neutral-200 cursor-pointer"
                  >
                    + Nueva Prenda
                  </button>
                </div>

                {/* Table of Products */}
                <div className="divide-y divide-neutral-900 border border-neutral-800 rounded-lg overflow-hidden bg-neutral-900/40">
                  {products.map((p) => {
                    const isEditingPrice = editingPriceId === p.id;
                    const isEditingStock = editingStockId === p.id;

                    return (
                      <div
                        key={p.id}
                        className="p-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 hover:bg-neutral-900 transition-colors"
                      >
                        {/* Thumbnail & Name */}
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <img
                            src={p.images?.[0] || '/assets/aistudio/logo_aad0827b.jpg'}
                            alt={p.name}
                            referrerPolicy="no-referrer"
                            className="w-12 h-12 object-cover rounded bg-black shrink-0 border border-neutral-800"
                          />
                          <div className="min-w-0">
                            <h4 className="font-bold text-white uppercase text-xs truncate">
                              {p.name}
                            </h4>
                            <span className="text-[11px] text-neutral-400 block">
                              {p.category} {p.promoCashUSD ? `· Promo: $${p.promoCashUSD}` : ''}
                            </span>
                            {p.variantStock && Object.keys(p.variantStock).length > 0 && (
                              <span className="text-[10px] block mt-0.5">
                                Variantes:{' '}
                                <span className={Object.values(p.variantStock).some(Boolean) ? 'text-[#4ade80]' : 'text-red-400'}>
                                  {Object.values(p.variantStock).filter(Boolean).length}/{Object.keys(p.variantStock).length} disponibles
                                </span>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Price in USD (Editable inline) */}
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-neutral-500 uppercase">Precio:</span>
                          {isEditingPrice ? (
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                step="0.5"
                                min="1"
                                value={tempPriceValue}
                                onChange={(e) => setTempPriceValue(Number(e.target.value))}
                                className="w-16 px-1.5 py-1 text-xs bg-neutral-950 border border-[#005220] rounded text-white tabular-nums"
                                autoFocus
                              />
                              <button
                                type="button"
                                onClick={() => handleSavePrice(p.id)}
                                className="p-1 bg-[#003314] text-[#4ade80] rounded hover:bg-[#005220]"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPriceId(p.id);
                                setTempPriceValue(p.priceUSD);
                              }}
                              className="font-bold text-white hover:text-[#4ade80] hover:underline cursor-pointer tabular-nums text-xs"
                              title="Clic para editar precio rápido"
                            >
                              {formatUSD(p.priceUSD)} <span className="text-[10px] text-neutral-500">({formatBs(p.priceUSD)})</span>
                            </button>
                          )}
                        </div>

                        {/* Inventory Units (Editable inline) */}
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-neutral-500 uppercase">Unidades:</span>
                          {isEditingStock ? (
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                min="0"
                                value={tempStockValue}
                                onChange={(e) => setTempStockValue(Number(e.target.value))}
                                className="w-14 px-1.5 py-1 text-xs bg-neutral-950 border border-[#005220] rounded text-white tabular-nums"
                                autoFocus
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveStockUnits(p.id)}
                                className="p-1 bg-[#003314] text-[#4ade80] rounded hover:bg-[#005220]"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingStockId(p.id);
                                setTempStockValue(p.stockUnits || 0);
                              }}
                              className="font-bold text-neutral-300 hover:text-white hover:underline cursor-pointer tabular-nums text-xs"
                              title="Clic para editar unidades"
                            >
                              {p.stockUnits ?? 0} u.
                            </button>
                          )}
                        </div>

                        {/* Actions: Stock Toggle, Full Edit, Delete */}
                        <div className="flex items-center gap-2.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleProductStock(p.id)}
                            className={`px-2.5 py-1 text-[11px] font-bold uppercase rounded border transition-all cursor-pointer ${
                              p.inStock
                                ? 'bg-[#003314] text-[#4ade80] border-[#005220] hover:bg-neutral-800 hover:text-neutral-300'
                                : 'bg-neutral-800 text-neutral-400 border-neutral-700 hover:bg-[#003314] hover:text-[#4ade80]'
                            }`}
                            title="Cambiar disponibilidad"
                          >
                            {p.inStock ? '✓ EN STOCK' : '✕ AGOTADO'}
                          </button>

                          <button
                            type="button"
                            onClick={() => startEditProduct(p)}
                            title="Editar prenda completa"
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold uppercase bg-neutral-800 hover:bg-[#003314] hover:text-[#4ade80] text-neutral-200 border border-neutral-700 rounded transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Editar</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteProduct(p.id)}
                            title="Eliminar prenda"
                            className="p-1.5 text-neutral-500 hover:text-red-400 transition-colors rounded cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: Complete Product Create / Edit Form */}
            {activeTab === 'product-form' && (
              <form onSubmit={handleSaveProduct} className="p-5 sm:p-6 max-h-[70vh] overflow-y-auto space-y-5 font-mono text-xs">
                <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-[#4ade80]" />
                    <h4 className="font-bold uppercase text-white text-sm">
                      {editingProductId ? `Editar Prenda: ${prodName}` : 'Agregar Nueva Prenda a MOXIE'}
                    </h4>
                  </div>
                  {editingProductId && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('inventory')}
                      className="text-neutral-400 hover:text-white text-xs underline cursor-pointer"
                    >
                      Cancelar Edición
                    </button>
                  )}
                </div>

                {/* Name */}
                <div>
                  <label className="block uppercase text-neutral-400 mb-1 font-bold">
                    Nombre de la Prenda o Accesorio *
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. MOXIE Puffer Bag Black / Heavyweight Hoodie"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded text-white"
                    required
                  />
                </div>

                {/* Category, Prices & Stock */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block uppercase text-neutral-400 mb-1 font-bold">
                      Categoría
                    </label>
                    <select
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded text-white"
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block uppercase text-neutral-400 mb-1 font-bold">
                      Precio Regular USD ($) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="0.5"
                      value={prodPriceUSD}
                      onChange={(e) => setProdPriceUSD(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded text-white"
                      required
                    />
                    <span className="text-[10px] text-[#4ade80] mt-0.5 block">
                      ≈ {formatBs(prodPriceUSD)}
                    </span>
                  </div>

                  <div>
                    <label className="block uppercase text-amber-400 mb-1 font-bold">
                      Promo Divisas USD (Opcional)
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="0.5"
                      placeholder="Ej. 25"
                      value={prodPromoCashUSD}
                      onChange={(e) => setProdPromoCashUSD(e.target.value)}
                      className="w-full px-3 py-2 bg-neutral-900 border border-amber-500/30 rounded text-amber-300 placeholder:text-neutral-600"
                    />
                    <span className="text-[10px] text-neutral-400 mt-0.5 block">
                      Efectivo en divisas (se muestra en pequeño)
                    </span>
                  </div>

                  <div>
                    <label className="block uppercase text-neutral-400 mb-1 font-bold">
                      Unidades Inventario
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={prodStockUnits}
                      onChange={(e) => setProdStockUnits(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded text-white"
                    />
                  </div>
                </div>

                {/* Colors Field */}
                <div>
                  <label className="block uppercase text-neutral-400 mb-1 font-bold">
                    Colores Disponibles (separados por coma) *
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Negro, Blanco, Verde Bosque (#003314)"
                    value={prodColors}
                    onChange={(e) => setProdColors(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded text-white placeholder:text-neutral-600"
                    required
                  />
                  <span className="text-[10px] text-neutral-500 mt-0.5 block">
                    El cliente podrá seleccionar estos colores al ordenar la prenda o accesorio.
                  </span>
                </div>

                {/* Sizing Type Selector (Clothing vs Accessory Dimensions) */}
                <div className="p-4 bg-neutral-900 rounded-lg border border-neutral-800 space-y-3">
                  <label className="block uppercase text-neutral-300 font-bold">
                    Tipo de Medida del Producto *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setProdSizingType('clothing')}
                      className={`p-3 rounded border text-left cursor-pointer transition-all ${
                        prodSizingType === 'clothing'
                          ? 'border-[#4ade80] bg-[#003314] text-white'
                          : 'border-neutral-800 bg-neutral-950 text-neutral-400'
                      }`}
                    >
                      <div className="font-bold uppercase text-xs text-white">Prenda de Vestir (Tallas)</div>
                      <div className="text-[11px] text-neutral-300 mt-0.5">
                        Para hoodies, franelas, pantalones y chaquetas (S, M, L, XL).
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setProdSizingType('accessory_dimensions')}
                      className={`p-3 rounded border text-left cursor-pointer transition-all ${
                        prodSizingType === 'accessory_dimensions'
                          ? 'border-[#4ade80] bg-[#003314] text-white'
                          : 'border-neutral-800 bg-neutral-950 text-neutral-400'
                      }`}
                    >
                      <div className="font-bold uppercase text-xs text-white">Accesorio / Bolso (Puffer Bags)</div>
                      <div className="text-[11px] text-neutral-300 mt-0.5">
                        Para bolsos, carteras y accesorios con medidas específicas en cm.
                      </div>
                    </button>
                  </div>

                  {/* If Clothing: Choose Sizes */}
                  {prodSizingType === 'clothing' ? (
                    <div className="pt-2">
                      <label className="block text-[11px] uppercase text-neutral-400 mb-2">
                        Tallas Habilitadas:
                      </label>
                      <div className="flex gap-2">
                        {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((sz) => {
                          const isSel = prodSelectedSizes.includes(sz);
                          return (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => toggleSizeSelection(sz)}
                              className={`px-3 py-1.5 text-xs font-bold rounded border cursor-pointer ${
                                isSel
                                  ? 'bg-white text-black border-white'
                                  : 'bg-neutral-950 text-neutral-400 border-neutral-700 hover:border-neutral-500'
                              }`}
                            >
                              {sz}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    /* If Accessory: Width and Length in cm */
                    <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] uppercase text-neutral-400 mb-1 font-bold">
                          Ancho en centímetros (cm) *
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min="1"
                          placeholder="Ej. 38"
                          value={prodWidthCm}
                          onChange={(e) => setProdWidthCm(e.target.value)}
                          className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded text-white"
                          required={prodSizingType === 'accessory_dimensions'}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase text-neutral-400 mb-1 font-bold">
                          Largo en centímetros (cm) *
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min="1"
                          placeholder="Ej. 30"
                          value={prodLengthCm}
                          onChange={(e) => setProdLengthCm(e.target.value)}
                          className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded text-white"
                          required={prodSizingType === 'accessory_dimensions'}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Variant Stock Availability Matrix */}
                <div className="p-4 bg-neutral-900 rounded-lg border border-neutral-800 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-neutral-800">
                    <div>
                      <label className="block uppercase text-white font-bold text-xs">
                        Disponibilidad por Grupo (Tallas y Colores) *
                      </label>
                      <span className="text-[10px] text-neutral-400">
                        Configura con exactitud qué combinaciones están disponibles y cuáles están agotadas. La prenda se mantendrá activa mientras tenga al menos una variante con stock.
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const allAvailable: Record<string, boolean> = {};
                          currentCombinations.forEach((c) => {
                            allAvailable[c.key] = true;
                          });
                          setProdVariantStock(allAvailable);
                        }}
                        className="px-2.5 py-1 bg-[#003314] text-[#4ade80] border border-[#005220] rounded text-[10px] uppercase font-bold hover:bg-[#005220] cursor-pointer"
                      >
                        ✓ Todas Disponibles
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const allOut: Record<string, boolean> = {};
                          currentCombinations.forEach((c) => {
                            allOut[c.key] = false;
                          });
                          setProdVariantStock(allOut);
                        }}
                        className="px-2.5 py-1 bg-neutral-800 text-neutral-400 border border-neutral-700 rounded text-[10px] uppercase font-bold hover:bg-neutral-700 cursor-pointer"
                      >
                        ✕ Todas Agotadas
                      </button>
                    </div>
                  </div>

                  {currentCombinations.length === 0 ? (
                    <p className="text-[11px] text-neutral-500 py-2">
                      Ingresa al menos un color o talla arriba para configurar el stock por variantes.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-1">
                      {currentCombinations.map((combo) => {
                        const isAvail = prodVariantStock[combo.key] !== false;
                        return (
                          <div
                            key={combo.key}
                            onClick={() => {
                              setProdVariantStock((prev) => ({
                                ...prev,
                                [combo.key]: !isAvail,
                              }));
                            }}
                            className={`p-2.5 rounded border transition-all cursor-pointer flex items-center justify-between select-none ${
                              isAvail
                                ? 'bg-[#003314]/40 border-[#005220] text-white hover:border-[#4ade80]'
                                : 'bg-neutral-950/70 border-neutral-800 text-neutral-500 line-through hover:border-neutral-700'
                            }`}
                          >
                            <div className="min-w-0 pr-2">
                              <span className="text-xs font-bold block truncate">{combo.label}</span>
                              <span className="text-[10px] text-neutral-400 no-underline block">{combo.sub}</span>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 no-underline ${
                                isAvail
                                  ? 'bg-[#003314] text-[#4ade80] border border-[#005220]'
                                  : 'bg-neutral-800 text-neutral-400 border border-neutral-700'
                              }`}
                            >
                              {isAvail ? 'EN STOCK' : 'AGOTADO'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Manual Product Specifications (tela, compartimentos, etc.) */}
                <div>
                  <label className="block uppercase text-neutral-400 mb-1 font-bold">
                    Especificaciones del Producto (1 por línea)
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Ejemplo:&#10;Tela: French Terry pesado 460 GSM&#10;Compartimento interno acolchado&#10;Cremallera impermeable YKK&#10;Bordado frontal en relieve MOXIE"
                    value={prodSpecs}
                    onChange={(e) => setProdSpecs(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded text-white font-mono text-xs"
                  />
                  <span className="text-[10px] text-neutral-500 mt-0.5 block">
                    Ingresa manualmente los detalles técnicos que desees mostrar a los clientes.
                  </span>
                </div>

                {/* Photo Upload Section */}
                <div className="p-4 bg-neutral-900 rounded-lg border border-neutral-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="uppercase text-neutral-300 font-bold">
                      Fotografías del Producto
                    </label>
                    <span className="text-[10px] text-neutral-500">
                      {prodImagesList.length} fotos cargadas
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 bg-neutral-950 rounded border border-dashed border-neutral-700 text-center">
                      <Upload className="w-4 h-4 mx-auto text-neutral-500 mb-1" />
                      <span className="text-[11px] text-neutral-400 block mb-2">
                        Subir foto desde tu dispositivo
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLocalImageUpload}
                        className="text-[10px] text-neutral-400 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:bg-white file:text-black cursor-pointer"
                      />
                    </div>

                    <div className="p-3 bg-neutral-950 rounded border border-neutral-800">
                      <span className="text-[11px] text-neutral-400 block mb-1">
                        O introduce la URL directa de la foto:
                      </span>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          placeholder="https://..."
                          value={prodImageInput}
                          onChange={(e) => setProdImageInput(e.target.value)}
                          className="flex-1 px-2.5 py-1 text-xs bg-neutral-900 border border-neutral-700 rounded text-white"
                        />
                        <button
                          type="button"
                          onClick={handleAddImageUrl}
                          className="px-3 py-1 text-xs font-bold uppercase bg-[#003314] text-[#4ade80] border border-[#005220] rounded hover:bg-[#005220] cursor-pointer"
                        >
                          + Añadir
                        </button>
                      </div>
                    </div>
                  </div>

                  {prodImagesList.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto pt-2">
                      {prodImagesList.map((img, i) => (
                        <div key={i} className="relative w-16 h-16 rounded overflow-hidden border border-neutral-700 shrink-0">
                          <img src={img} alt="Vista previa" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              setProdImagesList((prev) => prev.filter((_, idx) => idx !== i))
                            }
                            className="absolute top-0.5 right-0.5 bg-black/80 text-white rounded p-0.5 hover:text-red-400"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-neutral-800">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prodInStock}
                      onChange={(e) => setProdInStock(e.target.checked)}
                      className="accent-[#003314]"
                    />
                    <span className="text-white uppercase font-bold">Estado: En Stock (Disponible)</span>
                  </label>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('inventory')}
                      className="px-4 py-2 text-xs font-bold uppercase text-neutral-400 hover:text-white"
                    >
                      Cancelar
                    </button>

                    <button
                      type="submit"
                      className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-200 active:scale-98 rounded transition-all cursor-pointer shadow-md"
                    >
                      {editingProductId ? 'Guardar Cambios de la Prenda' : '+ Publicar Prenda en MOXIE'}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* TAB 3: Delivery Zones Configuration */}
            {activeTab === 'delivery-zones' && (
              <div className="p-5 sm:p-6 max-h-[70vh] overflow-y-auto space-y-6 font-mono text-xs">
                <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#4ade80]" />
                    <h4 className="font-bold uppercase text-white">
                      Configuración de Zonas de Delivery en Valencia
                    </h4>
                  </div>
                  <span className="text-neutral-500 text-[11px]">
                    {deliveryZones.length} zonas activas
                  </span>
                </div>

                <p className="text-neutral-400 text-[11px] leading-relaxed">
                  Configura libremente las zonas de Valencia y el costo aproximado en USD ($) para cada área. Los clientes verán estos montos al momento de hacer el pedido.
                </p>

                {/* Form to add a new delivery zone */}
                <form onSubmit={handleAddDeliveryZone} className="p-4 bg-neutral-900 rounded-lg border border-neutral-800 space-y-3">
                  <span className="font-bold text-white uppercase block text-[11px]">
                    + Agregar Nueva Zona de Delivery
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                        Nombre de la Zona / Sectores
                      </label>
                      <input
                        type="text"
                        placeholder="Ej. Valencia Sur (Plaza de Toros, Santa Inés, Bella Florida)"
                        value={newZoneName}
                        onChange={(e) => setNewZoneName(e.target.value)}
                        className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded text-white"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                        Costo USD ($)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        value={newZoneCostUSD}
                        onChange={(e) => setNewZoneCostUSD(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded text-white"
                        required
                      />
                      <span className="text-[10px] text-[#4ade80] mt-0.5 block">
                        ≈ {formatBs(newZoneCostUSD)}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-white text-black font-bold uppercase rounded hover:bg-neutral-200 cursor-pointer"
                    >
                      + Guardar Zona
                    </button>
                  </div>
                </form>

                {/* List of existing zones with editable costs */}
                <div className="space-y-2">
                  <span className="font-bold text-white uppercase text-[11px] block">
                    Zonas Configuradas Actualmente:
                  </span>

                  <div className="divide-y divide-neutral-900 border border-neutral-800 rounded-lg overflow-hidden bg-neutral-900/40">
                    {deliveryZones.map((z) => {
                      const isEditing = editingZoneId === z.id;
                      return (
                        <div key={z.id} className="p-3.5 flex items-center justify-between gap-4 hover:bg-neutral-900 transition-colors">
                          <div className="flex-1">
                            {isEditing ? (
                              <input
                                type="text"
                                value={tempZoneName}
                                onChange={(e) => setTempZoneName(e.target.value)}
                                className="w-full px-2 py-1 bg-neutral-950 border border-[#005220] rounded text-white text-xs"
                              />
                            ) : (
                              <div className="font-bold text-white text-xs">{z.name}</div>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {isEditing ? (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  step="0.5"
                                  min="0"
                                  value={tempZoneCost}
                                  onChange={(e) => setTempZoneCost(Number(e.target.value))}
                                  className="w-16 px-1.5 py-1 bg-neutral-950 border border-[#005220] rounded text-white text-xs tabular-nums"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveDeliveryZone(z.id)}
                                  className="p-1 bg-[#003314] text-[#4ade80] rounded hover:bg-[#005220]"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <div className="text-right">
                                <span className="font-bold text-[#4ade80] text-xs tabular-nums">
                                  {formatUSD(z.costUSD)}
                                </span>
                                <span className="text-[10px] text-neutral-500 block tabular-nums">
                                  ≈ {formatBs(z.costUSD)}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {!isEditing ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingZoneId(z.id);
                                  setTempZoneName(z.name);
                                  setTempZoneCost(z.costUSD);
                                }}
                                className="p-1 text-neutral-400 hover:text-white"
                                title="Editar nombre o costo"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setEditingZoneId(null)}
                                className="p-1 text-neutral-500 hover:text-white text-[10px]"
                              >
                                Cancelar
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => deleteDeliveryZone(z.id)}
                              className="p-1 text-neutral-500 hover:text-red-400"
                              title="Eliminar zona"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: Finances (Ingresos y Gastos separados en Divisas vs Bolívares + Lotes) */}
            {activeTab === 'finances' && (() => {
              const filteredRecords = financialRecords.filter((r) => {
                if (finFilter === 'ingreso') return r.type === 'ingreso';
                if (finFilter === 'gasto') return r.type === 'gasto';
                if (finFilter === 'USD') return r.currency !== 'BS';
                if (finFilter === 'BS') return r.currency === 'BS';
                return true;
              });

              const profitMargin =
                totalIncomeUSD > 0 ? Math.round((netProfitUSD / totalIncomeUSD) * 100) : 0;

              // Visual proportional calculation
              const totalFlow = Math.max(1, totalIncomeUSD + totalExpensesUSD);
              const divisasPct = Math.round((incomeDivisasUSD / totalFlow) * 100);
              const bolivaresPct = Math.round((incomeBolivaresEquivUSD / totalFlow) * 100);
              const expensesPct = Math.round((totalExpensesUSD / totalFlow) * 100);

              // Group by Batch / Category for Lotes Summary
              const batchStats: Record<string, { income: number; expense: number }> = {};
              financialRecords.forEach((r) => {
                const key = r.batchName || r.category || 'General';
                if (!batchStats[key]) batchStats[key] = { income: 0, expense: 0 };
                if (r.type === 'ingreso') batchStats[key].income += r.amountUSD;
                else batchStats[key].expense += r.amountUSD;
              });

              const formattedBsDirect = (bsVal: number) =>
                `Bs. ${new Intl.NumberFormat('es-VE', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }).format(bsVal)}`;

              return (
                <div className="p-5 sm:p-6 max-h-[72vh] overflow-y-auto space-y-6 font-mono text-xs">
                  {/* Top Multi-Currency KPI Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    {/* Ingresos Card with Divisas vs Bolívares Split */}
                    <div className="p-4 bg-[#0b130d] rounded-lg border-2 border-[#16a34a]/60 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-[#4ade80] font-bold uppercase">
                          Ingresos Totales
                        </span>
                        <span className="text-[10px] text-neutral-400">Divisas + Bs</span>
                      </div>
                      <div className="text-2xl font-black text-white tabular-nums">
                        +{formatUSD(totalIncomeUSD)}
                      </div>
                      <div className="pt-2 border-t border-neutral-800 space-y-1 text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-neutral-400">En Divisas ($):</span>
                          <span className="font-bold text-[#4ade80] tabular-nums">
                            {formatUSD(incomeDivisasUSD)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-400">En Bolívares (Bs):</span>
                          <span className="font-bold text-white tabular-nums">
                            {formattedBsDirect(incomeBolivaresBs)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Gastos Card */}
                    <div className="p-4 bg-neutral-900 rounded-lg border border-neutral-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-red-400 font-bold uppercase">
                          Gastos de Operación y Lotes
                        </span>
                      </div>
                      <div className="text-2xl font-black text-red-400 tabular-nums">
                        -{formatUSD(totalExpensesUSD)}
                      </div>
                      <div className="pt-2 border-t border-neutral-800 space-y-1 text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-neutral-400">Gastos en Divisas ($):</span>
                          <span className="font-bold text-neutral-200 tabular-nums">
                            {formatUSD(expensesDivisasUSD)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-400">Gastos en Bolívares (Bs):</span>
                          <span className="font-bold text-neutral-200 tabular-nums">
                            {formattedBsDirect(expensesBolivaresBs)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Net Profit & Margin Card */}
                    <div className="p-4 bg-[#003314]/50 rounded-lg border-2 border-[#4ade80]/70 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-[#4ade80] font-bold uppercase">
                          Balance Neto (Ganancia)
                        </span>
                        <span className="px-1.5 py-0.5 bg-[#003314] border border-[#4ade80] text-[#4ade80] text-[10px] font-bold tabular-nums">
                          Margen {profitMargin}%
                        </span>
                      </div>
                      <div
                        className={`text-2xl font-black tabular-nums ${
                          netProfitUSD >= 0 ? 'text-[#4ade80]' : 'text-red-400'
                        }`}
                      >
                        {formatUSD(netProfitUSD)}
                      </div>
                      <div className="pt-2 border-t border-[#16a34a]/40 space-y-1 text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-neutral-300">Equivalente BCV actual:</span>
                          <span className="font-bold text-white tabular-nums">
                            {formatBs(netProfitUSD)}
                          </span>
                        </div>
                        <div className="flex justify-between text-[10px] text-neutral-400">
                          <span>Movimientos totales:</span>
                          <span className="tabular-nums">{financialRecords.length} registros</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Visual Flow Bar & Batch Summary */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-6 p-4 bg-neutral-900 rounded-lg border border-neutral-800 space-y-3">
                      <span className="font-bold text-white uppercase text-[11px] block">
                        Distribución Visual de Flujo (Divisas vs Bolívares vs Gastos)
                      </span>
                      <div className="w-full h-4 bg-neutral-950 rounded overflow-hidden flex border border-neutral-800">
                        <div
                          style={{ width: `${divisasPct}%` }}
                          className="bg-[#4ade80] h-full"
                          title={`Ingresos Divisas: ${formatUSD(incomeDivisasUSD)}`}
                        />
                        <div
                          style={{ width: `${bolivaresPct}%` }}
                          className="bg-[#16a34a] h-full"
                          title={`Ingresos Bolívares (eq.): ${formatUSD(incomeBolivaresEquivUSD)}`}
                        />
                        <div
                          style={{ width: `${expensesPct}%` }}
                          className="bg-red-500/80 h-full"
                          title={`Gastos: ${formatUSD(totalExpensesUSD)}`}
                        />
                      </div>
                      <div className="flex flex-wrap gap-4 text-[10px] text-neutral-300">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 bg-[#4ade80] inline-block" />
                          Ingresos Divisas ({divisasPct}%)
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 bg-[#16a34a] inline-block" />
                          Ingresos Bolívares ({bolivaresPct}%)
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 bg-red-500/80 inline-block" />
                          Gastos ({expensesPct}%)
                        </span>
                      </div>
                    </div>

                    <div className="lg:col-span-6 p-4 bg-neutral-900 rounded-lg border border-neutral-800 space-y-2">
                      <div className="flex items-center gap-1.5 font-bold text-white uppercase text-[11px]">
                        <Layers className="w-3.5 h-3.5 text-[#4ade80]" />
                        <span>Balance por Lote de Producción / Categoría</span>
                      </div>
                      <div className="max-h-24 overflow-y-auto divide-y divide-neutral-800/70">
                        {Object.entries(batchStats).map(([batch, st]) => {
                          const net = st.income - st.expense;
                          return (
                            <div key={batch} className="py-1.5 flex items-center justify-between text-[11px]">
                              <span className="text-neutral-200 font-bold truncate pr-2">{batch}</span>
                              <div className="flex items-center gap-3 tabular-nums shrink-0">
                                <span className="text-[#4ade80]">+{formatUSD(st.income)}</span>
                                <span className="text-red-400">-{formatUSD(st.expense)}</span>
                                <span className={`font-bold ${net >= 0 ? 'text-white' : 'text-red-400'}`}>
                                  = {formatUSD(net)}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Structured New Financial Record Form */}
                  <form
                    onSubmit={handleAddFinance}
                    className="p-4 bg-neutral-900 rounded-lg border border-[#16a34a]/40 space-y-3"
                  >
                    <span className="font-bold text-white uppercase block text-xs">
                      + Registrar Movimiento Financiero (Ingreso o Gasto)
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
                      <div>
                        <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                          Tipo *
                        </label>
                        <select
                          value={finType}
                          onChange={(e) => setFinType(e.target.value as 'ingreso' | 'gasto')}
                          className="w-full px-2.5 py-2 bg-neutral-950 border border-neutral-700 rounded text-white"
                        >
                          <option value="ingreso">Ingreso (+)</option>
                          <option value="gasto">Gasto (-)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[#4ade80] mb-1 text-[10px] uppercase font-bold">
                          Moneda *
                        </label>
                        <select
                          value={finCurrency}
                          onChange={(e) => {
                            const next = e.target.value as 'USD' | 'BS';
                            setFinCurrency(next);
                            setFinAmount(next === 'BS' ? Math.round(50 * exchangeRateBs) : 50);
                          }}
                          className="w-full px-2.5 py-2 bg-neutral-950 border border-[#16a34a] rounded text-white font-bold"
                        >
                          <option value="USD">Divisas ($ USD)</option>
                          <option value="BS">Bolívares (Bs)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                          Monto ({finCurrency === 'BS' ? 'Bs' : '$ USD'}) *
                        </label>
                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={finAmount}
                          onChange={(e) => setFinAmount(Number(e.target.value))}
                          className="w-full px-2.5 py-2 bg-neutral-950 border border-neutral-700 rounded text-white tabular-nums"
                          required
                        />
                        <span className="text-[10px] text-[#4ade80] block mt-0.5 tabular-nums">
                          {finCurrency === 'BS'
                            ? `≈ ${formatUSD(finAmount / (exchangeRateBs || 904.45))}`
                            : `≈ ${formatBs(finAmount)}`}
                        </span>
                      </div>

                      <div>
                        <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                          Categoría
                        </label>
                        <select
                          value={finCategory}
                          onChange={(e) => setFinCategory(e.target.value)}
                          className="w-full px-2.5 py-2 bg-neutral-950 border border-neutral-700 rounded text-white"
                        >
                          <option value="Ventas de Ropa">Ventas de Ropa</option>
                          <option value="Abonos / Apartados">Abonos / Apartados</option>
                          <option value="Lote Producción - Telas">Lote Producción - Telas</option>
                          <option value="Lote Producción - Confección">Lote Producción - Confección</option>
                          <option value="Empaque & Branding">Empaque &amp; Branding</option>
                          <option value="Delivery & Envíos">Delivery &amp; Envíos</option>
                          <option value="Marketing & Contenido">Marketing &amp; Contenido</option>
                          <option value="Otros">Otros</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                          Lote / Drop
                        </label>
                        <input
                          type="text"
                          placeholder="Ej. Drop 01 / Lote Hoodies"
                          value={finBatchName}
                          onChange={(e) => setFinBatchName(e.target.value)}
                          className="w-full px-2.5 py-2 bg-neutral-950 border border-neutral-700 rounded text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                          Fecha
                        </label>
                        <input
                          type="text"
                          value={finDate}
                          onChange={(e) => setFinDate(e.target.value)}
                          className="w-full px-2.5 py-2 bg-neutral-950 border border-neutral-700 rounded text-white"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 items-end">
                      <div className="flex-1 w-full">
                        <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                          Concepto / Descripción *
                        </label>
                        <input
                          type="text"
                          placeholder="Ej. Pago Móvil pedido Hoodie / Compra 30 mts French Terry / Costura Lote 2"
                          value={finDesc}
                          onChange={(e) => setFinDesc(e.target.value)}
                          className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded text-white"
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-[#4ade80] text-black font-black uppercase rounded hover:bg-white cursor-pointer shrink-0"
                      >
                        + Guardar Movimiento
                      </button>
                    </div>
                  </form>

                  {/* Filterable Financial Ledger */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-white uppercase text-xs">
                        Libro Diario ({filteredRecords.length}):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { id: 'all', label: 'Todos' },
                          { id: 'ingreso', label: 'Solo Ingresos' },
                          { id: 'gasto', label: 'Solo Gastos' },
                          { id: 'USD', label: 'Divisas ($)' },
                          { id: 'BS', label: 'Bolívares (Bs)' },
                        ].map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setFinFilter(f.id as any)}
                            className={`px-2.5 py-1 text-[10px] font-bold uppercase border rounded cursor-pointer ${
                              finFilter === f.id
                                ? 'bg-[#003314] text-[#4ade80] border-[#4ade80]'
                                : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {filteredRecords.length === 0 ? (
                      <p className="text-neutral-500 py-6 text-center">No hay movimientos en esta vista.</p>
                    ) : (
                      <div className="divide-y divide-neutral-900 border border-neutral-800 rounded-lg overflow-hidden bg-neutral-900/40">
                        {filteredRecords.map((r) => {
                          const isBs = r.currency === 'BS';
                          return (
                            <div
                              key={r.id}
                              className="p-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 hover:bg-neutral-900"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`px-1.5 py-0.5 text-[9px] font-black uppercase border rounded ${
                                      isBs
                                        ? 'bg-neutral-950 text-[#4ade80] border-[#16a34a]'
                                        : 'bg-[#003314] text-white border-[#22c55e]'
                                    }`}
                                  >
                                    {isBs ? 'BOLÍVARES Bs' : 'DIVISAS $'}
                                  </span>
                                  <span className="text-white font-bold truncate">{r.description}</span>
                                </div>
                                <span className="text-[10px] text-neutral-400 block mt-0.5">
                                  {r.date} · {r.category} {r.batchName ? `· Lote: ${r.batchName}` : ''}
                                </span>
                              </div>
                              <div className="flex items-center gap-4 shrink-0 ml-auto">
                                <div className="text-right tabular-nums">
                                  <span
                                    className={`font-bold text-sm block ${
                                      r.type === 'ingreso' ? 'text-[#4ade80]' : 'text-red-400'
                                    }`}
                                  >
                                    {r.type === 'ingreso' ? '+' : '-'}
                                    {isBs && r.amountBs
                                      ? formattedBsDirect(r.amountBs)
                                      : `$${r.amountUSD.toFixed(2)}`}
                                  </span>
                                  {isBs && (
                                    <span className="text-[10px] text-neutral-500 block">
                                      ≈ ${r.amountUSD.toFixed(2)} USD
                                    </span>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => deleteFinancialRecord(r.id)}
                                  className="text-neutral-500 hover:text-red-400 cursor-pointer"
                                  title="Eliminar movimiento"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* TAB 5: Exchange Rate & Weekly Dynamic Editorial Announcement */}
            {activeTab === 'rates-banner' && (
              <div className="p-5 sm:p-6 max-h-[72vh] overflow-y-auto space-y-6 font-mono text-xs">
                {/* Official BCV Live Auto-Sync Card */}
                <div className="p-4 bg-neutral-900 rounded-lg border border-[#005220]/60 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#4ade80] mt-1 shrink-0" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold uppercase text-white text-xs">
                            Sincronización Automática BCV (bcv.org.ve)
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#003314] text-[#4ade80] border border-[#005220]">
                            EN VIVO
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-400 mt-0.5">
                          El sistema consulta diariamente la tasa oficial del Banco Central de Venezuela (BCV) para recalcular los precios en bolívares de manera automática en toda la tienda.
                        </p>
                        {settings.bcvLastUpdated && (
                          <span className="text-[10px] text-neutral-500 block mt-1">
                            Última sincronización: {settings.bcvLastUpdated} {settings.bcvSource ? `· Fuente: ${settings.bcvSource}` : ''}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleSyncBcv}
                      disabled={isSyncingBcv}
                      className="inline-flex items-center justify-center gap-2 px-3.5 py-2 bg-[#003314] hover:bg-[#005220] active:scale-98 text-[#4ade80] border border-[#005220] rounded font-bold uppercase text-[11px] transition-all cursor-pointer shrink-0 disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSyncingBcv ? 'animate-spin' : ''}`} />
                      <span>{isSyncingBcv ? 'Consultando BCV...' : 'Sincronizar BCV Ahora'}</span>
                    </button>
                  </div>
                </div>

                {/* Weekly Dynamic Editorial Announcement Editor */}
                <form
                  onSubmit={handleSaveWeeklyAnnouncement}
                  className="p-4 bg-[#0b130d] rounded-lg border-2 border-[#16a34a]/70 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#16a34a]/30">
                    <div className="flex items-center gap-2">
                      <Megaphone className="w-4 h-4 text-[#4ade80]" />
                      <h4 className="font-bold uppercase text-white">
                        Anuncio Dinámico Semanal (Banner Principal)
                      </h4>
                    </div>

                    <label className="inline-flex items-center gap-2 cursor-pointer bg-neutral-950 px-3 py-1.5 rounded border border-neutral-700">
                      <input
                        type="checkbox"
                        checked={tempShowAnnouncement}
                        onChange={(e) => setTempShowAnnouncement(e.target.checked)}
                        className="accent-[#16a34a]"
                      />
                      <span className="text-[11px] font-bold text-[#4ade80] uppercase">
                        {tempShowAnnouncement ? 'Visible en la Tienda' : 'Oculto'}
                      </span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-neutral-300 mb-1 font-bold text-[10px] uppercase">
                        Etiqueta / Título Semanal
                      </label>
                      <input
                        type="text"
                        placeholder="Ej. DROP SEMANAL / PROMO FLASH"
                        value={tempAnnouncementTitle}
                        onChange={(e) => setTempAnnouncementTitle(e.target.value)}
                        className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded text-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-neutral-300 mb-1 font-bold text-[10px] uppercase">
                        Mensaje Destacado de la Semana
                      </label>
                      <input
                        type="text"
                        placeholder="Ej. Esta semana nuevo lote de Hoodies Verde Deportivo + 15% OFF pagando en divisas."
                        value={tempAnnouncement}
                        onChange={(e) => setTempAnnouncement(e.target.value)}
                        className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded text-white"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[10px] text-neutral-400">
                      Se mostrará en la portada principal con diseño editorial en tiempo real para todos los visitantes.
                    </span>
                    <button
                      type="submit"
                      className="px-5 py-2 text-xs font-black uppercase bg-[#4ade80] text-black hover:bg-white rounded cursor-pointer shrink-0"
                    >
                      Guardar Anuncio Semanal
                    </button>
                  </div>
                </form>

                {/* Manual BCV & WhatsApp Settings */}
                <form onSubmit={handleSaveRateAndBanner} className="p-4 bg-neutral-900 rounded-lg border border-neutral-800 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-[#4ade80]" />
                      <h4 className="font-bold uppercase text-white">
                        Tasa de Cambio Manual y WhatsApp
                      </h4>
                    </div>
                    <span className="text-[#4ade80] font-bold">
                      Actual: 1$ = {exchangeRateBs} Bs
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-neutral-400 mb-1 font-bold">
                        Tasa Oficial / BCV del día (Bs)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="1"
                        value={tempRate}
                        onChange={(e) => setTempRate(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded text-white"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-neutral-400 mb-1 font-bold">
                        WhatsApp de Contacto y Pedidos
                      </label>
                      <input
                        type="tel"
                        value={tempWhatsApp}
                        onChange={(e) => setTempWhatsApp(e.target.value)}
                        className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded text-white"
                        placeholder="584244578410"
                        required
                      />
                    </div>

                    <div className="sm:col-span-2 pt-2 border-t border-neutral-800/80">
                      <label className="block text-neutral-400 mb-1 font-bold">
                        Foto o Video de Portada (URL o Subida Directa)
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={tempBannerUrl}
                          onChange={(e) => setTempBannerUrl(e.target.value)}
                          placeholder="URL de foto o video (.mp4 / .mov) para la portada"
                          className="flex-1 px-3 py-2 bg-neutral-950 border border-neutral-700 rounded text-white"
                        />
                        <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded cursor-pointer font-bold shrink-0">
                          <Upload className="w-3.5 h-3.5 text-[#4ade80]" />
                          <span>Subir Media</span>
                          <input
                            type="file"
                            accept="image/*,video/*"
                            onChange={handleBannerUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="text-right pt-3 border-t border-neutral-800">
                    <button
                      type="submit"
                      className="px-5 py-2 text-xs font-bold uppercase bg-white text-black hover:bg-neutral-200 rounded cursor-pointer"
                    >
                      Guardar Tasa, Portada y WhatsApp
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 6: Structured CRM Orders Database & Split Payments */}
            {activeTab === 'orders' && (() => {
              const normalizeStatus = (s: OrderCrmStatus): 'pendiente' | 'apartado' | 'entregado' => {
                if (s === 'apartado') return 'apartado';
                if (s === 'entregado') return 'entregado';
                return 'pendiente';
              };

              const pendingCount = orders.filter((o) => normalizeStatus(o.status) === 'pendiente').length;
              const apartadoCount = orders.filter((o) => normalizeStatus(o.status) === 'apartado').length;
              const deliveredCount = orders.filter((o) => normalizeStatus(o.status) === 'entregado').length;
              const totalReceivableUSD = orders.reduce((sum, o) => {
                const rem =
                  o.remainingUSD !== undefined
                    ? o.remainingUSD
                    : Math.max(0, (o.totalUSD || 0) - (o.depositUSD || 0));
                return sum + (normalizeStatus(o.status) === 'entregado' && rem === 0 ? 0 : rem);
              }, 0);

              const filteredOrders = orders.filter((o) => {
                const norm = normalizeStatus(o.status);
                const matchesStatus = crmStatusFilter === 'all' || norm === crmStatusFilter;
                if (!matchesStatus) return false;
                if (!crmSearch.trim()) return true;
                const q = crmSearch.toLowerCase();
                const itemsText =
                  o.items?.map((i) => i.product.name).join(' ').toLowerCase() ||
                  o.manualItemSummary?.map((m) => m.productName).join(' ').toLowerCase() ||
                  '';
                return (
                  o.id.toLowerCase().includes(q) ||
                  o.customer.name.toLowerCase().includes(q) ||
                  o.customer.phone.toLowerCase().includes(q) ||
                  itemsText.includes(q)
                );
              });

              const getStatusStyle = (st: OrderCrmStatus) => {
                const n = normalizeStatus(st);
                if (n === 'entregado')
                  return 'bg-[#003314] text-[#4ade80] border-[#4ade80]';
                if (n === 'apartado')
                  return 'bg-neutral-900 text-white border-white';
                return 'bg-neutral-950 text-neutral-300 border-neutral-600';
              };

              return (
                <div className="p-5 sm:p-6 max-h-[72vh] overflow-y-auto space-y-5 font-mono text-xs">
                  {/* CRM KPI Summary Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 bg-neutral-900 rounded-lg border border-neutral-800">
                      <span className="text-[10px] text-neutral-400 uppercase block">Pendientes / Proceso</span>
                      <span className="text-xl font-black text-white tabular-nums">{pendingCount}</span>
                    </div>
                    <div className="p-3 bg-neutral-900 rounded-lg border border-neutral-800">
                      <span className="text-[10px] text-neutral-400 uppercase block">Apartados (2 Partes)</span>
                      <span className="text-xl font-black text-white tabular-nums">{apartadoCount}</span>
                    </div>
                    <div className="p-3 bg-neutral-900 rounded-lg border border-neutral-800">
                      <span className="text-[10px] text-[#4ade80] uppercase block">Entregados / Finalizados</span>
                      <span className="text-xl font-black text-[#4ade80] tabular-nums">{deliveredCount}</span>
                    </div>
                    <div className="p-3 bg-[#003314]/50 rounded-lg border border-[#22c55e]/60">
                      <span className="text-[10px] text-[#4ade80] uppercase block font-bold">Total Resta por Cobrar</span>
                      <span className="text-xl font-black text-white tabular-nums">
                        {formatUSD(totalReceivableUSD)}
                      </span>
                      <span className="text-[10px] text-neutral-400 block tabular-nums">
                        ≈ {formatBs(totalReceivableUSD)}
                      </span>
                    </div>
                  </div>

                  {/* Toolbar: Filter, Search & "+ Registrar Pedido Manual" */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-neutral-800">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { id: 'all', label: `Todos (${orders.length})` },
                        { id: 'pendiente', label: `Pendiente / Proceso (${pendingCount})` },
                        { id: 'apartado', label: `Apartado (${apartadoCount})` },
                        { id: 'entregado', label: `Entregado (${deliveredCount})` },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setCrmStatusFilter(tab.id as any)}
                          className={`px-2.5 py-1.5 rounded border text-[10px] font-bold uppercase cursor-pointer ${
                            crmStatusFilter === tab.id
                              ? 'bg-[#003314] text-[#4ade80] border-[#4ade80]'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="relative flex-1 sm:w-56">
                        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-500" />
                        <input
                          type="text"
                          placeholder="Buscar cliente, prenda, ID..."
                          value={crmSearch}
                          onChange={(e) => setCrmSearch(e.target.value)}
                          className="w-full pl-8 pr-2.5 py-1.5 bg-neutral-900 border border-neutral-800 rounded text-white text-[11px]"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowManualOrderForm(!showManualOrderForm)}
                        className="px-3 py-1.5 bg-[#4ade80] text-black font-black uppercase rounded hover:bg-white cursor-pointer shrink-0"
                      >
                        {showManualOrderForm ? 'Cerrar Formulario' : '+ Registrar Pedido CRM'}
                      </button>
                    </div>
                  </div>

                  {/* Manual CRM Order Creation Form */}
                  {showManualOrderForm && (
                    <form
                      onSubmit={handleCreateManualOrder}
                      className="p-4 bg-[#0b130d] rounded-lg border-2 border-[#16a34a]/70 space-y-3"
                    >
                      <span className="font-bold text-[#4ade80] uppercase block text-xs">
                        + Nuevo Registro en Base de Datos de Pedidos (CRM)
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                            Cliente *
                          </label>
                          <input
                            type="text"
                            placeholder="Nombre completo"
                            value={crmClientName}
                            onChange={(e) => setCrmClientName(e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-neutral-950 border border-neutral-700 rounded text-white"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                            Teléfono *
                          </label>
                          <input
                            type="text"
                            placeholder="0414-0000000"
                            value={crmClientPhone}
                            onChange={(e) => setCrmClientPhone(e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-neutral-950 border border-neutral-700 rounded text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                            Fecha del Pedido
                          </label>
                          <input
                            type="text"
                            value={crmOrderDate}
                            onChange={(e) => setCrmOrderDate(e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-neutral-950 border border-neutral-700 rounded text-white"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                            Producto *
                          </label>
                          <input
                            list="crm-products-list"
                            value={crmProductName}
                            onChange={(e) => setCrmProductName(e.target.value)}
                            placeholder="Nombre de la prenda o accesorio"
                            className="w-full px-2.5 py-1.5 bg-neutral-950 border border-neutral-700 rounded text-white"
                            required
                          />
                          <datalist id="crm-products-list">
                            {products.map((pr) => (
                              <option key={pr.id} value={pr.name} />
                            ))}
                          </datalist>
                        </div>
                        <div>
                          <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                            Color
                          </label>
                          <input
                            type="text"
                            placeholder="Ej. Verde Moxie"
                            value={crmColor}
                            onChange={(e) => setCrmColor(e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-neutral-950 border border-neutral-700 rounded text-white"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                              Talla
                            </label>
                            <input
                              type="text"
                              placeholder="M / L / Única"
                              value={crmSize}
                              onChange={(e) => setCrmSize(e.target.value)}
                              className="w-full px-2 py-1.5 bg-neutral-950 border border-neutral-700 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                              Cant.
                            </label>
                            <input
                              type="number"
                              min="1"
                              value={crmQty}
                              onChange={(e) => setCrmQty(Number(e.target.value))}
                              className="w-full px-2 py-1.5 bg-neutral-950 border border-neutral-700 rounded text-white"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                            Método de Entrega
                          </label>
                          <select
                            value={crmDeliveryType}
                            onChange={(e) => setCrmDeliveryType(e.target.value as DeliveryType)}
                            className="w-full px-2.5 py-1.5 bg-neutral-950 border border-neutral-700 rounded text-white"
                          >
                            <option value="pickup">Pick Up (Tocuyito)</option>
                            <option value="delivery">Delivery (Valencia)</option>
                            <option value="agency">Envíos Nacionales (MRW/Tealca)</option>
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                            Dirección Exacta / Oficina Destino
                          </label>
                          <input
                            type="text"
                            placeholder="Dirección en Valencia, punto de retiro o agencia"
                            value={crmAddress}
                            onChange={(e) => setCrmAddress(e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-neutral-950 border border-neutral-700 rounded text-white"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-1">
                        <div>
                          <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                            Método de Pago
                          </label>
                          <select
                            value={crmPaymentMethod}
                            onChange={(e) => setCrmPaymentMethod(e.target.value as any)}
                            className="w-full px-2.5 py-1.5 bg-neutral-950 border border-neutral-700 rounded text-white"
                          >
                            <option value="divisas_cash">Divisas ($)</option>
                            <option value="bolivares_bcv">Bolívares (BCV)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                            Estatus del Pedido
                          </label>
                          <select
                            value={crmStatus}
                            onChange={(e) => setCrmStatus(e.target.value as OrderCrmStatus)}
                            className="w-full px-2.5 py-1.5 bg-neutral-950 border border-[#16a34a] rounded text-white font-bold"
                          >
                            <option value="pendiente">Pendiente / En proceso</option>
                            <option value="apartado">Apartado (2 Partes)</option>
                            <option value="entregado">Entregado / Finalizado</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                            Monto Total ($) *
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={crmTotalUSD}
                            onChange={(e) => setCrmTotalUSD(Number(e.target.value))}
                            className="w-full px-2.5 py-1.5 bg-neutral-950 border border-neutral-700 rounded text-white tabular-nums"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[#4ade80] mb-1 text-[10px] uppercase font-bold">
                            Abono Inicial ($)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={crmDepositUSD}
                            onChange={(e) => setCrmDepositUSD(Number(e.target.value))}
                            className="w-full px-2.5 py-1.5 bg-neutral-950 border border-[#16a34a] rounded text-white tabular-nums"
                          />
                        </div>

                        <div>
                          <label className="block text-neutral-400 mb-1 text-[10px] uppercase font-bold">
                            Resta por Pagar ($)
                          </label>
                          <div className="px-2.5 py-1.5 bg-neutral-950 border border-neutral-800 rounded font-bold text-[#4ade80] tabular-nums">
                            {formatUSD(Math.max(0, crmTotalUSD - crmDepositUSD))}
                          </div>
                        </div>
                      </div>

                      <div className="text-right pt-2">
                        <button
                          type="submit"
                          className="px-5 py-2 bg-[#4ade80] text-black font-black uppercase rounded hover:bg-white cursor-pointer"
                        >
                          Guardar Pedido en CRM
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Orders List */}
                  {filteredOrders.length === 0 ? (
                    <p className="text-center py-8 text-neutral-500">
                      No hay pedidos registrados que coincidan con este filtro.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {filteredOrders.map((o) => {
                        const deposit = Number(o.depositUSD ?? 0);
                        const remaining =
                          o.remainingUSD !== undefined
                            ? Number(o.remainingUSD)
                            : Math.max(0, (o.totalUSD || 0) - deposit);
                        const isEditingDep = editingDepositId === o.id;
                        const currentNormStatus = normalizeStatus(o.status);

                        const deliveryLabel =
                          o.delivery.type === 'pickup'
                            ? 'Pick Up'
                            : o.delivery.type === 'delivery'
                            ? `Delivery (${o.delivery.deliveryZoneName || 'Valencia'})`
                            : `Envío Nacional (${o.delivery.agencyData?.agency || 'MRW/Tealca'})`;

                        const addressText =
                          o.delivery.type === 'pickup'
                            ? o.delivery.pickupLocation || o.delivery.deliveryAddress || 'Tocuyito, Valencia'
                            : o.delivery.type === 'delivery'
                            ? o.delivery.deliveryAddress || 'Valencia'
                            : o.delivery.agencyData?.destinationAddress ||
                              o.delivery.deliveryAddress ||
                              'Oficina agencia destino';

                        return (
                          <div
                            key={o.id}
                            className="p-4 bg-neutral-900 rounded-lg border border-neutral-800 hover:border-[#16a34a]/60 transition-colors space-y-3"
                          >
                            {/* Top Row: ID, Date, Client, Status Selector */}
                            <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-neutral-800/80">
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-2">
                                  <span className="font-black text-[#4ade80] text-xs">{o.id}</span>
                                  <span className="text-neutral-500">·</span>
                                  <span className="text-neutral-300 text-[11px]">{o.date}</span>
                                </div>
                                <div className="text-white font-bold text-xs">
                                  {o.customer.name}{' '}
                                  <span className="text-neutral-400 font-normal">({o.customer.phone})</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <select
                                  value={currentNormStatus}
                                  onChange={(e) =>
                                    updateOrder(o.id, { status: e.target.value as OrderCrmStatus })
                                  }
                                  className={`px-2.5 py-1 rounded border text-[11px] font-bold uppercase cursor-pointer ${getStatusStyle(
                                    o.status
                                  )}`}
                                >
                                  <option value="pendiente" className="bg-neutral-950 text-white">
                                    Pendiente / En proceso
                                  </option>
                                  <option value="apartado" className="bg-neutral-950 text-white">
                                    Apartado
                                  </option>
                                  <option value="entregado" className="bg-neutral-950 text-[#4ade80]">
                                    Entregado / Finalizado
                                  </option>
                                </select>

                                <button
                                  type="button"
                                  onClick={() => deleteOrder(o.id)}
                                  title="Eliminar registro del CRM"
                                  className="p-1.5 text-neutral-500 hover:text-red-400 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Middle Grid: Product Details + Delivery & Payment */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                              <div className="p-2.5 bg-neutral-950/70 rounded border border-neutral-800/80 space-y-1">
                                <span className="text-[10px] uppercase text-neutral-500 font-bold block">
                                  Producto, Color y Talla
                                </span>
                                {o.items && o.items.length > 0 ? (
                                  o.items.map((it, idx) => (
                                    <div key={idx} className="text-white font-semibold">
                                      {it.quantity}x {it.product.name}{' '}
                                      <span className="text-[#4ade80] font-normal">
                                        ({Object.entries(it.selectedVariants || {})
                                          .map(([k, v]) => `${k}: ${v}`)
                                          .join(' · ') || 'Estándar'})
                                      </span>
                                    </div>
                                  ))
                                ) : o.manualItemSummary && o.manualItemSummary.length > 0 ? (
                                  o.manualItemSummary.map((m, idx) => (
                                    <div key={idx} className="text-white font-semibold">
                                      {m.quantity}x {m.productName}{' '}
                                      <span className="text-[#4ade80] font-normal">
                                        ({[m.color && `Color: ${m.color}`, m.size && `Talla: ${m.size}`]
                                          .filter(Boolean)
                                          .join(' · ')})
                                      </span>
                                    </div>
                                  ))
                                ) : (
                                  <span className="text-neutral-500">Sin detalle de prenda</span>
                                )}
                              </div>

                              <div className="p-2.5 bg-neutral-950/70 rounded border border-neutral-800/80 space-y-1">
                                <span className="text-[10px] uppercase text-neutral-500 font-bold block">
                                  Entrega, Dirección y Pago
                                </span>
                                <div className="text-neutral-200">
                                  <strong>Entrega:</strong> {deliveryLabel}
                                </div>
                                <div className="text-neutral-400">
                                  <strong>Dirección:</strong> {addressText}
                                </div>
                                <div className="text-[#4ade80]">
                                  <strong>Método de Pago:</strong>{' '}
                                  {o.paymentMethod === 'divisas_cash'
                                    ? 'Divisas (Efectivo/Promo)'
                                    : 'Bolívares (Tasa BCV)'}
                                </div>
                              </div>
                            </div>

                            {/* Financial Control Row: Total, Abono Inicial, Resta por Pagar */}
                            <div className="p-3 bg-[#080d09] rounded border border-[#16a34a]/40 flex flex-wrap items-center justify-between gap-4">
                              <div className="flex flex-wrap items-center gap-5 tabular-nums">
                                <div>
                                  <span className="text-[10px] uppercase text-neutral-400 block">
                                    Monto Total
                                  </span>
                                  <span className="font-black text-white text-sm">
                                    {formatUSD(o.totalUSD)}
                                  </span>
                                  <span className="text-[10px] text-neutral-500 ml-1">
                                    ({formatBs(o.totalUSD)})
                                  </span>
                                </div>

                                <div>
                                  <span className="text-[10px] uppercase text-[#4ade80] block">
                                    Abono Inicial
                                  </span>
                                  {isEditingDep ? (
                                    <div className="flex items-center gap-1 mt-0.5">
                                      <input
                                        type="number"
                                        min="0"
                                        max={o.totalUSD}
                                        step="0.5"
                                        value={tempDepositValue}
                                        onChange={(e) => setTempDepositValue(Number(e.target.value))}
                                        className="w-20 px-1.5 py-0.5 bg-neutral-950 border border-[#4ade80] rounded text-white text-xs"
                                        autoFocus
                                      />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          updateOrder(o.id, {
                                            depositUSD: tempDepositValue,
                                            remainingUSD: Math.max(0, o.totalUSD - tempDepositValue),
                                          });
                                          setEditingDepositId(null);
                                        }}
                                        className="p-1 bg-[#003314] text-[#4ade80] rounded hover:bg-[#16a34a] hover:text-black cursor-pointer"
                                      >
                                        <Check className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingDepositId(o.id);
                                        setTempDepositValue(deposit);
                                      }}
                                      className="font-bold text-[#4ade80] hover:underline cursor-pointer text-sm"
                                      title="Clic para actualizar abono"
                                    >
                                      {formatUSD(deposit)}
                                    </button>
                                  )}
                                </div>

                                <div>
                                  <span className="text-[10px] uppercase text-neutral-400 block">
                                    Resta por Pagar
                                  </span>
                                  <span
                                    className={`font-black text-sm ${
                                      remaining > 0 ? 'text-white' : 'text-[#4ade80]'
                                    }`}
                                  >
                                    {remaining > 0 ? `${formatUSD(remaining)} (${formatBs(remaining)})` : '$0.00 (Pagado Total)'}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                {!isEditingDep && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingDepositId(o.id);
                                      setTempDepositValue(deposit);
                                    }}
                                    className="px-2.5 py-1 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-700 rounded text-[10px] font-bold uppercase cursor-pointer"
                                  >
                                    Actualizar Abono
                                  </button>
                                )}
                                {remaining > 0 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateOrder(o.id, {
                                        depositUSD: o.totalUSD,
                                        remainingUSD: 0,
                                        status: 'entregado',
                                      })
                                    }
                                    className="px-2.5 py-1 bg-[#003314] hover:bg-[#4ade80] hover:text-black text-[#4ade80] border border-[#22c55e] rounded text-[10px] font-bold uppercase cursor-pointer"
                                  >
                                    ✓ Liquidar 100%
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Bottom Admin Bar */}
            <div className="p-4 bg-neutral-900/80 border-t border-neutral-800 flex items-center justify-between text-xs font-mono">
              <button
                type="button"
                onClick={resetToDefaults}
                className="text-neutral-500 hover:text-red-400 flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar catálogo inicial MOXIE</span>
              </button>

              <button
                type="button"
                onClick={logoutAdmin}
                className="text-neutral-400 hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Unlock className="w-3.5 h-3.5 text-[#4ade80]" />
                <span>Cerrar Sesión Admin</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
