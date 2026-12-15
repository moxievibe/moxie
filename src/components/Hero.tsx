import React from 'react';
import { ArrowUpRight, MapPin, Truck, ShieldCheck, Instagram, MessageCircle, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Hero: React.FC = () => {
  const { settings } = useStore();
  const videoSrc = '/assets/aistudio/IMG_2987_489d99f7.MOV';
  const cleanPhone = (settings.whatsappNumber || '584244578410').replace(/[^0-9]/g, '');

  return (
    <>
      {/* 1. Luxury Sport-Chic Editorial Magazine Cover */}
      <section className="bg-[#F1F0F0] text-[#000000] border-b border-[#000000]/15 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-16 lg:pb-20 select-none">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          {/* Top Editorial Masthead Rule */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-8 sm:mb-12 border-b border-[#000000]/20 text-[11px] font-medium tracking-[0.2em] uppercase text-[#000000]/70">
            <span>MOXIE JOURNAL · EDICIÓN CONTEMPORÁNEA</span>
            <span className="text-[#132D0A] font-semibold">VALENCIA · VENEZUELA</span>
          </div>

          {/* Minimalist 12-Column Editorial Spread */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Editorial Typography Column */}
            <div className="lg:col-span-5 flex flex-col justify-between py-2">
              <div className="space-y-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#132D0A]">
                  Colección Deportiva
                </p>

                <h1 className="font-editorial-title text-6xl sm:text-7xl lg:text-[5.5rem] leading-[0.92] tracking-tight text-[#000000] uppercase">
                  ACTITUD Y ESTILO
                </h1>

                <h3 className="font-editorial-subtitle text-2xl sm:text-3xl leading-[1.05] text-[#132D0A] lowercase">
                  indumentaria deportiva editorial de alto calibre.
                </h3>

                <p className="text-sm sm:text-base text-[#000000]/75 leading-relaxed max-w-md pt-2">
                  Siluetas arquitectónicas, textiles de gramaje superior y una estética depurada en verde bosque, negro puro y blanco humo.
                </p>
              </div>

              <div className="pt-8 lg:pt-12 flex flex-wrap items-center gap-6">
                <a
                  href="#catalogo"
                  className="inline-flex items-center justify-center gap-3 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#F1F0F0] bg-[#132D0A] hover:bg-[#000000] transition-colors cursor-pointer"
                >
                  <span>Explorar Catálogo</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <a
                  href="#envios"
                  className="text-xs font-semibold uppercase tracking-[0.16em] text-[#000000] border-b border-[#000000] pb-1 hover:text-[#132D0A] hover:border-[#132D0A] transition-colors"
                >
                  Canales y Envíos
                </a>
              </div>
            </div>

            {/* Right Editorial Stage: Clean Looping Video & Untouched Brand Logo */}
            <div className="lg:col-span-7 relative min-h-[380px] sm:min-h-[480px] lg:min-h-[540px] bg-[#000000] overflow-hidden flex items-center justify-center">
              <video
                src={videoSrc}
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
              />

              {/* Subtle Editorial Contrast Veil (No Gradients) */}
              <div className="absolute inset-0 bg-[#000000]/35 pointer-events-none" />

              {/* Centered Untouched MOXIE Logo */}
              <div className="relative z-10 px-6 text-center flex flex-col items-center">
                <img
                  src="/assets/aistudio/logos_sin_fondo2_8170cb33.png"
                  alt="MOXIE"
                  className="h-24 sm:h-32 md:h-40 w-auto max-w-[78vw] object-contain select-none"
                />
              </div>

              {/* Clean Minimal Corner Caption */}
              <div className="absolute bottom-4 left-5 right-5 z-10 flex items-center justify-between text-[10px] tracking-[0.2em] uppercase text-[#F1F0F0]/85">
                <span>MOXIE ATHLETIC STUDIO</span>
                <span>2026</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Weekly Dynamic Editorial Announcement Banner (Editable in Admin Panel) */}
      {settings.showAnnouncement && settings.announcement && settings.announcement.trim().length > 0 && (
        <section className="bg-[#132D0A] text-[#F1F0F0] border-b border-[#000000]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-6 sm:py-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1 max-w-3xl">
              <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#F1F0F0]/75 block">
                {settings.announcementTitle?.trim() || 'AVISO DE LA SEMANA'}
              </span>
              <p className="text-sm sm:text-base font-medium text-[#F1F0F0] leading-relaxed">
                {settings.announcement}
              </p>
            </div>

            <a
              href="#catalogo"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#F1F0F0] hover:bg-[#000000] hover:text-[#F1F0F0] text-[#000000] text-xs font-semibold uppercase tracking-[0.16em] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Ver Selección</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </section>
      )}

      {/* 3. Official Channels & Shipping Index (Editorial Minimalist Grid) */}
      <section id="envios" className="bg-[#F1F0F0] text-[#000000] border-b border-[#000000]/15 py-12 sm:py-16 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 space-y-10">
          {/* Row 1: 3 Interactive Channel Links (Instagram, TikTok, WhatsApp) */}
          <div>
            <div className="flex items-baseline justify-between border-b border-[#000000]/20 pb-3 mb-6">
              <h2 className="font-editorial-title text-2xl sm:text-3xl tracking-tight text-[#000000] uppercase">
                CANALES OFICIALES MOXIE
              </h2>
              <h3 className="font-editorial-subtitle text-base sm:text-lg text-[#132D0A] hidden sm:block lowercase">
                contacto directo y comunidad.
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-[#000000]/15">
              {/* 1. Instagram (@moxievibe) */}
              <a
                href="https://instagram.com/moxievibe"
                target="_blank"
                rel="noopener noreferrer"
                className="group p-6 bg-[#F1F0F0] hover:bg-[#132D0A] text-[#000000] hover:text-[#F1F0F0] border-r border-b border-[#000000]/15 transition-colors duration-300 flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <Instagram className="w-5 h-5 text-[#132D0A] group-hover:text-[#F1F0F0] transition-colors shrink-0" />
                  <div>
                    <span className="text-[10px] font-medium uppercase tracking-[0.18em] opacity-65 block">
                      Instagram Oficial
                    </span>
                    <span className="text-sm font-semibold tracking-wide mt-0.5 block">
                      @moxievibe
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </a>

              {/* 2. TikTok (@moxievibee) */}
              <a
                href="https://tiktok.com/@moxievibee"
                target="_blank"
                rel="noopener noreferrer"
                className="group p-6 bg-[#F1F0F0] hover:bg-[#132D0A] text-[#000000] hover:text-[#F1F0F0] border-r border-b border-[#000000]/15 transition-colors duration-300 flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <svg className="w-5 h-5 fill-current text-[#132D0A] group-hover:text-[#F1F0F0] transition-colors shrink-0" viewBox="0 0 24 24">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.41a6.33 6.33 0 0 0-.86-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V9.08a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.51z" />
                  </svg>
                  <div>
                    <span className="text-[10px] font-medium uppercase tracking-[0.18em] opacity-65 block">
                      TikTok Oficial
                    </span>
                    <span className="text-sm font-semibold tracking-wide mt-0.5 block">
                      @moxievibee
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </a>

              {/* 3. WhatsApp (+58 424-4578410) */}
              <a
                href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent('Hola MOXIE! Quiero consultar sobre sus prendas disponibles')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-6 bg-[#132D0A] hover:bg-[#000000] text-[#F1F0F0] border-r border-b border-[#000000]/15 transition-colors duration-300 flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <MessageCircle className="w-5 h-5 text-[#F1F0F0] shrink-0" />
                  <div>
                    <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#F1F0F0]/75 block">
                      WhatsApp Atención
                    </span>
                    <span className="text-sm font-semibold tracking-wide mt-0.5 block">
                      +58 424-4578410
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 opacity-80 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </a>
            </div>
          </div>

          {/* Row 2: Clean Editorial Delivery Strip Placed Directly Underneath */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="flex items-start gap-3.5 border-t border-[#000000]/15 pt-4">
              <MapPin className="w-4 h-4 text-[#132D0A] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#000000]">
                  Pick Up en Tocuyito
                </h4>
                <p className="text-xs text-[#000000]/70 mt-1 leading-relaxed">
                  Retiro gratuito en Valencia, Edo. Carabobo.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 border-t border-[#000000]/15 pt-4">
              <Truck className="w-4 h-4 text-[#132D0A] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#000000]">
                  Delivery en Valencia
                </h4>
                <p className="text-xs text-[#000000]/70 mt-1 leading-relaxed">
                  Tarifa según zona seleccionada al ordenar.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 border-t border-[#000000]/15 pt-4">
              <ShieldCheck className="w-4 h-4 text-[#132D0A] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#000000]">
                  Envíos Nacionales
                </h4>
                <p className="text-xs text-[#000000]/70 mt-1 leading-relaxed">
                  Cobro en destino por agencia MRW o Tealca.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
