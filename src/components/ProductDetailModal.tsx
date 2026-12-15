import React, { useState, useEffect } from 'react';
import { X, Check, ShoppingBag, MessageCircle, Ruler } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { isVariantAvailable, isProductAvailable } from '../utils/variantHelpers';
import { CutoutProductImage } from './CutoutProductImage';

export const ProductDetailModal: React.FC = () => {
  const {
    activeProductModal,
    setActiveProductModal,
    addToCart,
    formatUSD,
    formatBs,
    settings,
  } = useStore();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState<number>(1);
  const [addedSuccess, setAddedSuccess] = useState<boolean>(false);
  const [showSizeGuide, setShowSizeGuide] = useState<boolean>(false);

  useEffect(() => {
    if (activeProductModal) {
      setActiveImageIndex(0);
      const initial: Record<string, string> = {};
      const colors = activeProductModal.variants?.find((v) => v.name.toLowerCase() === 'color')?.options || [];
      const sizes = activeProductModal.variants?.find((v) => v.name.toLowerCase() === 'talla')?.options || [];

      // Find first variant combination that is actually in stock
      let foundAvailable = false;
      if (colors.length > 0 && sizes.length > 0) {
        for (const c of colors) {
          for (const s of sizes) {
            if (isVariantAvailable(activeProductModal, c, s)) {
              initial['Color'] = c;
              initial['Talla'] = s;
              foundAvailable = true;
              break;
            }
          }
          if (foundAvailable) break;
        }
      }

      if (!foundAvailable) {
        activeProductModal.variants?.forEach((v) => {
          if (v.options.length > 0) {
            initial[v.name] = v.options[0];
          }
        });
      }

      setSelectedVariants(initial);
      setQuantity(1);
      setAddedSuccess(false);
      setShowSizeGuide(false);
    }
  }, [activeProductModal]);

  // Handle ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProductModal(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setActiveProductModal]);

  if (!activeProductModal) return null;

  const product = activeProductModal;
  const isOverallInStock = isProductAvailable(product);
  const selectedColor = selectedVariants['Color'] || '';
  const selectedSize = selectedVariants['Talla'] || '';
  const isCurrentVariantInStock = isVariantAvailable(product, selectedColor, selectedSize);

  const images = product.images?.length > 0 ? product.images : ['/src/assets/images/moxie_tshirt_black_1793892891603.jpg'];
  const activeImage = images[activeImageIndex] || images[0];

  const handleAddToCart = () => {
    if (!isOverallInStock || !isCurrentVariantInStock) return;
    addToCart(product, quantity, selectedVariants);
    setAddedSuccess(true);
    setTimeout(() => {
      setAddedSuccess(false);
      setActiveProductModal(null);
    }, 900);
  };

  const handleWhatsAppInquiry = () => {
    const variantText = Object.entries(selectedVariants)
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ');
    const message =
      `Hola equipo MOXIE! Quiero consultar sobre esta prenda:\n\n` +
      `🔥 *${product.name}*\n` +
      (variantText ? `▫️ Variantes: ${variantText}\n` : '') +
      `▫️ Cantidad: ${quantity}\n` +
      `▫️ Precio: ${formatUSD(product.priceUSD * quantity)} [${formatBs(product.priceUSD * quantity)}]\n\n` +
      `¿Tienen disponibilidad para entrega en Valencia o envío nacional? Gracias.`;

    const url = `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#000000]/75 backdrop-blur-xs overflow-y-auto"
      onClick={() => setActiveProductModal(null)}
    >
      <div
        className="relative bg-[#F1F0F0] text-[#000000] w-full max-w-4xl border-2 border-[#000000] overflow-hidden my-4 sm:my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={() => setActiveProductModal(null)}
          aria-label="Cerrar modal"
          className="absolute top-4 right-4 z-20 p-2 text-[#F1F0F0] bg-[#132D0A] hover:bg-[#000000] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 max-h-[88vh] overflow-y-auto">
          {/* Left Column: Clean Floating Editorial Gallery */}
          <div className="md:col-span-6 bg-[#F1F0F0] p-6 sm:p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#000000]/15">
            <div>
              <div className="relative aspect-[4/3] bg-transparent flex items-center justify-center">
                <div className="garment-float-stage w-full h-full flex items-center justify-center">
                  <div className="garment-float-motion w-full h-full flex items-center justify-center">
                    <div className="garment-shadow-wrap w-full h-full flex items-center justify-center">
                      <CutoutProductImage
                        src={activeImage}
                        alt={product.name}
                        loading="eager"
                      />
                    </div>
                  </div>
                </div>

                {/* Stock Status Tag */}
                <div className="absolute top-0 left-0">
                  {isOverallInStock ? (
                    <span className="inline-flex items-center bg-[#132D0A] text-[#F1F0F0] text-[10px] font-semibold px-3 py-1 tracking-[0.18em] uppercase">
                      En Stock
                    </span>
                  ) : (
                    <span className="inline-flex items-center bg-[#000000] text-[#F1F0F0] text-[10px] font-semibold px-3 py-1 tracking-[0.18em] uppercase">
                      Agotado
                    </span>
                  )}
                </div>
              </div>

              {/* Thumbnails Gallery (Transparent Silhouettes) */}
              {images.length > 1 && (
                <div className="flex gap-3 mt-5 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative w-16 h-16 p-1 bg-transparent transition-all shrink-0 cursor-pointer flex items-center justify-center border-b-2 ${
                        activeImageIndex === idx
                          ? 'border-[#132D0A] opacity-100 scale-105'
                          : 'border-transparent opacity-55 hover:opacity-100'
                      }`}
                    >
                      <CutoutProductImage
                        src={img}
                        alt={`Vista ${idx + 1}`}
                        loading="lazy"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="hidden md:flex items-center justify-between pt-6 mt-6 border-t border-[#000000]/15 text-[10px] uppercase tracking-[0.18em] text-[#000000]/55">
              <span>MOXIE ARCHIVE</span>
              <span>VALENCIA · VZLA</span>
            </div>
          </div>

          {/* Right Column: Editorial Purchase Module */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between bg-[#F1F0F0]">
            <div>
              {/* Category & Badge */}
              <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.18em] uppercase text-[#132D0A] mb-2 pr-8">
                <span>{product.category}</span>
                {product.badge && (
                  <span className="text-[#F1F0F0] bg-[#132D0A] px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em]">
                    {product.badge}
                  </span>
                )}
              </div>

              {/* Product Main Title in Anton UPPERCASE */}
              <h2
                id="pdp-modal-title"
                className="font-editorial-title text-3xl sm:text-4xl uppercase tracking-tight text-[#000000] leading-none mb-5"
              >
                {product.name}
              </h2>

              {/* Dual Price Display & Promo Divisas */}
              <div className="mb-6 py-4 border-y border-[#000000]/20">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-[#000000] tabular-nums">
                    {formatUSD(product.priceUSD)}
                  </span>
                  {product.originalPriceUSD && product.originalPriceUSD > product.priceUSD && (
                    <span className="text-sm text-[#000000]/45 line-through tabular-nums">
                      {formatUSD(product.originalPriceUSD)}
                    </span>
                  )}
                </div>
                <div className="text-sm text-[#132D0A] mt-1 font-semibold tabular-nums">
                  ≈ {formatBs(product.priceUSD)}{' '}
                  <span className="text-[11px] text-[#000000]/60 font-normal">
                    (Tasa del día: 1$ = {settings.exchangeRateBs} Bs)
                  </span>
                </div>

                {/* Promo Divisas Module */}
                {product.promoCashUSD && product.promoCashUSD > 0 && (
                  <div className="mt-3 pt-3 border-t border-[#000000]/10 flex flex-wrap items-center gap-2.5">
                    <span className="px-2.5 py-1 bg-[#132D0A] text-[#F1F0F0] font-semibold text-xs tabular-nums">
                      Promo Divisas ${product.promoCashUSD}
                    </span>
                    <span className="text-[11px] text-[#000000]/75">
                      Precio especial en efectivo divisas
                    </span>
                  </div>
                )}
              </div>

              {/* Accessory Dimensions Display */}
              {product.sizingType === 'accessory_dimensions' && product.widthCm && product.lengthCm && (
                <div className="mb-6 py-2.5 px-3 border border-[#000000]/20 flex items-center justify-between text-xs">
                  <span className="text-[#000000]/65 uppercase tracking-[0.14em] font-semibold">Dimensiones</span>
                  <span className="text-[#000000] font-semibold tabular-nums">
                    {product.widthCm} cm (Ancho) × {product.lengthCm} cm (Largo)
                  </span>
                </div>
              )}

              {/* Optional Description */}
              {product.description && (
                <p className="text-xs sm:text-sm text-[#000000]/80 leading-relaxed mb-6">
                  {product.description}
                </p>
              )}

              {/* Variant Selectors (Talla / Color) */}
              {product.variants && product.variants.length > 0 && (
                <div className="space-y-5 mb-6">
                  {product.variants.map((v) => {
                    const isTalla = v.name.toLowerCase() === 'talla';
                    const isColor = v.name.toLowerCase() === 'color';

                    return (
                      <div key={v.name}>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[#000000]/70">
                            {v.name}: <span className="text-[#000000]">{selectedVariants[v.name]}</span>
                          </label>

                          {isTalla && product.sizeGuide && (
                            <button
                              type="button"
                              onClick={() => setShowSizeGuide(!showSizeGuide)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#132D0A] hover:underline cursor-pointer"
                            >
                              <Ruler className="w-3.5 h-3.5" />
                              <span>{showSizeGuide ? 'Ocultar Medidas' : 'Guía de Tallas (cm)'}</span>
                            </button>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {v.options.map((opt) => {
                            const isSelected = selectedVariants[v.name] === opt;
                            const inStock = isTalla
                              ? isVariantAvailable(product, selectedColor, opt)
                              : isColor
                              ? isVariantAvailable(product, opt, selectedSize)
                              : true;

                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  setSelectedVariants((prev) => ({ ...prev, [v.name]: opt }))
                                }
                                className={`px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                                  isSelected
                                    ? inStock
                                      ? 'bg-[#132D0A] text-[#F1F0F0] border-[#132D0A]'
                                      : 'bg-[#000000]/15 text-[#000000] border-[#000000]'
                                    : inStock
                                    ? 'bg-[#F1F0F0] text-[#000000] border-[#000000]/25 hover:border-[#132D0A]'
                                    : 'bg-[#F1F0F0] text-[#000000]/40 border-[#000000]/15'
                                }`}
                              >
                                <span className={!inStock ? 'line-through' : ''}>{opt}</span>
                                {!inStock && (
                                  <span className="text-[10px] font-normal text-[#000000]/55 no-underline">
                                    (Agotado)
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Interactive Size Guide Table */}
              {showSizeGuide && product.sizeGuide && (
                <div className="mb-6 p-4 bg-[#F1F0F0] border border-[#132D0A] text-xs">
                  <div className="flex items-center gap-1.5 text-[#132D0A] font-semibold uppercase tracking-[0.14em] mb-3">
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Tabla de Medidas Oficiales MOXIE (cm)</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[#000000] text-[11px]">
                      <thead>
                        <tr className="border-b border-[#000000]/20 text-[#000000]/60 uppercase">
                          <th className="py-1.5 px-2">Talla</th>
                          <th className="py-1.5 px-2">Pecho</th>
                          <th className="py-1.5 px-2">Largo</th>
                          {product.sizeGuide[0].sleeveCm && <th className="py-1.5 px-2">Manga</th>}
                          {product.sizeGuide[0].waistCm && <th className="py-1.5 px-2">Cintura</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {product.sizeGuide.map((sg) => (
                          <tr key={sg.size} className="border-b border-[#000000]/10">
                            <td className="py-1.5 px-2 font-semibold">{sg.size}</td>
                            <td className="py-1.5 px-2">{sg.chestCm} cm</td>
                            <td className="py-1.5 px-2">{sg.lengthCm} cm</td>
                            {sg.sleeveCm && <td className="py-1.5 px-2">{sg.sleeveCm} cm</td>}
                            {sg.waistCm && <td className="py-1.5 px-2">{sg.waistCm} cm</td>}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-[10px] text-[#000000]/60 mt-2">
                    * Medidas tomadas en plano. Corte boxy/oversized estándar.
                  </p>
                </div>
              )}

              {/* Technical Specifications */}
              {product.technicalSpecs && product.technicalSpecs.length > 0 && (
                <div className="mb-6 pt-4 border-t border-[#000000]/15">
                  <h3 className="font-editorial-subtitle text-base text-[#132D0A] mb-2 lowercase">
                    especificaciones del producto
                  </h3>
                  <ul className="text-xs text-[#000000]/75 space-y-1 list-disc list-inside leading-relaxed">
                    {product.technicalSpecs.map((spec, i) => (
                      <li key={i}>{spec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Action Bar */}
            <div className="pt-5 border-t border-[#000000]/20 space-y-3">
              <div className="flex items-center gap-3">
                {/* Quantity */}
                <div className="inline-flex items-center bg-[#F1F0F0] border border-[#000000]/30">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || !isOverallInStock}
                    className="px-3 py-2.5 text-sm text-[#000000] hover:bg-[#000000]/10 disabled:opacity-35 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-2.5 text-xs font-semibold tabular-nums min-w-[2rem] text-center">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    disabled={!isOverallInStock || !isCurrentVariantInStock}
                    className="px-3 py-2.5 text-sm text-[#000000] hover:bg-[#000000]/10 disabled:opacity-35 cursor-pointer"
                  >
                    +
                  </button>
                </div>

                {/* Primary Add to Cart Button */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!isOverallInStock || !isCurrentVariantInStock}
                  className={`flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    !isOverallInStock || !isCurrentVariantInStock
                      ? 'bg-[#000000]/15 text-[#000000]/45 cursor-not-allowed border border-[#000000]/15'
                      : addedSuccess
                      ? 'bg-[#000000] text-[#F1F0F0]'
                      : 'bg-[#132D0A] text-[#F1F0F0] hover:bg-[#000000]'
                  }`}
                >
                  {addedSuccess ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Prenda en la Bolsa</span>
                    </>
                  ) : !isOverallInStock ? (
                    <span>Prenda Agotada</span>
                  ) : !isCurrentVariantInStock ? (
                    <span>Agotado en esta combinación</span>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Agregar a la Bolsa ({formatUSD(product.priceUSD * quantity)})</span>
                    </>
                  )}
                </button>
              </div>

              {/* Direct WhatsApp Consultation */}
              <button
                type="button"
                onClick={handleWhatsAppInquiry}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#000000] bg-[#F1F0F0] hover:bg-[#000000] hover:text-[#F1F0F0] border border-[#000000] transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Consultar o Pedir por WhatsApp</span>
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-[0.12em] text-[#000000]/60 pt-1">
                <span>Pick up Tocuyito (Gratis)</span>
                <span>Delivery Valencia</span>
                <span>MRW / Tealca</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
