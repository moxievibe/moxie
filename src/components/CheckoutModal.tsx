import React, { useState } from 'react';
import {
  X,
  MessageCircle,
  MapPin,
  Truck,
  Check,
  AlertCircle,
  Building2,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DeliveryType, OrderDelivery, OrderCustomer, AgencyShippingData } from '../types';
import { MoxieLogo } from './MoxieLogo';

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    cart,
    cartSubtotalUSD,
    formatUSD,
    formatBs,
    deliveryZones,
    placeOrder,
    generateWhatsAppOrderUrl,
    exchangeRateBs,
  } = useStore();

  // Customer contact info
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'bolivares_bcv' | 'divisas_cash'>('bolivares_bcv');

  // Delivery method: exactly 3 choices
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('pickup');

  // Delivery zone state (for Valencia)
  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    deliveryZones[0]?.id || ''
  );
  const [deliveryStreetAddress, setDeliveryStreetAddress] = useState('');

  // Agency shipping data (for MRW / Tealca)
  const [agencyData, setAgencyData] = useState<AgencyShippingData>({
    firstName: '',
    lastName: '',
    idNumber: '',
    phone: '',
    agency: 'MRW',
    destinationAddress: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isCheckoutOpen) return null;

  const currentZone = deliveryZones.find((z) => z.id === selectedZoneId) || deliveryZones[0];
  const deliveryCostUSD = deliveryType === 'delivery' ? (currentZone?.costUSD || 0) : 0;
  const totalUSD = cartSubtotalUSD + deliveryCostUSD;

  const validate = () => {
    const errs: Record<string, string> = {};

    if (!customerName.trim()) {
      errs.customerName = 'Por favor ingresa tu nombre completo';
    }
    if (!customerPhone.trim()) {
      errs.customerPhone = 'Por favor ingresa tu teléfono o WhatsApp';
    }

    if (deliveryType === 'delivery') {
      if (!deliveryStreetAddress.trim()) {
        errs.deliveryAddress = 'Indica tu dirección exacta en Valencia (calle, edificio o punto de referencia)';
      }
    }

    if (deliveryType === 'agency') {
      if (!agencyData.firstName.trim()) errs.agencyFirstName = 'Nombre obligatorio';
      if (!agencyData.lastName.trim()) errs.agencyLastName = 'Apellido obligatorio';
      if (!agencyData.idNumber.trim()) errs.agencyId = 'Cédula obligatoria para la agencia';
      if (!agencyData.phone.trim()) errs.agencyPhone = 'Teléfono obligatorio';
      if (!agencyData.destinationAddress.trim()) {
        errs.agencyAddress = 'Indica la dirección o nombre de la oficina destino (ej: Oficina MRW Los Sauces, Valencia)';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleFinishAndSendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const customer: OrderCustomer = {
      name: customerName.trim(),
      phone: customerPhone.trim(),
    };

    let delivery: OrderDelivery;

    if (deliveryType === 'pickup') {
      delivery = {
        type: 'pickup',
        pickupLocation: 'Tocuyito, Valencia, Edo. Carabobo',
        deliveryCostUSD: 0,
      };
    } else if (deliveryType === 'delivery') {
      delivery = {
        type: 'delivery',
        deliveryZoneId: currentZone?.id,
        deliveryZoneName: currentZone?.name,
        deliveryCostUSD: currentZone?.costUSD || 0,
        deliveryAddress: deliveryStreetAddress.trim(),
      };
    } else {
      delivery = {
        type: 'agency',
        deliveryCostUSD: 0,
        agencyData: {
          ...agencyData,
          phone: agencyData.phone || customerPhone,
        },
      };
    }

    placeOrder(customer, delivery, paymentMethod);
    const waUrl = generateWhatsAppOrderUrl(customer, delivery, paymentMethod);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#000000]/75 backdrop-blur-xs overflow-y-auto"
      onClick={() => setIsCheckoutOpen(false)}
    >
      <div
        className="relative bg-[#F1F0F0] text-[#000000] w-full max-w-2xl border border-[#000000] overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header in Dark Forest Green with Untouched MOXIE Badge */}
        <div className="p-5 sm:p-6 bg-[#132D0A] text-[#F1F0F0] border-b border-[#000000] flex items-center justify-between">
          <div className="flex items-center gap-4">
            <MoxieLogo variant="badge" className="w-10 h-10 shrink-0" />
            <div>
              <div className="text-[10px] font-semibold tracking-[0.2em] text-[#F1F0F0]/75 uppercase">
                CHECKOUT DIRECTO VÍA WHATSAPP
              </div>
              <h2 id="checkout-title" className="font-editorial-title uppercase text-2xl sm:text-3xl text-[#F1F0F0] leading-none mt-0.5">
                FINALIZAR PEDIDO MOXIE
              </h2>
            </div>
          </div>
          <button
            onClick={() => setIsCheckoutOpen(false)}
            aria-label="Cerrar modal de pago"
            className="p-1.5 text-[#F1F0F0]/80 hover:text-[#F1F0F0] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleFinishAndSendWhatsApp} className="p-5 sm:p-6 space-y-6 max-h-[80vh] overflow-y-auto bg-[#F1F0F0]">
          {/* Order Summary Strip */}
          <div className="p-4 border border-[#000000]/20 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <span className="font-semibold text-[#000000] uppercase tracking-[0.12em]">
                {cart.length} {cart.length === 1 ? 'modelo' : 'modelos'} en tu bolsa
              </span>
              <p className="text-[#000000]/65 text-[11px] mt-0.5">
                Tasa del día: 1$ = {exchangeRateBs} Bs
              </p>
            </div>
            <div className="text-right">
              <span className="text-[#000000]/60 text-[10px] uppercase tracking-[0.14em] block">TOTAL PRENDAS</span>
              <span className="text-base font-bold text-[#000000] tabular-nums">
                {formatUSD(cartSubtotalUSD)}{' '}
                <span className="text-[#132D0A]">({formatBs(cartSubtotalUSD)})</span>
              </span>
            </div>
          </div>

          {/* Section 1: Customer Contact Info */}
          <div>
            <h3 className="font-editorial-subtitle text-lg text-[#132D0A] mb-3 flex items-center gap-2 lowercase">
              <User className="w-4 h-4 text-[#132D0A]" />
              <span>1. tus datos de contacto</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] font-semibold text-[#000000]/75 mb-1.5">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  placeholder="Ej. Carlos Mendoza"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className={`w-full px-3.5 py-2.5 text-xs bg-[#F1F0F0] border text-[#000000] placeholder:text-[#000000]/40 focus:outline-hidden focus:border-[#132D0A] ${
                    errors.customerName ? 'border-[#000000] ring-1 ring-[#000000]' : 'border-[#000000]/25'
                  }`}
                />
                {errors.customerName && (
                  <span className="text-[11px] text-[#000000] font-semibold mt-1 block">
                    * {errors.customerName}
                  </span>
                )}
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] font-semibold text-[#000000]/75 mb-1.5">
                  Teléfono / WhatsApp *
                </label>
                <input
                  type="tel"
                  placeholder="Ej. 0412-1234567"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className={`w-full px-3.5 py-2.5 text-xs bg-[#F1F0F0] border text-[#000000] placeholder:text-[#000000]/40 focus:outline-hidden focus:border-[#132D0A] ${
                    errors.customerPhone ? 'border-[#000000] ring-1 ring-[#000000]' : 'border-[#000000]/25'
                  }`}
                />
                {errors.customerPhone && (
                  <span className="text-[11px] text-[#000000] font-semibold mt-1 block">
                    * {errors.customerPhone}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Delivery Method (Exact 3 Options) */}
          <div>
            <h3 className="font-editorial-subtitle text-lg text-[#132D0A] mb-3 flex items-center gap-2 lowercase">
              <Truck className="w-4 h-4 text-[#132D0A]" />
              <span>2. selecciona tu método de entrega</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Option 1: Pick up */}
              <button
                type="button"
                onClick={() => setDeliveryType('pickup')}
                className={`p-4 border text-left transition-colors cursor-pointer flex flex-col justify-between ${
                  deliveryType === 'pickup'
                    ? 'border-[#132D0A] bg-[#132D0A] text-[#F1F0F0]'
                    : 'border-[#000000]/20 bg-[#F1F0F0] text-[#000000] hover:border-[#000000]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <MapPin className={`w-4 h-4 ${deliveryType === 'pickup' ? 'text-[#F1F0F0]' : 'text-[#132D0A]'}`} />
                    {deliveryType === 'pickup' && <Check className="w-4 h-4 text-[#F1F0F0]" />}
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em]">
                    Pick Up
                  </p>
                  <p className={`text-[11px] mt-1 ${deliveryType === 'pickup' ? 'text-[#F1F0F0]/80' : 'text-[#000000]/65'}`}>
                    Solo en Tocuyito, Valencia.
                  </p>
                </div>
                <span className={`mt-3 text-[11px] font-semibold ${deliveryType === 'pickup' ? 'text-[#F1F0F0]' : 'text-[#132D0A]'}`}>
                  GRATIS ($0)
                </span>
              </button>

              {/* Option 2: Delivery */}
              <button
                type="button"
                onClick={() => setDeliveryType('delivery')}
                className={`p-4 border text-left transition-colors cursor-pointer flex flex-col justify-between ${
                  deliveryType === 'delivery'
                    ? 'border-[#132D0A] bg-[#132D0A] text-[#F1F0F0]'
                    : 'border-[#000000]/20 bg-[#F1F0F0] text-[#000000] hover:border-[#000000]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Truck className={`w-4 h-4 ${deliveryType === 'delivery' ? 'text-[#F1F0F0]' : 'text-[#132D0A]'}`} />
                    {deliveryType === 'delivery' && <Check className="w-4 h-4 text-[#F1F0F0]" />}
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em]">
                    Delivery Valencia
                  </p>
                  <p className={`text-[11px] mt-1 ${deliveryType === 'delivery' ? 'text-[#F1F0F0]/80' : 'text-[#000000]/65'}`}>
                    Costo según zona seleccionada.
                  </p>
                </div>
                <span className="mt-3 text-[11px] font-semibold tabular-nums">
                  {currentZone ? formatUSD(currentZone.costUSD) : 'Desde $2.50'}
                </span>
              </button>

              {/* Option 3: Agency (MRW / Tealca) */}
              <button
                type="button"
                onClick={() => setDeliveryType('agency')}
                className={`p-4 border text-left transition-colors cursor-pointer flex flex-col justify-between ${
                  deliveryType === 'agency'
                    ? 'border-[#132D0A] bg-[#132D0A] text-[#F1F0F0]'
                    : 'border-[#000000]/20 bg-[#F1F0F0] text-[#000000] hover:border-[#000000]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Building2 className={`w-4 h-4 ${deliveryType === 'agency' ? 'text-[#F1F0F0]' : 'text-[#132D0A]'}`} />
                    {deliveryType === 'agency' && <Check className="w-4 h-4 text-[#F1F0F0]" />}
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em]">
                    Envíos por Agencia
                  </p>
                  <p className={`text-[11px] mt-1 ${deliveryType === 'agency' ? 'text-[#F1F0F0]/80' : 'text-[#000000]/65'}`}>
                    MRW o Tealca a nivel nacional.
                  </p>
                </div>
                <span className="mt-3 text-[11px] font-semibold">
                  Cobro en Destino
                </span>
              </button>
            </div>

            {/* Sub-form 1: Pick up details */}
            {deliveryType === 'pickup' && (
              <div className="mt-4 p-4 border border-[#000000]/20 text-xs">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#132D0A] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#000000] block font-semibold uppercase tracking-wide">
                      Punto de Retiro: Tocuyito, Valencia, Venezuela
                    </strong>
                    <p className="text-[#000000]/70 mt-1 text-[11px] leading-relaxed">
                      Al enviar tu pedido por WhatsApp, te compartiremos la ubicación exacta y coordinaremos el horario que más te convenga para retirar tu prenda sin costo adicional.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Sub-form 2: Delivery in Valencia details */}
            {deliveryType === 'delivery' && (
              <div className="mt-4 p-4 border border-[#000000]/20 space-y-4 text-xs">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.12em] text-[#000000]/75 mb-1.5 font-semibold">
                    Selecciona tu Zona en Valencia *
                  </label>
                  <select
                    value={selectedZoneId}
                    onChange={(e) => setSelectedZoneId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#F1F0F0] border border-[#000000]/25 text-[#000000] focus:outline-hidden focus:border-[#132D0A]"
                  >
                    {deliveryZones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name} — Costo: {formatUSD(z.costUSD)} ({formatBs(z.costUSD)})
                      </option>
                    ))}
                  </select>
                </div>

                {currentZone && (
                  <div className="p-3 border border-[#132D0A] bg-[#132D0A]/5 flex items-center justify-between text-xs">
                    <span className="text-[#000000]/80">Costo aproximado para {currentZone.name}:</span>
                    <span className="font-semibold text-[#132D0A] tabular-nums">
                      ~{formatUSD(currentZone.costUSD)} (~{formatBs(currentZone.costUSD)})
                    </span>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.12em] text-[#000000]/75 mb-1.5 font-semibold">
                    Dirección exacta de entrega en Valencia *
                  </label>
                  <input
                    type="text"
                    placeholder="Urbanización, calle, número de casa/edificio, piso y punto de referencia"
                    value={deliveryStreetAddress}
                    onChange={(e) => setDeliveryStreetAddress(e.target.value)}
                    className={`w-full px-3.5 py-2.5 text-xs bg-[#F1F0F0] border text-[#000000] placeholder:text-[#000000]/40 focus:outline-hidden focus:border-[#132D0A] ${
                      errors.deliveryAddress ? 'border-[#000000] ring-1 ring-[#000000]' : 'border-[#000000]/25'
                    }`}
                  />
                  {errors.deliveryAddress && (
                    <span className="text-[11px] text-[#000000] font-semibold mt-1 block">
                      * {errors.deliveryAddress}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Sub-form 3: Agency Shipping (MRW o Tealca) */}
            {deliveryType === 'agency' && (
              <div className="mt-4 p-4 border border-[#000000]/20 space-y-4 text-xs">
                <div className="p-3 border border-[#132D0A] bg-[#132D0A]/5 text-[11px] text-[#000000]/85 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[#132D0A] shrink-0" />
                  <span>
                    El envío nacional se realiza con cobro en destino a la agencia Tealca o MRW que elijas.
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.12em] text-[#000000]/75 mb-1.5 font-semibold">
                    Agencia de tu preferencia *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setAgencyData({ ...agencyData, agency: 'MRW' })}
                      className={`py-2.5 px-3 border text-center font-semibold text-xs uppercase tracking-[0.14em] cursor-pointer transition-colors ${
                        agencyData.agency === 'MRW'
                          ? 'border-[#132D0A] bg-[#132D0A] text-[#F1F0F0]'
                          : 'border-[#000000]/25 bg-[#F1F0F0] text-[#000000]/75'
                      }`}
                    >
                      MRW
                    </button>
                    <button
                      type="button"
                      onClick={() => setAgencyData({ ...agencyData, agency: 'Tealca' })}
                      className={`py-2.5 px-3 border text-center font-semibold text-xs uppercase tracking-[0.14em] cursor-pointer transition-colors ${
                        agencyData.agency === 'Tealca'
                          ? 'border-[#132D0A] bg-[#132D0A] text-[#F1F0F0]'
                          : 'border-[#000000]/25 bg-[#F1F0F0] text-[#000000]/75'
                      }`}
                    >
                      Tealca
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.12em] text-[#000000]/70 mb-1">
                      Nombre del Receptor *
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Juan"
                      value={agencyData.firstName}
                      onChange={(e) => setAgencyData({ ...agencyData, firstName: e.target.value })}
                      className={`w-full px-3 py-2 text-xs bg-[#F1F0F0] border text-[#000000] ${
                        errors.agencyFirstName ? 'border-[#000000] ring-1 ring-[#000000]' : 'border-[#000000]/25'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.12em] text-[#000000]/70 mb-1">
                      Apellido del Receptor *
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Pérez"
                      value={agencyData.lastName}
                      onChange={(e) => setAgencyData({ ...agencyData, lastName: e.target.value })}
                      className={`w-full px-3 py-2 text-xs bg-[#F1F0F0] border text-[#000000] ${
                        errors.agencyLastName ? 'border-[#000000] ring-1 ring-[#000000]' : 'border-[#000000]/25'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.12em] text-[#000000]/70 mb-1">
                      Cédula de Identidad *
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. V-18.456.789"
                      value={agencyData.idNumber}
                      onChange={(e) => setAgencyData({ ...agencyData, idNumber: e.target.value })}
                      className={`w-full px-3 py-2 text-xs bg-[#F1F0F0] border text-[#000000] ${
                        errors.agencyId ? 'border-[#000000] ring-1 ring-[#000000]' : 'border-[#000000]/25'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.12em] text-[#000000]/70 mb-1">
                      Teléfono de Contacto *
                    </label>
                    <input
                      type="tel"
                      placeholder="Ej. 0414-9876543"
                      value={agencyData.phone || customerPhone}
                      onChange={(e) => setAgencyData({ ...agencyData, phone: e.target.value })}
                      className={`w-full px-3 py-2 text-xs bg-[#F1F0F0] border text-[#000000] ${
                        errors.agencyPhone ? 'border-[#000000] ring-1 ring-[#000000]' : 'border-[#000000]/25'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.12em] text-[#000000]/75 mb-1 font-semibold">
                    Dirección exacta de la agencia destino (Estado, Ciudad, Oficina) *
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Ej. Oficina Tealca San Cristóbal Centro, Av. Libertador #12-40, Edo. Táchira"
                    value={agencyData.destinationAddress}
                    onChange={(e) =>
                      setAgencyData({ ...agencyData, destinationAddress: e.target.value })
                    }
                    className={`w-full px-3 py-2 text-xs bg-[#F1F0F0] border text-[#000000] ${
                      errors.agencyAddress ? 'border-[#000000] ring-1 ring-[#000000]' : 'border-[#000000]/25'
                    }`}
                  />
                  {errors.agencyAddress && (
                    <span className="text-[11px] text-[#000000] font-semibold mt-1 block">
                      * {errors.agencyAddress}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Método de Pago */}
          <div className="space-y-3">
            <h3 className="font-editorial-subtitle text-lg text-[#132D0A] lowercase">
              3. método de pago
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('bolivares_bcv')}
                className={`p-4 border text-left transition-colors cursor-pointer ${
                  paymentMethod === 'bolivares_bcv'
                    ? 'bg-[#132D0A] border-[#132D0A] text-[#F1F0F0]'
                    : 'bg-[#F1F0F0] border-[#000000]/20 text-[#000000] hover:border-[#000000]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold uppercase tracking-[0.12em]">Bolívares (Tasa BCV)</span>
                  {paymentMethod === 'bolivares_bcv' && <Check className="w-4 h-4 text-[#F1F0F0]" />}
                </div>
                <p className={`text-[11px] leading-relaxed ${paymentMethod === 'bolivares_bcv' ? 'text-[#F1F0F0]/80' : 'text-[#000000]/65'}`}>
                  Pago Móvil o transferencia nacional a la tasa oficial del día ({exchangeRateBs} Bs/$).
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('divisas_cash')}
                className={`p-4 border text-left transition-colors cursor-pointer ${
                  paymentMethod === 'divisas_cash'
                    ? 'bg-[#132D0A] border-[#132D0A] text-[#F1F0F0]'
                    : 'bg-[#F1F0F0] border-[#000000]/20 text-[#000000] hover:border-[#000000]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold uppercase tracking-[0.12em]">Divisas (Efectivo/Promo)</span>
                  {paymentMethod === 'divisas_cash' && <Check className="w-4 h-4 text-[#F1F0F0]" />}
                </div>
                <p className={`text-[11px] leading-relaxed ${paymentMethod === 'divisas_cash' ? 'text-[#F1F0F0]/80' : 'text-[#000000]/65'}`}>
                  Dólares en efectivo contra entrega o Zelle. Válido para promociones en divisas.
                </p>
              </button>
            </div>
          </div>

          {/* Section 4: Final Summary */}
          <div className="p-4 border border-[#000000]/20 space-y-2 text-xs">
            <div className="flex justify-between text-[#000000]/70">
              <span>Subtotal Prendas:</span>
              <span className="font-semibold text-[#000000] tabular-nums">{formatUSD(cartSubtotalUSD)} ({formatBs(cartSubtotalUSD)})</span>
            </div>

            <div className="flex justify-between text-[#000000]/70">
              <span>Costo de Entrega:</span>
              <span className="font-semibold text-[#000000] tabular-nums">
                {deliveryType === 'pickup'
                  ? 'GRATIS ($0.00)'
                  : deliveryType === 'delivery'
                  ? `${formatUSD(deliveryCostUSD)} (${formatBs(deliveryCostUSD)})`
                  : 'Cobro en Destino'}
              </span>
            </div>

            <div className="flex justify-between text-[#000000]/55 text-[11px] pt-1">
              <span>Tasa del día (BCV):</span>
              <span>1 USD = {exchangeRateBs} Bs</span>
            </div>

            <div className="pt-3 border-t border-[#000000]/15 flex justify-between items-baseline">
              <span className="font-semibold uppercase tracking-[0.14em] text-[#000000]">TOTAL A PAGAR:</span>
              <div className="text-right">
                <span className="text-xl font-bold text-[#000000] tabular-nums block">
                  {formatUSD(totalUSD)}
                </span>
                <span className="text-xs font-semibold text-[#132D0A] tabular-nums">
                  ≈ {formatBs(totalUSD)}
                </span>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-1">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2.5 py-4 px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#F1F0F0] bg-[#132D0A] hover:bg-[#000000] transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-[#F1F0F0]" />
              <span>Finalizar y Enviar Pedido a WhatsApp</span>
            </button>

            <p className="text-[11px] text-[#000000]/60 text-center mt-2.5">
              Se abrirá WhatsApp con el mensaje estructurado para coordinar el pago (Zelle, Pago Móvil, Efectivo) y la entrega.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
