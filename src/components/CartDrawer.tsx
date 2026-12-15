import React from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CutoutProductImage } from './CutoutProductImage';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    cartCount,
    cartSubtotalUSD,
    formatUSD,
    formatBs,
    updateCartQuantity,
    removeFromCart,
    exchangeRateBs,
    setIsCheckoutOpen,
  } = useStore();

  if (!isCartOpen) return null;

  const handleProceed = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bolsa de compras MOXIE"
      className="fixed inset-0 z-50 overflow-hidden bg-[#000000]/65 backdrop-blur-xs transition-opacity"
      onClick={() => setIsCartOpen(false)}
    >
      <div
        className="fixed inset-y-0 right-0 max-w-full flex pl-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-screen max-w-md bg-[#F1F0F0] text-[#000000] flex flex-col border-l border-[#000000]">
          {/* Editorial Forest Header */}
          <div className="p-5 bg-[#132D0A] text-[#F1F0F0] border-b border-[#000000] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-4 h-4 text-[#F1F0F0]" />
              <h2 className="font-editorial-title uppercase text-2xl tracking-wide leading-none text-[#F1F0F0]">
                BOLSA MOXIE
              </h2>
              <span className="text-[10px] font-semibold bg-[#F1F0F0] text-[#000000] px-2.5 py-0.5 tracking-[0.14em] uppercase tabular-nums">
                {cartCount} {cartCount === 1 ? 'PRENDA' : 'PRENDAS'}
              </span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              aria-label="Cerrar bolsa"
              className="p-1.5 text-[#F1F0F0]/80 hover:text-[#F1F0F0] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Delivery methods reminder bar */}
          <div className="px-5 py-2.5 bg-[#F1F0F0] border-b border-[#000000]/15 text-[11px] text-[#132D0A] font-medium flex items-center gap-2">
            <Truck className="w-3.5 h-3.5 shrink-0" />
            <span>Pick up Tocuyito · Delivery Valencia · MRW / Tealca</span>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 divide-y divide-[#000000]/15">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <ShoppingBag className="w-10 h-10 text-[#132D0A]/40 mb-4" />
                <h3 className="font-editorial-subtitle text-2xl text-[#000000] mb-2 lowercase">
                  tu bolsa está vacía.
                </h3>
                <p className="text-xs text-[#000000]/65 max-w-xs mb-6 leading-relaxed">
                  Explora las prendas del catálogo editorial y selecciona tu talla o color para armar tu pedido.
                </p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#F1F0F0] bg-[#132D0A] hover:bg-[#000000] transition-colors cursor-pointer"
                >
                  Ver Catálogo
                </button>
              </div>
            ) : (
              cart.map((item, index) => {
                const variantsText = Object.entries(item.selectedVariants)
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(' · ');

                return (
                  <div key={`${item.product.id}-${index}`} className="py-5 first:pt-0 last:pb-0 flex gap-4">
                    {/* Transparent Silhouette Thumbnail */}
                    <div className="w-20 h-20 flex items-center justify-center shrink-0 garment-shadow-wrap">
                      <CutoutProductImage
                        src={item.product.images?.[0] || '/src/assets/images/moxie_tshirt_black_1793892891603.jpg'}
                        alt={item.product.name}
                        loading="lazy"
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-editorial-subtitle text-lg text-[#000000] lowercase leading-tight truncate">
                            {item.product.name}
                          </h3>
                          <button
                            onClick={() => removeFromCart(item.product.id, item.selectedVariants)}
                            aria-label={`Eliminar ${item.product.name}`}
                            className="text-[#000000]/45 hover:text-[#000000] transition-colors p-1 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {variantsText && (
                          <p className="text-[11px] font-medium text-[#132D0A] mt-0.5">
                            {variantsText}
                          </p>
                        )}
                      </div>

                      {/* Pricing and Stepper */}
                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-[#000000]/25 bg-[#F1F0F0]">
                          <button
                            onClick={() =>
                              updateCartQuantity(
                                item.product.id,
                                item.quantity - 1,
                                item.selectedVariants
                              )
                            }
                            className="px-2.5 py-0.5 text-xs text-[#000000] hover:bg-[#000000]/10 cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-2 text-xs font-semibold tabular-nums min-w-[1.5rem] text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateCartQuantity(
                                item.product.id,
                                item.quantity + 1,
                                item.selectedVariants
                              )
                            }
                            className="px-2.5 py-0.5 text-xs text-[#000000] hover:bg-[#000000]/10 cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="text-sm font-bold text-[#000000] tabular-nums block">
                            {formatUSD(item.product.priceUSD * item.quantity)}
                          </span>
                          <span className="text-[11px] font-medium text-[#132D0A] tabular-nums">
                            {formatBs(item.product.priceUSD * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Subtotal & Checkout Trigger */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-[#000000]/20 bg-[#F1F0F0] space-y-4">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-[#000000]/70">
                  <span>Subtotal prendas (USD)</span>
                  <span className="font-bold text-[#000000] tabular-nums">{formatUSD(cartSubtotalUSD)}</span>
                </div>
                <div className="flex justify-between text-[#132D0A] font-semibold">
                  <span>Subtotal equivalente (Bs)</span>
                  <span className="tabular-nums">{formatBs(cartSubtotalUSD)}</span>
                </div>
                <div className="flex justify-between text-[#000000]/55 text-[11px] pt-1">
                  <span>Tasa oficial de cambio:</span>
                  <span>1$ = {exchangeRateBs} Bs</span>
                </div>
                <div className="flex justify-between text-[#000000]/55 text-[11px]">
                  <span>Método de entrega:</span>
                  <span>Se define en el siguiente paso</span>
                </div>
              </div>

              <button
                onClick={handleProceed}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#F1F0F0] bg-[#132D0A] hover:bg-[#000000] transition-colors cursor-pointer"
              >
                <span>Definir Entrega &amp; Pedir por WhatsApp</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
