import React from 'react';
import { MessageCircle } from 'lucide-react';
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

export const Footer: React.FC = () => {
  const { settings, setIsAdminModalOpen } = useStore();
  const cleanPhone = (settings.whatsappNumber || '584244578410').replace(/[^0-9]/g, '');

  return (
    <footer className="bg-[#132D0A] text-[#F1F0F0] text-xs border-t border-[#000000]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-12 sm:py-14">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 pb-10 border-b border-[#F1F0F0]/20">
          <div className="text-center md:text-left space-y-2.5">
            <MoxieLogo variant="footer" />
            <p className="text-[#F1F0F0]/75 text-xs">
              Marca de ropa deportiva editorial contemporánea.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="https://instagram.com/moxievibe"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#F1F0F0]/30 hover:bg-[#F1F0F0] hover:text-[#000000] transition-colors"
            >
              <InstagramIcon className="w-4 h-4" />
              <span className="font-semibold text-xs">@moxievibe</span>
            </a>

            <a
              href="https://tiktok.com/@moxievibee"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#F1F0F0]/30 hover:bg-[#F1F0F0] hover:text-[#000000] transition-colors"
            >
              <TikTokIcon className="w-4 h-4" />
              <span className="font-semibold text-xs">@moxievibee</span>
            </a>

            <a
              href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent('Hola equipo MOXIE! Quiero comunicarme con ustedes.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F1F0F0] hover:bg-[#000000] text-[#000000] hover:text-[#F1F0F0] transition-colors font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="text-xs">WhatsApp: 0424-4578410</span>
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#F1F0F0]/70">
          <p>© {new Date().getFullYear()} {settings.storeName}. Valencia, Venezuela.</p>
          <div className="flex items-center gap-2">
            {/* Discreet admin access trigger preserved intact */}
            <button
              type="button"
              onClick={() => setIsAdminModalOpen(true)}
              className="w-2 h-2 rounded-full bg-[#F1F0F0]/40 hover:bg-[#F1F0F0] transition-colors cursor-default"
              aria-label="Panel privado"
            />
            <span className="tracking-[0.14em] uppercase">Actitud y Estilo</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
