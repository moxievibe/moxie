import React, { useState } from 'react';
import { Plus, Check } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { isProductAvailable } from '../utils/variantHelpers';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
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

  return (
    <article
      onClick={() => setActiveProductModal(product)}
      className="group relative flex flex-col bg-transparent cursor-pointer select-none"
    >
      {/* Floating Elevated Garment Frame (Zero heavy boxes, zero rigid borders) */}
      <div className="editorial-float-media relative aspect-[4/3] bg-[#F1F0F0] overflow-hidden mb-5">
        <img
          src={primaryImage}
          alt={product.name}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
            available ? 'group-hover:scale-[1.04]' : 'opacity-45 grayscale'
          }`}
          loading="lazy"
        />

        {/* Quiet Floating Quick-Action Trigger on Hover / Tap */}
        <div className="absolute inset-x-0 bottom-0 p-3 flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <button
            onClick={handleQuickClick}
            disabled={!available}
            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] px-3.5 py-2 transition-colors pointer-events-auto cursor-pointer ${
              !available
                ? 'bg-[#000000]/80 text-[#F1F0F0] cursor-not-allowed'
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

      {/* Unboxed Editorial Typography Directly on Smoke White Canvas */}
      <div className="flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Unboxed Metadata Line */}
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium tracking-[0.14em] uppercase text-[#000000]/65 mb-1.5">
            <span>
              {product.category}
              <span aria-hidden="true"> · </span>
              <span className={available ? 'text-[#132D0A] font-semibold' : 'text-[#000000]/50'}>
                {available ? 'En Stock' : 'Agotado'}
              </span>
            </span>
            {product.badge && (
              <span className="text-[#132D0A] font-semibold">{product.badge}</span>
            )}
          </div>

          {/* Product Subtitle/Name in Anton lowercase */}
          <h3 className="font-editorial-subtitle text-xl sm:text-2xl text-[#000000] group-hover:text-[#132D0A] transition-colors leading-tight lowercase line-clamp-1">
            {product.name}
          </h3>

          {/* Clean Dimensions / Colors / Sizes Details in Open Sauce */}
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

        {/* Minimal Hairline Price Footer */}
        <div className="pt-3 border-t border-[#000000]/15 flex items-baseline justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-lg font-bold text-[#000000] tabular-nums">
                {formatUSD(product.priceUSD)}
              </span>
              {product.originalPriceUSD && product.originalPriceUSD > product.priceUSD && (
                <span className="text-xs text-[#000000]/45 line-through tabular-nums">
                  {formatUSD(product.originalPriceUSD)}
                </span>
              )}
            </div>
            <span className="text-xs font-medium text-[#132D0A] block tabular-nums">
              ≈ {formatBs(product.priceUSD)}
            </span>
          </div>

          {product.promoCashUSD && product.promoCashUSD > 0 ? (
            <span className="text-[11px] font-semibold text-[#F1F0F0] bg-[#132D0A] px-2.5 py-1 tabular-nums shrink-0">
              Promo Divisas ${product.promoCashUSD}
            </span>
          ) : (
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#000000]/45">
              MOXIE
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
