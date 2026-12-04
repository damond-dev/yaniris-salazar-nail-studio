import { Fragment, useEffect, useRef, useState } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Flower2, Gem,
  MapPin, Menu, MessageCircle, MoveRight, Sparkles, WandSparkles, X,
} from 'lucide-react';
import { GlowCard } from '@/components/ui/spotlight-card';
import { PressureHeading } from '@/components/ui/pressure-text';
import { CardDeal } from '@/components/ui/card-deal';
import { SendButton } from '@/components/ui/send-button';

const BUSINESS = 'Yaniris Salazar Nail Studio';
const PHONE = '5356836220';
const MAP_URL = 'https://maps.app.goo.gl/xdEk34fdq8XKNJUH8';
const VIDEO_URL = 'https://res.cloudinary.com/dsqjvn7xw/video/upload/v1796182086/Creating_animated_salon_background_5b2baf29_csnp9o.mp4';
const INTRO_URL = 'https://res.cloudinary.com/dsqjvn7xw/video/upload/v1796182533/Animar_logo_para_p%C3%A1gina_web_0608dd40_cz6amu.mp4';
const INTRO_BACKDROP = 'https://res.cloudinary.com/dsqjvn7xw/video/upload/so_3,w_1600,c_fill,q_auto/v1796182533/Animar_logo_para_p%C3%A1gina_web_0608dd40_cz6amu.jpg';
const logo = 'https://res.cloudinary.com/dsqjvn7xw/image/upload/v1796179865/WhatsApp_Image_2026-12-01_at_9.35.40.PM_t7prer.jpg';
const studioPhotos = [
  'https://res.cloudinary.com/dsqjvn7xw/image/upload/v1796179865/WhatsApp_Image_2026-12-01_at_9.34.12_PM_fkylko.jpg',
  'https://res.cloudinary.com/dsqjvn7xw/image/upload/v1796179867/WhatsApp_Image_2026-12-01_at_9.34.15_PM_jlyhkk.jpg',
  'https://res.cloudinary.com/dsqjvn7xw/image/upload/v1796179873/WhatsApp_Image_2026-12-01_at_9.34.13_PM_cy2vjv.jpg',
  'https://res.cloudinary.com/dsqjvn7xw/image/upload/v1796179876/WhatsApp_Image_2026-12-01_at_9.35.40_PM_iymhxr.jpg',
];
const nailPhotos = [
  'https://res.cloudinary.com/dsqjvn7xw/image/upload/v1796179858/WhatsApp_Image_2026-12-01_at_9.37.28_PM_huhikl.jpg',
  'https://res.cloudinary.com/dsqjvn7xw/image/upload/v1796179862/WhatsApp_Image_2026-12-01_at_9.37.22_PM_kosahs.jpg',
  'https://res.cloudinary.com/dsqjvn7xw/image/upload/v1796179865/WhatsApp_Image_2026-12-01_at_9.37.31_PM_nuhjck.jpg',
  'https://res.cloudinary.com/dsqjvn7xw/image/upload/v1796179865/WhatsApp_Image_2026-12-01_at_9.37.37_PM_av16eh.jpg',
  'https://res.cloudinary.com/dsqjvn7xw/image/upload/v1796179866/WhatsApp_Image_2026-12-01_at_9.37.24_PM_ap4mtn.jpg',
  'https://res.cloudinary.com/dsqjvn7xw/image/upload/v1796179869/WhatsApp_Image_2026-12-01_at_9.38.02_PM_bxgfee.jpg',
  'https://res.cloudinary.com/dsqjvn7xw/image/upload/v1796179875/WhatsApp_Image_2026-12-01_at_9.38.10_PM_cqyao0.jpg',
];
const cloudinary = (url) => url.replace('/image/upload/', '/image/upload/f_auto,q_auto,w_800/');
const cloudinaryCrop = (url, transform) => url.replace('/image/upload/', `/image/upload/${transform}/`);
// Recorte ya encuadrado para que las fotos del estudio no se vean ampliadas dentro de su marco.
const studioThumb = (url) => cloudinaryCrop(url, 'c_fill,ar_3:4,g_auto,w_700,f_auto,q_auto');
const generalMessage = 'Hola Yaniris, quiero reservar una cita 💅';
const serviceMessage = (name) => `Hola Yaniris, quiero consultar sobre ${name} 💅`;
const priceMessage = (name, amount) => `Hola Yaniris, quiero reservar ${name} (${amount}). ¿Qué disponibilidad tienes?`;
const waUrl = (message) => `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;

const services = [
  { name: 'Uñas acrílicas', note: 'Encuentra el largo perfecto para tu próximo diseño.', icon: Gem },
  { name: 'Pedicura Spa', note: 'Un momento para ti, con masaje y cuidado especial.', icon: Flower2 },
  { name: 'Builder Gel', note: 'Reforzamiento con Builder Gel para tus uñas.', icon: Sparkles },
  { name: 'Base Ruber', note: 'Consulta sobre el servicio de Base Ruber.', icon: WandSparkles },
];

const labelFromChildren = (children) => {
  if (typeof children === 'string') return children.trim();
  if (Array.isArray(children)) {
    return children.filter((child) => typeof child === 'string').join(' ').replace(/\s+/g, ' ').trim();
  }
  return '';
};

function WhatsAppLink({ message = generalMessage, children, className = 'button', icon: Icon = MessageCircle, ariaLabel }) {
  if (className.includes('button')) {
    return (
      <SendButton
        href={waUrl(message)}
        label={labelFromChildren(children) || 'Reservar'}
        ariaLabel={ariaLabel}
        size={className.includes('button--small') ? 'small' : 'default'}
      />
    );
  }
  return (
    <a
      className={className}
      href={waUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
    >
      {Icon && <Icon size={19} strokeWidth={2.3} aria-hidden="true" />}
      <span>{children}</span>
    </a>
  );
}

function Header() {
  const links = [
    ['#servicios', 'Servicios'], ['#precios', 'Precios'], ['#galeria', 'Galería'],
    ['#estudio', 'El estudio'], ['#ubicacion', 'Ubicación'],
  ];
  const closeMenu = (event) => {
    event.currentTarget.closest('details')?.removeAttribute('open');
  };
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <a href="#inicio" className="brand" aria-label={`${BUSINESS}, inicio`}>
          <img className="brand__image" src={cloudinary(logo)} alt="Letrero neón de Yaniris Salazar Nail Studio" loading="lazy" />
          <span className="brand__name">Yaniris Salazar<span className="brand__sub">Nail Studio</span></span>
        </a>
        <nav className="desktop-nav" aria-label="Navegación principal">
          {links.map(([href, label], index) => <a key={href} className={index > 2 ? 'nav-optional' : ''} href={href}>{label}</a>)}
          <WhatsAppLink className="button button--small" ariaLabel="Reservar cita por WhatsApp">Reservar</WhatsAppLink>
        </nav>
        <details className="header-menu">
          <summary aria-label="Abrir menú de navegación"><Menu size={21} aria-hidden="true" /></summary>
          <nav className="header-menu__panel" aria-label="Menú móvil">
            {links.map(([href, label]) => <a key={href} href={href} onClick={closeMenu}>{label}</a>)}
            <WhatsAppLink className="button button--small" ariaLabel="Reservar cita por WhatsApp">Reserva tu cita</WhatsAppLink>
          </nav>
        </details>
      </div>
    </header>
  );
}

function Loader({ videoEnabled }) {
  const [visible, setVisible] = useState(true);
  const [closing, setClosing] = useState(false);
  const timer = useRef(null);
  const closingRef = useRef(false);
  const hide = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    if (timer.current) window.clearTimeout(timer.current);
    setClosing(true);
    timer.current = window.setTimeout(() => setVisible(false), 1000);
  };
  useEffect(() => {
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem('yaniris-intro-seen') === 'true';
      sessionStorage.setItem('yaniris-intro-seen', 'true');
    } catch { /* El sitio continúa aunque el almacenamiento esté desactivado. */ }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (alreadySeen || reduced) {
      setVisible(false);
      return undefined;
    }
    timer.current = window.setTimeout(hide, 6200);
    return () => { if (timer.current) window.clearTimeout(timer.current); };
  }, []);
  if (!visible) return null;
  return (
    <div className={`site-loader ${closing ? 'is-closing' : ''}`} role="status" aria-label="Abriendo Yaniris Salazar Nail Studio">
      <div className="site-loader__backdrop" style={{ backgroundImage: `url(${INTRO_BACKDROP})` }} aria-hidden="true" />
      {videoEnabled ? (
        <video className="site-loader__video" src={INTRO_URL} poster={cloudinary(logo)} autoPlay muted playsInline preload="auto" onEnded={hide} aria-hidden="true" />
      ) : <img className="site-loader__video site-loader__video--still" src={cloudinary(logo)} alt="Letrero de Yaniris Salazar Nail Studio" />}
      <p className="site-loader__tagline">Un detalle para ti</p>
      <button className="site-loader__skip" type="button" onClick={hide}>Saltar <X size={14} aria-hidden="true" /></button>
    </div>
  );
}

function Hero({ videoEnabled }) {
  const words = ['Tu', 'momento', 'de', 'brillar', 'empieza', 'aquí.'];
  return (
    <section className="hero" id="inicio" aria-labelledby="hero-title">
      {videoEnabled ? (
        <video className="hero__media" src={VIDEO_URL} poster={cloudinary(studioPhotos[0])} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />
      ) : <img className="hero__media" src={cloudinary(studioPhotos[0])} alt="" fetchPriority="high" />}
      <div className="hero__veil" />
      <Header />
      <div className="wrap hero__content">
        <img className="hero__logo" src={cloudinary(logo)} alt="Letrero neón de Yaniris Salazar Nail Studio" fetchPriority="high" />
        <span className="eyebrow">Belleza en cada detalle</span>
        <h1 id="hero-title">
          {words.map((word, index) => (
            <Fragment key={word}>
              <span className={`hero__word ${word === 'brillar' ? 'hero__title-pink' : ''}`} style={{ '--word-index': index }}>{word}</span>
              {index < words.length - 1 ? ' ' : ''}
            </Fragment>
          ))}
        </h1>
        <div className="hero__actions">
          <WhatsAppLink ariaLabel="Reserva tu cita por WhatsApp">Reserva tu cita <ArrowUpRight size={18} aria-hidden="true" /></WhatsAppLink>
          <a className="text-link" href="#servicios" style={{ color: '#fff' }}>Descubre los servicios <ArrowDown size={17} aria-hidden="true" /></a>
        </div>
      </div>
      <div className="hero__stamp" aria-hidden="true">Hecho<br />para ti</div>
    </section>
  );
}

function SectionHeading({ eyebrow, title, highlight, children }) {
  return (
    <div className="section-heading" data-reveal>
      <span className="eyebrow">{eyebrow}</span>
      <PressureHeading title={title} accent={highlight} />
      {children && <p>{children}</p>}
    </div>
  );
}

function ServiceDealCard({ name, note, icon: Icon }) {
  return (
    <div className="h-full w-full bg-[var(--deal-bg,#fff)] text-[var(--deal-ink,#3a1a2b)] [container-type:size]">
      <div className="flex h-full flex-col justify-between p-[7cqw]">
        <span
          className="grid h-[14cqw] w-[14cqw] place-items-center rounded-[4cqw]"
          style={{
            color: 'var(--deal-accent, #e6168f)',
            background: 'color-mix(in srgb, var(--deal-accent, #e6168f) 12%, transparent)',
            border: '1px solid color-mix(in srgb, var(--deal-accent, #e6168f) 22%, transparent)',
          }}
        >
          <Icon className="h-[6cqw] w-[6cqw]" strokeWidth={2.3} aria-hidden="true" />
        </span>
        <div>
          <h3 className="m-0 text-[9cqw] font-semibold leading-[1.02] tracking-[-0.03em]" style={{ fontFamily: 'var(--serif)' }}>{name}</h3>
          <p className="mt-[3.2cqw] mb-0 max-w-[88%] text-[4cqw] leading-[1.4] text-[var(--deal-mute,#79586a)]">{note}</p>
          <span className="mt-[4.5cqw] inline-flex items-center gap-[2cqw] text-[3.4cqw] font-bold uppercase tracking-[0.14em]" style={{ color: 'var(--deal-accent, #e6168f)' }}>
            Consultar <MoveRight className="h-[4cqw] w-[4cqw]" aria-hidden="true" />
          </span>
        </div>
      </div>
    </div>
  );
}

function ServiceDealCardBrief({ name }) {
  return (
    <div className="h-full w-full bg-[var(--deal-bg,#fff)] text-[var(--deal-ink,#3a1a2b)] [container-type:size]">
      <div className="flex h-full flex-col justify-between p-[7cqw]">
        <span className="h-[9cqw] w-[9cqw] rounded-full" style={{ background: 'var(--deal-accent, #e6168f)' }} />
        <h3 className="m-0 text-[9cqw] font-semibold leading-[1.02] tracking-[-0.03em]" style={{ fontFamily: 'var(--serif)' }}>{name}</h3>
      </div>
    </div>
  );
}

function Services() {
  const dealCards = services.map(({ name, note, icon }) => ({
    label: `${name}: ${note}`,
    href: waUrl(serviceMessage(name)),
    content: <ServiceDealCard name={name} note={note} icon={icon} />,
    brief: <ServiceDealCardBrief name={name} />,
  }));
  return (
    <section id="servicios" className="section service-section">
      <div className="service-orbit" aria-hidden="true" />
      <div className="wrap">
        <SectionHeading eyebrow="Elige tu mimo" title="Un cuidado" highlight="hecho para ti">Cada visita empieza con lo que te gusta. Escríbeme para consultar el servicio que tienes en mente.</SectionHeading>
      </div>
      <CardDeal
        cards={dealCards}
        columns={2}
        aspect={0.8}
        radius={24}
        length={3.2}
        tint="#e6168f"
        tintInk="#ffffff"
        headroom={0.14}
        footroom={0.1}
        curl={100}
        className="service-deal"
      />
      <div className="wrap">
        <div className="button-row" data-reveal>
          <WhatsAppLink ariaLabel="Consultar los servicios por WhatsApp">Consulta tu servicio</WhatsAppLink>
        </div>
      </div>
    </section>
  );
}

function PriceLine({ name, amount, message, details }) {
  return (
    <div className="price-line">
      <div>
        <div className="price-line__name">{name}</div>
        <span className="price-line__amount">{amount}</span>
        {details && <span className="price-line__details">{details}</span>}
      </div>
      <WhatsAppLink className="text-link" message={message} icon={ArrowUpRight} ariaLabel={`Reservar ${name} por WhatsApp`}>Reservar</WhatsAppLink>
    </div>
  );
}

function PriceCard({ title, icon: Icon, children, badge }) {
  return (
    <GlowCard className="price-card">
      <div className="price-card__top">
        <div><span className="price-tag">{badge}</span><h3 style={{ marginTop: 12 }}>{title}</h3></div>
        <span className="price-card__icon"><Icon size={21} aria-hidden="true" /></span>
      </div>
      <div className="price-list">{children}</div>
    </GlowCard>
  );
}

function Prices() {
  return (
    <section id="precios" className="section price-section">
      <div className="wrap">
        <SectionHeading eyebrow="Tarifas" title="Tu próximo look," highlight="a tu alcance">Elige tu servicio y consulta disponibilidad directamente por WhatsApp.</SectionHeading>
        <div className="price-grid" data-reveal="stagger">
          <PriceCard title="Servicios" icon={Sparkles} badge="Manos" >
            <PriceLine name="Base Ruber" amount="2.50 USD" message={priceMessage('Base Ruber', '2.50 USD')} />
            <PriceLine name="Reforzamiento Builder Gel" amount="4 USD" message={priceMessage('Reforzamiento Builder Gel', '4 USD')} />
            <PriceLine name="Reconstrucción de una uña aparte" amount="Consultar precio" message="Hola Yaniris, quiero consultar el precio de una reconstrucción de uña" />
          </PriceCard>
          <PriceCard title="Uñas acrílicas" icon={Gem} badge="Precio / retoque">
            <PriceLine name="Cortas" amount="4 USD / 3 USD" details="Precio / retoque" message={priceMessage('Uñas acrílicas Cortas', '4 USD / retoque 3 USD')} />
            <PriceLine name="#2" amount="5 USD / 4 USD" details="Precio / retoque" message={priceMessage('Uñas acrílicas #2', '5 USD / retoque 4 USD')} />
            <PriceLine name="#3 y #4" amount="7 USD / 6 USD" details="Precio / retoque" message={priceMessage('Uñas acrílicas #3 y #4', '7 USD / retoque 6 USD')} />
            <PriceLine name="#5 y #6" amount="8 USD / 7 USD" details="Precio / retoque" message={priceMessage('Uñas acrílicas #5 y #6', '8 USD / retoque 7 USD')} />
            <PriceLine name="Adelante" amount="10 USD / 9 USD" details="Precio / retoque" message={priceMessage('Uñas acrílicas Adelante', '10 USD / retoque 9 USD')} />
          </PriceCard>
          <PriceCard title="Pedicura Spa" icon={Flower2} badge="Con masaje">
            <PriceLine name="Pintura en gel" amount="1.50 USD" message={priceMessage('Pedicura Spa con masaje — Pintura en gel', '1.50 USD')} />
            <PriceLine name="Base Ruber" amount="2.50 USD" message={priceMessage('Pedicura Spa con masaje — Base Ruber', '2.50 USD')} />
            <PriceLine name="Builder gel" amount="2.70 USD" message={priceMessage('Pedicura Spa con masaje — Builder gel', '2.70 USD')} />
            <PriceLine name="Acrílico en dedos gordos" amount="3 USD" message={priceMessage('Pedicura Spa con masaje — Acrílico en dedos gordos', '3 USD')} />
            <PriceLine name="Bombas efervescentes para pedicura" amount="+ 700 CUP" message={priceMessage('Servicio de bombas efervescentes para pedicura', '+ 700 CUP')} />
          </PriceCard>
        </div>
        <p className="price-footnote" data-reveal>En uñas acrílicas, Cortas, #2, #3, #4, #5, #6 y Adelante se refieren al largo de la uña. Los precios se muestran tal como fueron indicados.</p>
        <div className="button-row" data-reveal>
          <WhatsAppLink ariaLabel="Consultar precios por WhatsApp">¿Tienes una pregunta? Escríbeme</WhatsAppLink>
        </div>
      </div>
    </section>
  );
}

function CircularCarousel() {
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const startX = useRef(null);
  const advance = (amount) => setActive((current) => (current + amount + nailPhotos.length) % nailPhotos.length);
  useEffect(() => {
    if (hovered || dragging || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % nailPhotos.length), 3000);
    return () => window.clearInterval(timer);
  }, [dragging, hovered]);
  const pointerDown = (event) => { startX.current = event.clientX; setDragging(true); event.currentTarget.setPointerCapture?.(event.pointerId); };
  const pointerUp = (event) => {
    if (startX.current !== null) {
      const distance = event.clientX - startX.current;
      if (Math.abs(distance) > 32) advance(distance < 0 ? 1 : -1);
    }
    startX.current = null;
    setDragging(false);
  };
  const pointerCancel = () => { startX.current = null; setDragging(false); };
  return (
    <>
      <div className={`carousel ${dragging ? 'is-dragging' : ''}`} role="region" aria-roledescription="carrusel" aria-label="Galería de diseños de uñas. Usa las flechas o arrastra para explorar." onPointerDown={pointerDown} onPointerUp={pointerUp} onPointerCancel={pointerCancel} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        <div className="carousel__stage">
          {nailPhotos.map((src, index) => {
            let offset = index - active;
            if (offset > nailPhotos.length / 2) offset -= nailPhotos.length;
            if (offset < -nailPhotos.length / 2) offset += nailPhotos.length;
            const distance = Math.abs(offset);
            return (
              <div
                className={`carousel__card ${offset === 0 ? 'is-active' : ''}`}
                key={src}
                style={{ transform: `translateX(-50%) rotateY(${offset * 24}deg) translateZ(${Math.max(0, 228 - distance * 19)}px) scale(${Math.max(.72, 1 - distance * .075)})`, opacity: Math.max(.25, 1 - distance * .2), zIndex: 10 - distance, filter: offset === 0 ? 'none' : `brightness(${Math.max(.65, 1 - distance * .09)})` }}
                aria-hidden={offset !== 0}
              >
                <img src={cloudinary(src)} alt={`Diseño de uñas realizado en ${BUSINESS}, foto ${index + 1} de 7`} loading="lazy" draggable="false" />
              </div>
            );
          })}
        </div>
      </div>
      <div className="carousel__controls">
        <button type="button" className="carousel__arrow" onClick={() => advance(-1)} aria-label="Diseño anterior"><ArrowLeft size={19} /></button>
        <div className="carousel__dots" role="group" aria-label="Elegir diseño">
          {nailPhotos.map((_, index) => <button key={index} className={`carousel__dot ${index === active ? 'is-active' : ''}`} type="button" aria-label={`Ver diseño ${index + 1}`} aria-current={index === active ? 'true' : undefined} onClick={() => setActive(index)} />)}
        </div>
        <button type="button" className="carousel__arrow" onClick={() => advance(1)} aria-label="Diseño siguiente"><ArrowRight size={19} /></button>
      </div>
      <p className="gallery-label">Diseño {active + 1} de {nailPhotos.length} · Desliza o usa las flechas para explorar</p>
    </>
  );
}

function Gallery() {
  return (
    <section id="galeria" className="section gallery-section">
      <div className="wrap">
        <SectionHeading eyebrow="Un poco de inspiración" title="Detalles que" highlight="enamoran">Explora algunos de los diseños de Yaniris Salazar Nail Studio y encuentra el próximo para ti.</SectionHeading>
        <div data-reveal><CircularCarousel /></div>
        <div className="button-row" data-reveal>
          <WhatsAppLink message="Hola Yaniris, me gustó un diseño de tu galería y quiero uno parecido 💖" ariaLabel="Solicitar un diseño similar por WhatsApp">Quiero este diseño</WhatsAppLink>
        </div>
      </div>
    </section>
  );
}

function Study() {
  return (
    <section id="estudio" className="section studio-section">
      <div className="wrap studio-layout">
        <div className="studio-copy" data-reveal>
          <span className="eyebrow">El espacio</span>
          <PressureHeading title={'Un ratito\npara'} accent="disfrutar" />
          <p>Un ambiente pensado para que te relajes, disfrutes el proceso y salgas feliz con cada detalle.</p>
          <div className="button-row">
            <WhatsAppLink message="Hola Yaniris, quiero visitar tu estudio, ¿qué horarios tienes disponibles?" ariaLabel="Consultar una visita al estudio por WhatsApp">Visítanos <ArrowUpRight size={17} /></WhatsAppLink>
          </div>
        </div>
        <div data-reveal>
          <div className="studio-collage">
            {studioPhotos.map((src, index) => (
              <div className="studio-photo" key={src}>
                <img src={studioThumb(src)} alt={`Vista del estudio de Yaniris Salazar Nail Studio, imagen ${index + 1} de ${studioPhotos.length}`} loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Booking() {
  const steps = [
    ['1', 'Escríbeme por WhatsApp', 'Cuéntame qué servicio te interesa.'],
    ['2', 'Elige tu diseño y servicio', 'Vemos juntas la idea que tienes en mente.'],
    ['3', 'Confirma tu cita', 'Coordinamos los detalles por WhatsApp.'],
  ];
  return (
    <section id="reservar" className="section booking-section">
      <div className="wrap">
        <SectionHeading eyebrow="Así de fácil" title="Tu cita en" highlight="tres pasos">Escríbeme y coordinamos todos los detalles para tu próxima visita.</SectionHeading>
        <div className="booking-strip" data-reveal="stagger">
          {steps.map(([number, title, note]) => <article className="booking-step" key={number} style={{ '--card-index': Number(number) - 1 }}><span className="booking-step__number">{number}</span><div><h3>{title}</h3><p>{note}</p></div></article>)}
        </div>
        <div className="button-row" data-reveal><WhatsAppLink ariaLabel="Escríbeme para reservar por WhatsApp">Escríbeme <ArrowUpRight size={17} /></WhatsAppLink></div>
      </div>
    </section>
  );
}

function Location() {
  return (
    <section id="ubicacion" className="section location-section">
      <div className="wrap">
        <div className="location-card" data-reveal>
          <div className="location-card__copy">
            <span className="location-pin"><MapPin size={29} aria-hidden="true" /></span>
            <div><span className="eyebrow">Encuéntrame</span><PressureHeading title="Nos vemos pronto" /><p>Abre el mapa para descubrir cómo llegar al estudio.</p></div>
          </div>
          <div className="location-card__actions">
            <a className="button" href={MAP_URL} target="_blank" rel="noopener noreferrer" aria-label="Cómo llegar al estudio en Google Maps">Cómo llegar <ArrowUpRight size={18} aria-hidden="true" /></a>
            <WhatsAppLink className="button button--outline" ariaLabel="Reservar por WhatsApp desde ubicación">Reservar por WhatsApp</WhatsAppLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer({ videoEnabled }) {
  return (
    <footer className="site-footer">
      {videoEnabled ? <video className="footer__video" src={VIDEO_URL} poster={cloudinary(studioPhotos[0])} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" /> : <img className="footer__video" src={cloudinary(studioPhotos[0])} alt="" loading="lazy" />}
      <div className="footer__shade" />
      <div className="wrap footer-inner">
        <div className="footer-brand">
          <img src={cloudinary(logo)} alt="Letrero de Yaniris Salazar Nail Studio" loading="lazy" />
          <div><PressureHeading title="Yaniris Salazar" /><p>Nail Studio · Belleza en cada detalle</p></div>
        </div>
        <div className="footer-actions">
          <WhatsAppLink ariaLabel="Contactar a Yaniris por WhatsApp">Contactar <ArrowUpRight size={17} /></WhatsAppLink>
          <a className="button button--light" href={MAP_URL} target="_blank" rel="noopener noreferrer">Cómo llegar <MapPin size={17} /></a>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} {BUSINESS}</div>
    </footer>
  );
}

function FloatingWhatsApp() {
  return (
    <WhatsAppLink className="whatsapp-float" ariaLabel="Reservar una cita por WhatsApp" icon={null}>
      <MessageCircle size={27} strokeWidth={2.2} aria-hidden="true" />
      <span className="whatsapp-float__label">Reserva por WhatsApp</span>
    </WhatsAppLink>
  );
}

export default function App() {
  const [videoEnabled, setVideoEnabled] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const slow = connection?.saveData || ['slow-2g', '2g'].includes(connection?.effectiveType);
    setVideoEnabled(!preference && !slow);
  }, []);
  useEffect(() => {
    const nodes = [...document.querySelectorAll('[data-reveal]')];
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('is-visible'));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const photos = [...document.querySelectorAll('.studio-photo img')];
    let frame = null;
    const update = () => {
      frame = null;
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      photos.forEach((photo) => {
        const rect = photo.getBoundingClientRect();
        const offset = reduceMotion ? 0 : Math.max(-14, Math.min(14, (window.innerHeight / 2 - rect.top - rect.height / 2) * 0.025));
        photo.style.setProperty('--parallax-offset', `${offset.toFixed(1)}px`);
      });
    };
    const schedule = () => {
      if (frame === null) frame = window.requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);
  useEffect(() => {
    document.querySelectorAll('.header-menu__panel a').forEach((link) => {
      link.addEventListener('click', () => link.closest('details')?.removeAttribute('open'));
    });
  }, []);
  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <Loader videoEnabled={videoEnabled} />
      <main id="contenido">
        <Hero videoEnabled={videoEnabled} />
        <Services />
        <Prices />
        <Gallery />
        <Study />
        <Booking />
        <Location />
      </main>
      <Footer videoEnabled={videoEnabled} />
      <FloatingWhatsApp />
    </>
  );
}
