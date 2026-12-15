import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { MoxieLogo } from './MoxieLogo';

const InstagramIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const TikTokIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.49 6.27 6.27 0 0 0 1.87-4.49V8.58a8.28 8.28 0 0 0 4.79 1.54V6.69z" />
  </svg>
);

export const Navbar: React.FC = () => {
  const {
    cartCount,
    setIsCartOpen,
    setIsAdminModalOpen,
    exchangeRateBs,
  } = useStore();

  return (
    <header className="sticky top-0 z-40 bg-[#132D0A] border-b border-[#000000]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Untouched MOXIE Logo */}
        <a
          href="#"
          onDoubleClick={(e) => {
            e.preventDefault();
            setIsAdminModalOpen(true);
          }}
          className="hover:opacity-85 transition-opacity shrink-0"
        >
          <MoxieLogo variant="header" />
        </a>

        {/* Zone 2: Minimalist Editorial Magazine Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-medium tracking-[0.16em] uppercase text-[#F1F0F0]">
          <a
            href="#"
            className="hover:opacity-70 transition-opacity whitespace-nowrap shrink-0"
          >
            Inicio
          </a>
          <a
            href="#catalogo"
            className="hover:opacity-70 transition-opacity whitespace-nowrap shrink-0"
          >
            Catálogo
          </a>
          <a
            href="#envios"
            className="hover:opacity-70 transition-opacity whitespace-nowrap shrink-0"
          >
            Envíos
          </a>

          <div className="flex items-center gap-3 pl-6 border-l border-[#F1F0F0]/25">
            <a
              href="https://instagram.com/moxievibe"
              target="_blank"
              rel="noopener noreferrer"
              title="Instagram @moxievibe"
              className="p-1.5 text-[#F1F0F0] hover:opacity-70 transition-opacity"
              aria-label="Instagram de MOXIE @moxievibe"
            >
              <InstagramIcon className="w-4 h-4" />
            </a>

            <a
              href="https://tiktok.com/@moxievibee"
              target="_blank"
              rel="noopener noreferrer"
              title="TikTok @moxievibee"
              className="p-1.5 text-[#F1F0F0] hover:opacity-70 transition-opacity"
              aria-label="TikTok de MOXIE @moxievibee"
            >
              <TikTokIcon className="w-4 h-4" />
            </a>
          </div>
        </nav>

        {/* Zone 3: BCV Rate & Editorial Bag CTA */}
        <div className="flex items-center gap-5 shrink-0">
          <div className="hidden sm:flex flex-col text-right text-[11px] leading-tight pr-4 border-r border-[#F1F0F0]/25">
            <span className="text-[#F1F0F0]/70 uppercase tracking-[0.14em] text-[10px]">Tasa BCV</span>
            <span className="font-semibold text-[#F1F0F0] tabular-nums">1$ = {exchangeRateBs} Bs</span>
          </div>

          <button
            onClick={() => setIsCartOpen(true)}
            aria-label={`Bolsa de compras con ${cartCount} prendas`}
            className="relative inline-flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#000000] bg-[#F1F0F0] hover:bg-[#F1F0F0]/90 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Bolsa</span>
            <span className="inline-flex items-center justify-center bg-[#132D0A] text-[#F1F0F0] text-[10px] font-semibold px-1.5 py-0.5 min-w-[20px] tabular-nums">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
