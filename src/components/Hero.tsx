import React, { useState } from 'react';
import { ArrowUpRight, MapPin, Truck, ShieldCheck, Instagram, MessageCircle, ArrowRight, Film, Image as ImageIcon } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ZineSparkle, ZineStarCut, ZineBolt } from './ZineMarks';
import { ScrollReveal, KineticHeadline } from './MotionReveal';

export const Hero: React.FC = () => {
  const { settings, exchangeRateBs } = useStore();
  const defaultVideoSrc = '/assets/aistudio/IMG_2987_489d99f7.MOV';
  const defaultPhotoSrc = '/src/assets/images/moxie_streetwear_hero_1793892889970.jpg';

  const customBanner = settings.heroBannerImage?.trim() || '';
  const isCustomVideo =
    customBanner.startsWith('data:video/') ||
    /\.(mp4|mov|webm)(\?.*)?$/i.test(customBanner);

  const videoSrc = isCustomVideo ? customBanner : defaultVideoSrc;
  const photoSrc = !isCustomVideo && customBanner ? customBanner : defaultPhotoSrc;

  // Allow user/visitor to display looping muted video or editorial photo cleanly on cover
  const [mediaMode, setMediaMode] = useState<'video' | 'photo'>('video');

  const cleanPhone = (settings.whatsappNumber || '584244578410').replace(/[^0-9]/g, '');

  const marqueeItems = [
    { text: 'MOXIE ATHLETIC STUDIO', type: 'title' },
    { text: 'actitud y estilo en movimiento', type: 'sub' },
    { text: 'VALENCIA · VENEZUELA', type: 'title' },
    { text: 'ropa deportiva editorial', type: 'sub' },
    { text: 'DROP VIGENTE', type: 'title' },
    { text: 'envíos a todo el país', type: 'sub' },
  ];

  return (
    <>
      {/* 1. Full-Bleed Editorial Portada: HUGE MOXIE Logo + Muted Looping Video / Photo */}
      <section className="relative min-h-[78vh] sm:min-h-[86vh] bg-[#000000] text-[#F1F0F0] overflow-hidden flex flex-col justify-between select-none border-b-2 border-[#000000]">
        {/* Background Media Layer (Auto-muted looping Video OR Editorial Photo) */}
        <div className="absolute inset-0 z-0">
          <img
            src={photoSrc}
            alt="MOXIE Portada Editorial"
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ${
              mediaMode === 'photo' ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />

          <video
            src={videoSrc}
            autoPlay
            loop
            muted
            playsInline
            className={`absolute inset-0 w-full h-full object-cover object-center pointer-events-none transition-opacity duration-700 ${
              mediaMode === 'video' ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Clean Measured Contrast Veil (Zero Gradients) */}
          <div className="absolute inset-0 bg-[#000000]/45 pointer-events-none" />
          <div className="absolute inset-0 bg-[#132D0A]/20 pointer-events-none" />
        </div>

        {/* Top Minimalist Editorial Header Bar inside Cover */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 lg:px-10 pt-6 sm:pt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#F1F0F0]/90">
            <ZineStarCut className="w-3.5 h-3.5 text-[#F1F0F0] shrink-0" />
            <span>MOXIE ZINE · EDICIÓN CONTEMPORÁNEA</span>
          </div>

          {/* Clean Media Mode Toggle: Video (silenciado en bucle) / Foto */}
          <div
            role="group"
            aria-label="Seleccionar fondo de portada"
            className="inline-flex items-center bg-[#000000]/75 border border-[#F1F0F0]/30 p-0.5 text-[10px] font-semibold uppercase tracking-[0.16em]"
          >
            <button
              type="button"
              onClick={() => setMediaMode('video')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 transition-colors cursor-pointer ${
                mediaMode === 'video'
                  ? 'bg-[#132D0A] text-[#F1F0F0]'
                  : 'text-[#F1F0F0]/70 hover:text-[#F1F0F0]'
              }`}
            >
              <Film className="w-3 h-3" />
              <span>Video</span>
            </button>
            <button
              type="button"
              onClick={() => setMediaMode('photo')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 transition-colors cursor-pointer ${
                mediaMode === 'photo'
                  ? 'bg-[#132D0A] text-[#F1F0F0]'
                  : 'text-[#F1F0F0]/70 hover:text-[#F1F0F0]'
              }`}
            >
              <ImageIcon className="w-3 h-3" />
              <span>Foto</span>
            </button>
          </div>
        </div>

        {/* Center Focal Anchor: Balanced Editorial MOXIE Logo with Breathing Room */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-20 flex flex-col items-center justify-center text-center animate-hero-enter">
          <img
            src="/assets/aistudio/logos_sin_fondo2_8170cb33.png"
            alt="MOXIE"
            className="h-24 sm:h-32 md:h-40 lg:h-44 w-auto max-w-[70vw] object-contain select-none"
          />

          <div className="mt-6 sm:mt-7 flex items-center justify-center gap-3">
            <ZineSparkle className="w-3.5 h-3.5 text-[#F1F0F0] shrink-0 hidden sm:block" />
            <h3 className="font-editorial-subtitle text-lg sm:text-2xl text-[#F1F0F0]/95 lowercase tracking-wide">
              actitud y estilo · indumentaria deportiva editorial.
            </h3>
            <ZineSparkle className="w-3.5 h-3.5 text-[#F1F0F0] shrink-0 hidden sm:block" />
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
            <a
              href="#catalogo"
              className="inline-flex items-center justify-center gap-3 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#F1F0F0] bg-[#132D0A] border border-[#F1F0F0]/40 hover:bg-[#F1F0F0] hover:text-[#000000] transition-colors cursor-pointer"
            >
              <span>Explorar Catálogo</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <a
              href="#envios"
              className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F1F0F0] border-b border-[#F1F0F0]/70 pb-1 hover:border-[#F1F0F0] transition-colors"
            >
              Canales y Envíos
            </a>
          </div>
        </div>

        {/* Bottom Clean Spec Bar on Cover */}
        <div className="relative z-10 bg-[#132D0A]/95 border-t border-[#F1F0F0]/20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-6 text-[11px] text-[#F1F0F0]">
            <div className="flex items-center justify-between sm:justify-start sm:gap-3">
              <span className="uppercase tracking-[0.16em] text-[#F1F0F0]/70">01 · Tasa BCV</span>
              <span className="font-semibold tabular-nums">1$ = {exchangeRateBs} Bs</span>
            </div>
            <div className="flex items-center justify-between sm:justify-center sm:gap-3">
              <span className="uppercase tracking-[0.16em] text-[#F1F0F0]/70">02 · Pick Up</span>
              <span className="font-semibold">Tocuyito Gratis</span>
            </div>
            <div className="flex items-center justify-between sm:justify-end sm:gap-3">
              <span className="uppercase tracking-[0.16em] text-[#F1F0F0]/70">03 · Envíos</span>
              <span className="font-semibold">Valencia &amp; Nacional</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Continuous Kinetic Typography Strip (Smooth Moving Letters) */}
      <div
        aria-hidden="true"
        className="bg-[#F1F0F0] text-[#000000] border-b-2 border-[#000000] py-3.5 overflow-hidden select-none"
      >
        <div className="animate-kinetic-marquee items-center gap-8">
          {[...marqueeItems, ...marqueeItems].map((item, idx) => (
            <div key={idx} className="inline-flex items-center gap-8 shrink-0 px-2">
              <span
                className={
                  item.type === 'title'
                    ? 'font-editorial-title text-xl sm:text-2xl uppercase tracking-wider text-[#000000]'
                    : 'font-editorial-subtitle text-xl sm:text-2xl lowercase text-[#132D0A]'
                }
              >
                {item.text}
              </span>
              <ZineSparkle className="w-3.5 h-3.5 text-[#132D0A] shrink-0" />
            </div>
          ))}
        </div>
      </div>

      {/* 3. Weekly Dynamic Announcement (Progressive Scroll Reveal) */}
      {settings.showAnnouncement && settings.announcement && settings.announcement.trim().length > 0 && (
        <section className="bg-[#132D0A] text-[#F1F0F0] border-b-2 border-[#000000]">
          <ScrollReveal className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-6 sm:py-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex items-center gap-2">
                <ZineBolt className="w-3.5 h-3.5 text-[#F1F0F0]" />
                <span className="inline-block bg-[#000000] text-[#F1F0F0] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.22em]">
                  {settings.announcementTitle?.trim() || 'AVISO DE LA SEMANA'}
                </span>
              </div>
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
          </ScrollReveal>
        </section>
      )}

      {/* 4. Official Channels & Shipping (Pure Black #000000 Contrast Band with Kinetic Scroll Typography) */}
      <section id="envios" className="bg-[#000000] text-[#F1F0F0] border-b-2 border-[#132D0A] py-16 sm:py-22 scroll-mt-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 space-y-12">
          {/* Unboxed Kinetic Titles Gliding on Scroll */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#F1F0F0]/20 pb-6">
            <KineticHeadline parallaxDirection={1}>
              <div className="flex items-center gap-3">
                <ZineStarCut className="w-6 h-6 text-[#132D0A] shrink-0" />
                <h2 className="font-editorial-title text-4xl sm:text-6xl tracking-tight text-[#F1F0F0] uppercase leading-none">
                  CANALES OFICIALES MOXIE
                </h2>
              </div>
            </KineticHeadline>

            <KineticHeadline delayMs={120} parallaxDirection={-1}>
              <h3 className="font-editorial-subtitle text-xl sm:text-2xl text-[#F1F0F0]/80 lowercase">
                comunidad y atención directa.
              </h3>
            </KineticHeadline>
          </div>

          {/* Row 1: Staggered Scroll-Reveal Channel Links */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <ScrollReveal delayMs={40}>
              <a
                href="https://instagram.com/moxievibe"
                target="_blank"
                rel="noopener noreferrer"
                className="group p-6 bg-[#F1F0F0] hover:bg-[#132D0A] text-[#000000] hover:text-[#F1F0F0] transition-colors duration-300 flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <Instagram className="w-5 h-5 text-[#132D0A] group-hover:text-[#F1F0F0] transition-colors shrink-0" />
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] opacity-65 block">
                      Instagram Oficial
                    </span>
                    <span className="text-sm font-semibold tracking-wide mt-0.5 block">
                      @moxievibe
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </a>
            </ScrollReveal>

            <ScrollReveal delayMs={130}>
              <a
                href="https://tiktok.com/@moxievibee"
                target="_blank"
                rel="noopener noreferrer"
                className="group p-6 bg-[#132D0A] hover:bg-[#F1F0F0] text-[#F1F0F0] hover:text-[#000000] transition-colors duration-300 flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <svg className="w-5 h-5 fill-current text-[#F1F0F0] group-hover:text-[#132D0A] transition-colors shrink-0" viewBox="0 0 24 24">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.41a6.33 6.33 0 0 0-.86-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V9.08a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.51z" />
                  </svg>
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] opacity-75 block">
                      TikTok Oficial
                    </span>
                    <span className="text-sm font-semibold tracking-wide mt-0.5 block">
                      @moxievibee
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 opacity-80 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </a>
            </ScrollReveal>

            <ScrollReveal delayMs={220}>
              <a
                href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent('Hola MOXIE! Quiero consultar sobre sus prendas disponibles')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-6 bg-[#F1F0F0] hover:bg-[#132D0A] text-[#000000] hover:text-[#F1F0F0] transition-colors duration-300 flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <MessageCircle className="w-5 h-5 text-[#132D0A] group-hover:text-[#F1F0F0] transition-colors shrink-0" />
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] opacity-65 block">
                      WhatsApp Atención
                    </span>
                    <span className="text-sm font-semibold tracking-wide mt-0.5 block">
                      +58 424-4578410
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </a>
            </ScrollReveal>
          </div>

          {/* Row 2: Staggered Delivery Methods Placed Directly Underneath */}
          <ScrollReveal delayMs={180}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              <div className="flex items-start gap-3.5 border-t border-[#132D0A] pt-4">
                <MapPin className="w-4 h-4 text-[#F1F0F0] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F1F0F0]">
                    Pick Up en Tocuyito
                  </h4>
                  <p className="text-xs text-[#F1F0F0]/70 mt-1 leading-relaxed">
                    Retiro gratuito en Valencia, Edo. Carabobo.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-[#132D0A] pt-4">
                <Truck className="w-4 h-4 text-[#F1F0F0] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F1F0F0]">
                    Delivery en Valencia
                  </h4>
                  <p className="text-xs text-[#F1F0F0]/70 mt-1 leading-relaxed">
                    Tarifa según zona seleccionada al ordenar.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-[#132D0A] pt-4">
                <ShieldCheck className="w-4 h-4 text-[#F1F0F0] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F1F0F0]">
                    Envíos Nacionales
                  </h4>
                  <p className="text-xs text-[#F1F0F0]/70 mt-1 leading-relaxed">
                    Cobro en destino por agencia MRW o Tealca.
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
};
