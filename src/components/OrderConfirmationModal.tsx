import React from 'react';
import { Printer, ArrowRight, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { MoxieLogo } from './MoxieLogo';

export const OrderConfirmationModal: React.FC = () => {
  const {
    activeOrderConfirmation,
    setActiveOrderConfirmation,
    formatUSD,
    formatBs,
    settings,
  } = useStore();

  if (!activeOrderConfirmation) return null;

  const order = activeOrderConfirmation;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirmation-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#000000]/75 backdrop-blur-xs overflow-y-auto"
      onClick={() => setActiveOrderConfirmation(null)}
    >
      <div
        className="relative bg-[#F1F0F0] text-[#000000] w-full max-w-lg border border-[#000000] overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Forest Green Banner with Untouched MOXIE Badge */}
        <div className="bg-[#132D0A] text-[#F1F0F0] p-6 text-center relative border-b border-[#000000]">
          <button
            onClick={() => setActiveOrderConfirmation(null)}
            aria-label="Cerrar confirmación"
            className="absolute top-4 right-4 p-1.5 text-[#F1F0F0]/80 hover:text-[#F1F0F0] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <MoxieLogo variant="badge" className="w-16 h-16 mx-auto mb-3" />
          <h2 id="confirmation-modal-title" className="font-editorial-title uppercase text-2xl sm:text-3xl text-[#F1F0F0] leading-none">
            ¡PEDIDO REGISTRADO CON ÉXITO!
          </h2>
          <p className="text-xs text-[#F1F0F0]/75 mt-2">
            Tu solicitud para {settings.storeName} ha sido preparada para WhatsApp.
          </p>
        </div>

        {/* Order Ticket */}
        <div className="p-6 sm:p-8 space-y-6 bg-[#F1F0F0]">
          <div className="border border-[#000000]/20 p-4 space-y-3 text-xs">
            <div className="flex justify-between items-center pb-2.5 border-b border-[#000000]/15">
              <span className="text-[#000000]/60 uppercase tracking-[0.12em]">Orden ID:</span>
              <span className="font-bold text-[#132D0A] text-sm tracking-wider">
                {order.id}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-[#000000]/60">Fecha:</span>
              <span className="text-[#000000] font-medium">{order.date}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-[#000000]/60">Cliente:</span>
              <span className="text-[#000000] font-medium">{order.customer.name}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-[#000000]/60">Método de Entrega:</span>
              <span className="text-[#000000] font-medium capitalize">
                {order.delivery.type === 'pickup'
                  ? 'Pick Up en Tocuyito'
                  : order.delivery.type === 'delivery'
                  ? `Delivery Valencia (${order.delivery.deliveryZoneName})`
                  : `Agencia ${order.delivery.agencyData?.agency || 'MRW/Tealca'}`}
              </span>
            </div>

            <div className="pt-2.5 border-t border-[#000000]/15 space-y-1.5">
              <p className="font-semibold text-[#132D0A] uppercase tracking-[0.12em] text-[10px]">
                Prendas Seleccionadas:
              </p>
              {order.items.map((it, idx) => (
                <div key={idx} className="flex justify-between text-[#000000]/80 text-xs">
                  <span>
                    {it.quantity}x {it.product.name}
                  </span>
                  <span className="tabular-nums font-semibold text-[#000000]">
                    {formatUSD(it.product.priceUSD * it.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#000000]/15 flex justify-between items-baseline font-semibold text-sm">
              <span className="text-[#000000] uppercase tracking-[0.12em]">TOTAL:</span>
              <div className="text-right">
                <span className="text-base font-bold text-[#000000] tabular-nums block">
                  {formatUSD(order.totalUSD)}
                </span>
                <span className="text-xs font-semibold text-[#132D0A] tabular-nums">
                  ≈ {formatBs(order.totalUSD)}
                </span>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handlePrint}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#000000] bg-[#F1F0F0] border border-[#000000] hover:bg-[#000000] hover:text-[#F1F0F0] transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Ticket</span>
            </button>

            <button
              onClick={() => setActiveOrderConfirmation(null)}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#F1F0F0] bg-[#132D0A] hover:bg-[#000000] transition-colors cursor-pointer"
            >
              <span>Volver a la Tienda</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
