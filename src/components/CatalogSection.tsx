import React from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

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

  return (
    <section id="catalogo" className="bg-[#F1F0F0] text-[#000000] py-16 sm:py-24 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Luxury Editorial Header with Generous Negative Space */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-8 border-b border-[#000000]/20">
          <div className="space-y-2">
            <span className="text-[11px] font-semibold tracking-[0.22em] text-[#132D0A] uppercase block">
              Selección Editorial
            </span>
            <h2 className="font-editorial-title text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight text-[#000000] leading-none">
              CATÁLOGO OFICIAL
            </h2>
            <h3 className="font-editorial-subtitle text-xl sm:text-2xl text-[#132D0A] lowercase pt-1">
              prendas y accesorios con conversión diaria ({exchangeRateBs} bs/$).
            </h3>
          </div>

          {/* Minimal Editorial Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#000000]/50" />
            <input
              type="text"
              placeholder="Buscar prenda, color o modelo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 text-xs bg-[#F1F0F0] border border-[#000000]/25 text-[#000000] placeholder:text-[#000000]/45 focus:outline-hidden focus:border-[#132D0A] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#000000]/50 hover:text-[#000000] cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Clean Category Filters & Sort Row */}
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

          <div className="flex items-center justify-between lg:justify-end gap-5 text-xs text-[#000000]/70">
            <span className="tabular-nums font-medium">
              {sortedProducts.length} {sortedProducts.length === 1 ? 'pieza' : 'piezas'}
            </span>

            <div className="flex items-center gap-2 border border-[#000000]/20 px-3 py-1.5 bg-[#F1F0F0]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#132D0A]" />
              <select
                value={sortBy}
                aria-label="Ordenar prendas por"
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-xs text-[#000000] border-none cursor-pointer focus:ring-0 focus:outline-hidden font-medium"
              >
                <option value="featured" className="bg-[#F1F0F0] text-[#000000]">Destacados</option>
                <option value="price-asc" className="bg-[#F1F0F0] text-[#000000]">Precio: Menor a Mayor</option>
                <option value="price-desc" className="bg-[#F1F0F0] text-[#000000]">Precio: Mayor a Menor</option>
              </select>
            </div>
          </div>
        </div>

        {/* Floating Editorial Products Grid */}
        {sortedProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14 sm:gap-x-10 sm:gap-y-16">
            {sortedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 border border-[#000000]/15 p-10 bg-[#F1F0F0]">
            <h3 className="font-editorial-subtitle text-2xl text-[#000000] mb-2 lowercase">
              no se encontraron prendas.
            </h3>
            <p className="text-xs text-[#000000]/65 mb-6 max-w-sm mx-auto">
              No hay artículos que coincidan con &quot;{searchQuery}&quot; en esta categoría.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('Todos');
              }}
              className="px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F1F0F0] bg-[#132D0A] hover:bg-[#000000] transition-colors cursor-pointer"
            >
              Ver Todo el Catálogo
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
