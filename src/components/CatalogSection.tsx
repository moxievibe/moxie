import React, { useRef, useState } from 'react';
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight, LayoutGrid, GalleryHorizontalEnd } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';
import { ZineSparkle } from './ZineMarks';
import { KineticHeadline, ScrollReveal } from './MotionReveal';

export const CatalogSection: React.FC = () => {
  const {
    products,
    categories,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    exchangeRateBs,
  } = useStore();

  const [viewMode, setViewMode] = useState<'carousel' | 'grid'>('carousel');
  const carouselRef = useRef<HTMLDivElement>(null);

  const allCategories = ['Todos', ...categories];

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === 'Todos' || product.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch =
      searchQuery.trim() === '' ||
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false) ||
      (product.technicalSpecs?.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase())) ?? false) ||
      (product.colors?.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase())) ?? false) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-asc') return a.priceUSD - b.priceUSD;
    if (sortBy === 'price-desc') return b.priceUSD - a.priceUSD;
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    return 0;
  });

  const scrollCarousel = (dir: 'prev' | 'next') => {
    const el = carouselRef.current;
    if (!el) return;
    const step = Math.max(320, el.clientWidth * 0.72);
    el.scrollBy({ left: dir === 'next' ? step : -step, behavior: 'smooth' });
  };

  return (
    <section id="catalogo" className="bg-[#F1F0F0] text-[#000000] py-16 sm:py-24 scroll-mt-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Unboxed Fluid Kinetic Editorial Catalog Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-8 mb-8 border-b border-[#000000]/20">
          <div className="space-y-3">
            <ScrollReveal>
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] text-[#132D0A] uppercase">
                <ZineSparkle className="w-3.5 h-3.5 text-[#132D0A]" />
                <span>Archivo Editorial · Drop Vigente</span>
              </span>
            </ScrollReveal>

            <KineticHeadline parallaxDirection={1}>
              <h2 className="font-editorial-title text-5xl sm:text-7xl lg:text-8xl uppercase tracking-tight text-[#000000] leading-[0.88]">
                CATÁLOGO OFICIAL
              </h2>
            </KineticHeadline>

            <KineticHeadline delayMs={100} parallaxDirection={-1}>
              <h3 className="font-editorial-subtitle text-xl sm:text-2xl text-[#132D0A] lowercase">
                prendas flotantes y accesorios con conversión diaria ({exchangeRateBs} bs/$).
              </h3>
            </KineticHeadline>
          </div>

          {/* Search Input */}
          <ScrollReveal delayMs={120} className="w-full lg:w-80">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#000000]/55" />
              <input
                type="text"
                placeholder="Buscar prenda, color o modelo..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-8 py-3 text-xs bg-[#F1F0F0] border border-[#000000]/30 text-[#000000] placeholder:text-[#000000]/45 focus:outline-hidden focus:border-[#132D0A] transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#000000]/55 hover:text-[#000000] cursor-pointer"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </ScrollReveal>
        </div>

        {/* Category Filters, Sort & Smooth Carousel / Grid Controls */}
        <ScrollReveal delayMs={140}>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-10 mb-10 border-b border-[#000000]/10">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
              {allCategories.map((cat) => {
                const isActive = selectedCategory.toLowerCase() === cat.toLowerCase();
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-5 py-2 text-xs font-semibold tracking-[0.14em] uppercase whitespace-nowrap transition-colors cursor-pointer border ${
                      isActive
                        ? 'bg-[#132D0A] text-[#F1F0F0] border-[#132D0A]'
                        : 'bg-[#F1F0F0] text-[#000000] border-[#000000]/20 hover:border-[#000000]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 text-xs text-[#000000]/80">
              <span className="tabular-nums font-semibold uppercase tracking-[0.12em] mr-1">
                {sortedProducts.length} {sortedProducts.length === 1 ? 'pieza' : 'piezas'}
              </span>

              {/* Carousel vs Grid Switch */}
              <div className="inline-flex items-center border border-[#000000]/25 p-0.5 bg-[#F1F0F0]">
                <button
                  type="button"
                  onClick={() => setViewMode('carousel')}
                  aria-label="Vista Carrusel"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] cursor-pointer transition-colors ${
                    viewMode === 'carousel'
                      ? 'bg-[#132D0A] text-[#F1F0F0]'
                      : 'text-[#000000]/70 hover:text-[#000000]'
                  }`}
                >
                  <GalleryHorizontalEnd className="w-3.5 h-3.5" />
                  <span>Carrusel</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Vista Cuadrícula"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] cursor-pointer transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-[#132D0A] text-[#F1F0F0]'
                      : 'text-[#000000]/70 hover:text-[#000000]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Grilla</span>
                </button>
              </div>

              {/* Sort Selector */}
              <div className="flex items-center gap-2 border border-[#000000]/25 px-3 py-1.5 bg-[#F1F0F0]">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#132D0A]" />
                <select
                  value={sortBy}
                  aria-label="Ordenar prendas por"
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-transparent text-xs text-[#000000] border-none cursor-pointer focus:ring-0 focus:outline-hidden font-semibold"
                >
                  <option value="featured" className="bg-[#F1F0F0] text-[#000000]">Destacados</option>
                  <option value="price-asc" className="bg-[#F1F0F0] text-[#000000]">Precio: Menor a Mayor</option>
                  <option value="price-desc" className="bg-[#F1F0F0] text-[#000000]">Precio: Mayor a Menor</option>
                </select>
              </div>

              {/* Smooth Carousel Prev/Next Controls */}
              {viewMode === 'carousel' && sortedProducts.length > 1 && (
                <div className="inline-flex items-center gap-1.5 ml-1">
                  <button
                    type="button"
                    onClick={() => scrollCarousel('prev')}
                    aria-label="Desplazar catálogo a la izquierda"
                    className="p-2 border border-[#000000]/30 bg-[#F1F0F0] text-[#000000] hover:bg-[#132D0A] hover:text-[#F1F0F0] hover:border-[#132D0A] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCarousel('next')}
                    aria-label="Desplazar catálogo a la derecha"
                    className="p-2 border border-[#000000]/30 bg-[#F1F0F0] text-[#000000] hover:bg-[#132D0A] hover:text-[#F1F0F0] hover:border-[#132D0A] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* Products Display: Smooth Horizontal Floating Carousel OR Airy Floating Grid */}
        {sortedProducts.length > 0 ? (
          viewMode === 'carousel' ? (
            <div className="relative">
              <div
                ref={carouselRef}
                className="flex gap-8 sm:gap-10 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-8 pt-2 scrollbar-none"
              >
                {sortedProducts.map((product, index) => (
                  <div
                    key={product.id}
                    className="w-[82vw] sm:w-[46vw] lg:w-[31%] shrink-0 snap-start"
                  >
                    <ScrollReveal delayMs={Math.min(index * 70, 280)}>
                      <ProductCard product={product} index={index} />
                    </ScrollReveal>
                  </div>
                ))}
              </div>

              {/* Subtle Editorial Scroll Hint */}
              <div className="mt-2 pt-3 border-t border-[#000000]/10 flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#000000]/55">
                <span>Desliza horizontalmente o usa las flechas</span>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className="text-[#132D0A] font-semibold hover:underline cursor-pointer"
                >
                  Ver todas en cuadrícula →
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16 sm:gap-x-10 sm:gap-y-20">
              {sortedProducts.map((product, index) => (
                <ScrollReveal key={product.id} delayMs={Math.min((index % 3) * 80, 240)}>
                  <ProductCard product={product} index={index} />
                </ScrollReveal>
              ))}
            </div>
          )
        ) : (
          <div className="text-center py-20 border border-[#000000]/20 p-10 bg-[#F1F0F0]">
            <h3 className="font-editorial-subtitle text-3xl text-[#000000] mb-2 lowercase">
              no se encontraron prendas.
            </h3>
            <p className="text-xs text-[#000000]/70 mb-6 max-w-sm mx-auto">
              No hay artículos que coincidan con &quot;{searchQuery}&quot; en esta categoría.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('Todos');
              }}
              className="px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#F1F0F0] bg-[#132D0A] hover:bg-[#000000] transition-colors cursor-pointer"
            >
              Ver Todo el Catálogo
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
