import React, { useState } from 'react';
import { Plus, Check } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { isProductAvailable } from '../utils/variantHelpers';
import { ZineSparkle } from './ZineMarks';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, index = 0 }) => {
  const { setActiveProductModal, formatUSD, formatBs, addToCart } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const available = isProductAvailable(product);

  const handleQuickClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!available) {
      setActiveProductModal(product);
      return;
    }

    if (product.variants && product.variants.length > 0) {
      setActiveProductModal(product);
      return;
    }

    setIsAdding(true);
    addToCart(product, 1, {});
    setTimeout(() => setIsAdding(false), 900);
  };

  const primaryImage = product.images?.[0] || '/src/assets/images/moxie_tshirt_black_1793892891603.jpg';
  const sizeOptions = product.variants?.find((v) => v.name.toLowerCase() === 'talla')?.options;
  const issueNumber = String(index + 1).padStart(2, '0');
  const floatDelay = `${(index % 5) * -1.05}s`;

  return (
    <article
      onClick={() => setActiveProductModal(product)}
      className="group relative flex flex-col bg-transparent cursor-pointer select-none"
    >
      {/* Clean Unboxed Index Line */}
      <div className="flex items-center justify-between gap-2 pb-2 mb-2 text-[11px] font-semibold uppercase tracking-[0.16em]">
        <span className="inline-flex items-center gap-1.5 text-[#000000]/75">
          <ZineSparkle className="w-2.5 h-2.5 text-[#132D0A] shrink-0" />
          <span>{issueNumber} · {product.category}</span>
        </span>
        <span className={available ? 'text-[#132D0A]' : 'text-[#000000]/40'}>
          {available ? 'En Stock' : 'Agotado'}
        </span>
      </div>

      {/* Pure Freestanding Floating Garment Cutout (Zero Boxes, Zero Photo Frames) */}
      <div className="relative h-64 sm:h-72 flex items-center justify-center mb-4 bg-transparent">
        <div
          className="garment-float-stage w-full h-full flex items-center justify-center"
        >
          <div
            className="garment-float-motion w-full h-full flex items-center justify-center"
            style={{ animationDelay: floatDelay }}
          >
            <div className="garment-shadow-wrap w-full h-full flex items-center justify-center">
              <img
                src={primaryImage}
                alt={product.name}
                referrerPolicy="no-referrer"
                className={`garment-cutout-img max-h-full max-w-full w-auto h-auto object-contain transition-transform duration-500 ease-out ${
                  available ? '' : 'opacity-45 grayscale'
                }`}
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Unboxed Clean Editorial Typography */}
      <div className="flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-editorial-subtitle text-2xl sm:text-[1.65rem] text-[#000000] group-hover:text-[#132D0A] transition-colors leading-[1.05] lowercase line-clamp-1">
              {product.name}
            </h3>
            {product.badge && (
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#132D0A] shrink-0">
                {product.badge}
              </span>
            )}
          </div>

          <div className="mt-2 space-y-0.5 text-xs text-[#000000]/70 leading-relaxed">
            {sizeOptions && sizeOptions.length > 0 && (
              <p>Tallas: {sizeOptions.join(' · ')}</p>
            )}
            {product.sizingType === 'accessory_dimensions' && product.widthCm && product.lengthCm ? (
              <p>Medidas: {product.widthCm} cm × {product.lengthCm} cm</p>
            ) : null}
            {product.colors && product.colors.length > 0 && (
              <p className="line-clamp-1">Colores: {product.colors.join(' · ')}</p>
            )}
          </div>
        </div>

        {/* Minimal Hairline Price & Quick Select Row */}
        <div className="pt-3 border-t border-[#000000]/15 flex items-end justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-xl font-bold text-[#000000] tabular-nums">
                {formatUSD(product.priceUSD)}
              </span>
              {product.originalPriceUSD && product.originalPriceUSD > product.priceUSD && (
                <span className="text-xs text-[#000000]/45 line-through tabular-nums">
                  {formatUSD(product.originalPriceUSD)}
                </span>
              )}
            </div>
            <span className="text-xs font-semibold text-[#132D0A] block tabular-nums">
              ≈ {formatBs(product.priceUSD)}
            </span>
            {product.promoCashUSD && product.promoCashUSD > 0 && (
              <span className="inline-block mt-1.5 text-[11px] font-semibold text-[#F1F0F0] bg-[#132D0A] px-2 py-0.5 tabular-nums">
                Promo Divisas ${product.promoCashUSD}
              </span>
            )}
          </div>

          <button
            onClick={handleQuickClick}
            disabled={!available}
            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] px-3.5 py-2 transition-colors cursor-pointer shrink-0 ${
              !available
                ? 'bg-[#000000]/20 text-[#000000]/50 cursor-not-allowed'
                : isAdding
                ? 'bg-[#000000] text-[#F1F0F0]'
                : 'bg-[#132D0A] text-[#F1F0F0] hover:bg-[#000000]'
            }`}
          >
            {isAdding ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Listo</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>{available ? 'Seleccionar' : 'Agotado'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
