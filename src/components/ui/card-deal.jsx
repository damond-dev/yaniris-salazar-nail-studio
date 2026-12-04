import { useEffect, useRef } from 'react';

const SEG = 16; // tiras por tarjeta, para que el rizo se lea como una curva suave
const HALF = SEG / 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);

// Cara de la tarjeta: la normal, la misma teñida con la luz bajo una máscara suave y las sombras.
function Face({ card, detailed = true }) {
  const content = detailed || !card.brief ? card.content : card.brief;
  return (
    <>
      <div className="absolute inset-0">{content}</div>
      {/* La misma cara rellena de luz, visible a través de una máscara circular anclada en la esquina
        superior derecha: crece hasta llenar la tarjeta y se encoge para vaciarla. */}
      <div
        className="absolute inset-0"
        style={{
          '--deal-bg': 'var(--tint)',
          '--deal-ink': 'var(--tint-ink)',
          '--deal-accent': 'var(--tint-ink)',
          '--deal-mute': 'color-mix(in srgb, var(--tint-ink) 72%, transparent)',
          maskImage:
            'radial-gradient(circle at 100% 0%, #000 calc(var(--fill) * 150% - 40%), transparent calc(var(--fill) * 150%))',
          WebkitMaskImage:
            'radial-gradient(circle at 100% 0%, #000 calc(var(--fill) * 150% - 40%), transparent calc(var(--fill) * 150%))',
        }}
      >
        {content}
      </div>
      {/* La luz recorre toda la tarjeta en cada tira, por eso se lee como una sola superficie. */}
      <span
        className="pointer-events-none absolute inset-0"
        style={{ background: 'var(--shade)', opacity: 'var(--sh)' }}
      />
      <span
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'linear-gradient(270deg, var(--shade), transparent 45%)',
          opacity: 'var(--edge-r)',
        }}
      />
      <span
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'linear-gradient(90deg, var(--shade), transparent 45%)',
          opacity: 'var(--edge-l)',
        }}
      />
    </>
  );
}

// Una tira de la tarjeta: su trozo de cara y la siguiente tira engoznada en su borde lejano.
function Strip({ card, side, k }) {
  const a = side > 0 ? 0.5 + k / SEG : 0.5 - (k + 1) / SEG;
  const b = 1 - a - 1 / SEG;
  // Cada tira se solapa un píxel con sus vecinas para que no aparezca una línea entre ellas.
  const pct = (v) => `calc(${(v * 100).toFixed(3)}% - 1px)`;
  const turn =
    side > 0
      ? `rotateY(calc(var(--r) * ${k === 0 ? 0.5 : 1}deg))`
      : `rotateY(calc(var(--l) * ${k === 0 ? -0.5 : -1}deg))`;
  return (
    <div
      className="absolute top-0 h-full [transform-style:preserve-3d]"
      style={{
        width: k === 0 ? `${100 / SEG}%` : '100%',
        ...(side > 0
          ? { left: k === 0 ? '50%' : '100%', transformOrigin: '0 50%' }
          : { right: k === 0 ? '50%' : '100%', transformOrigin: '100% 50%' }),
        transform: turn,
      }}
    >
      <div
        className="absolute top-0 h-full overflow-hidden"
        style={{
          left: `${(-a * SEG * 100).toFixed(3)}%`,
          width: `${SEG * 100}%`,
          borderRadius: 'var(--radius)',
          clipPath: `inset(0 ${pct(b)} 0 ${pct(a)})`,
        }}
      >
        <Face card={card} detailed={false} />
      </div>
      {k + 1 < HALF && (
        <div className="absolute inset-0 [transform-style:preserve-3d]">
          <Strip card={card} side={side} k={k + 1} />
        </div>
      )}
    </div>
  );
}

/**
 * Tarjetas repartidas en una cuadrícula con el viento. Al hacer scroll, una tras otra sube desde la
 * esquina inferior de su lado, casi de canto, girada y rizada por su borde interior como una hoja de
 * papel, teñida por la luz, se endereza y aplana en su celda, y la luz se drena de ella con un borde
 * suave mientras aterriza la siguiente. La luz detrás de la cuadrícula crece con las tarjetas y, una
 * vez abajo, sigue al puntero brillando entre los huecos.
 */
export function CardDeal({
  cards,
  columns = 2,
  aspect = 0.6,
  radius = 24,
  length = 3.6,
  tint = '#0a45ff',
  tintInk = '#ffffff',
  curl = 100,
  headroom = 0.16,
  footroom = 0.12,
  children,
  className = '',
}) {
  const section = useRef(null);
  const panel = useRef(null);
  const settings = useRef({ columns, aspect, length, curl, headroom, footroom });
  useEffect(() => {
    settings.current = { columns, aspect, length, curl, headroom, footroom };
  });

  useEffect(() => {
    const sec = section.current;
    const pane = panel.current;
    if (!sec || !pane) return undefined;
    const els = [...pane.querySelectorAll('[data-card]')];
    const light = pane.querySelector('[data-light]');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const n = els.length;
    let raf = 0;
    let then = performance.now();
    let P = -1;
    let W = 0;
    let H = 0;
    let size = { w: 0, h: 0 };
    let grid = [];
    let overflow = 0;
    let side = []; // esquina de la que sale cada tarjeta: -1 abajo izquierda, 1 abajo derecha
    let box = { x: 0, y: 0, w: 0, h: 0 };
    const glow = { x: 0, y: 0, tx: 0, ty: 0, on: 0 };

    const layout = () => {
      W = pane.clientWidth;
      H = pane.clientHeight;
      const { columns, aspect, length, headroom, footroom } = settings.current;
      // En móvil hay una sola columna a todo el ancho; si es más alta que la pantalla, la sección crece
      // y la pila sube a medida que aterrizan las tarjetas, para que se vea llegar cada una.
      const phone = W < 700;
      const cols = phone ? 1 : Math.min(columns, n);
      const rows = Math.ceil(n / cols);
      const gap = phone ? 12 : Math.min(22, Math.max(12, W * 0.014));
      const availW = phone ? Math.min(W * 0.84, 320) : Math.min(W * 0.9, 1100);
      const availH = H * (1 - headroom - footroom);
      const w = phone
        ? Math.min(availW, 520)
        : Math.min(
            (availW - gap * (cols - 1)) / cols,
            (availH - gap * (rows - 1)) / rows / aspect,
          );
      size = { w, h: w * aspect };
      const totalW = cols * w + (cols - 1) * gap;
      const totalH = rows * size.h + (rows - 1) * gap;
      overflow = Math.max(0, totalH - availH);
      const top = H * headroom + Math.max(0, (availH - totalH) / 2) - H / 2;
      // Las de la mitad izquierda suben desde la esquina inferior izquierda y el resto desde la derecha;
      // en una columna se turnan.
      side = els.map((_, i) =>
        cols === 1 ? (i % 2 ? 1 : -1) : i % cols < cols / 2 ? -1 : 1,
      );
      grid = els.map((_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        return {
          x: -totalW / 2 + c * (w + gap) + w / 2,
          y: top + r * (size.h + gap) + size.h / 2,
        };
      });
      box = { x: -totalW / 2, y: top, w: totalW, h: totalH };
      els.forEach((el) => {
        el.style.width = `${w}px`;
        el.style.height = `${size.h}px`;
        el.style.margin = `${-size.h / 2}px 0 0 ${-w / 2}px`;
      });
      pane.style.perspective = `${Math.max(900, W * 1.1)}px`;
      const effectiveLength = phone ? Math.min(length, 2.8) : length;
      sec.style.height = `calc(${effectiveLength} * 100svh + ${Math.round(overflow * 1.6)}px)`;
    };

    const frame = (now) => {
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      const { curl } = settings.current;

      const rect = sec.getBoundingClientRect();
      const target = reduced ? 1 : clamp(-rect.top / Math.max(1, rect.height - H));
      P = P < 0 ? target : P + (target - P) * (1 - Math.exp(-dt * 7));
      pane.style.setProperty('--p', P.toFixed(4));

      // Una tarjeta tras otra: cada una empieza STEP después de la anterior y tarda FLIGHT en aterrizar.
      const START = 0.04;
      const FLIGHT = n > 1 ? (0.8 - START) / (1 + (n - 1) * 0.32) : 0.76;
      const STEP = FLIGHT * 0.32;
      const pt = clamp((P - (START + FLIGHT * 0.8)) / (0.95 - (START + FLIGHT * 0.8)));
      const pan = overflow * smooth(pt);
      pane.style.setProperty('--pan', pan.toFixed(1));

      let landed = 0;
      els.forEach((el, i) => {
        const g = { x: grid[i].x, y: grid[i].y - pan };
        const s = side[i];
        const run = reduced ? 9 : (P - START - i * STEP) / FLIGHT;
        const t = clamp(run);
        // Sube desde abajo de su propia esquina, casi recto hacia su celda, rápido y luego asentándose.
        const e = 1 - (1 - t) ** 1.45;
        const u = 1 - e;
        const from = {
          x: g.x + s * W * 0.2,
          y: H / 2 + size.h * 0.75 + H * 0.08,
        };
        const via = { x: g.x + s * W * 0.03, y: g.y + H * 0.3 };
        const x = u * u * from.x + 2 * u * e * via.x + e * e * g.x;
        const y = u * u * from.y + 2 * u * e * via.y + e * e * g.y;
        const z = Math.sin(Math.PI * t) * 140;
        // Entra casi de canto y muy girada (a la derecha en la izquierda y al revés en la derecha), y se
        // destuerce un poco más despacio de lo que sube, así sigue girando al aterrizar.
        const v = (1 - t) ** 1.5;
        const rx = 28 * v;
        const ry = -s * 62 * v ** 1.3;
        const rz = -s * 58 * v ** 1.2;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
        el.style.visibility = t <= 0 ? 'hidden' : 'visible';
        // Solo se puede pulsar cuando ya está abajo.
        const ready = Boolean(cards[i]?.href) && t > 0.985;
        el.style.pointerEvents = ready ? 'auto' : 'none';
        el.style.cursor = ready ? 'pointer' : 'default';

        // Rizada por su borde interior (el que mira al centro de la cuadrícula), doblando hacia fuera
        // como una hoja atrapada por el viento, y aún un poco rizada hasta que baja.
        const bend = reduced ? 0 : curl * (1 - t) ** 1.2;
        const inner = bend / HALF;
        const outer = (bend * 0.08) / HALF;
        const flat = bend < 0.25;
        el.children[0].style.visibility = flat ? 'hidden' : '';
        el.children[1].style.visibility = flat ? '' : 'hidden';
        el.style.setProperty('--r', (s < 0 ? inner : outer).toFixed(3));
        el.style.setProperty('--l', (s < 0 ? outer : inner).toFixed(3));
        const face = Math.cos((ry * Math.PI) / 180) * Math.cos((rx * Math.PI) / 180);
        el.style.setProperty('--sh', (0.35 * (1 - face * face)).toFixed(3));
        const edge = Math.min(0.32, bend / 320).toFixed(3);
        el.style.setProperty('--edge-r', s < 0 ? edge : '0');
        el.style.setProperty('--edge-l', s < 0 ? '0' : edge);
        // Se tiñe de luz en el vuelo y un instante después de aterrizar, y se limpia cuando llega la siguiente.
        el.style.setProperty(
          '--fill',
          (reduced
            ? 0
            : smooth(clamp(t / 0.55)) * (1 - smooth(clamp((run - 0.95) / 0.4)))
          ).toFixed(3),
        );
        landed += smooth(clamp((t - 0.6) / 0.4)) / n;
      });
      pane.style.setProperty('--form', landed.toFixed(3));

      // La luz detrás de la cuadrícula: sigue al puntero cuando las tarjetas ya están abajo y descansa en
      // el centro cuando el puntero se va.
      const k = 1 - Math.exp(-dt * 6);
      glow.x += (glow.tx - glow.x) * k;
      glow.y += (glow.ty - glow.y) * k;
      light.style.setProperty('--gx', `${(W / 2 + glow.x).toFixed(1)}px`);
      light.style.setProperty('--gy', `${(H / 2 + glow.y).toFixed(1)}px`);

      // Se detiene cuando el scroll se ha asentado y la luz alcanzó al puntero, o al salir de pantalla.
      const moving =
        Math.abs(target - P) > 1e-4 ||
        Math.abs(glow.tx - glow.x) + Math.abs(glow.ty - glow.y) > 0.5;
      if (visible && moving) raf = requestAnimationFrame(frame);
      else running = false;
    };

    let running = false;
    let visible = true;
    const wake = () => {
      if (running || !visible) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        wake();
      },
      { rootMargin: '100px' },
    );
    io.observe(sec);
    addEventListener('scroll', wake, { passive: true });

    layout();
    const ro = new ResizeObserver(() => {
      layout();
      wake();
    });
    ro.observe(pane);
    wake();

    const onMove = (e) => {
      const b = pane.getBoundingClientRect();
      glow.tx = e.clientX - b.left - b.width / 2;
      glow.ty = e.clientY - b.top - b.height / 2;
      wake();
    };
    const onLeave = () => {
      glow.tx = 0;
      glow.ty = box.y + box.h / 2;
      wake();
    };
    onLeave();
    pane.addEventListener('pointermove', onMove);
    pane.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener('scroll', wake);
      ro.disconnect();
      pane.removeEventListener('pointermove', onMove);
      pane.removeEventListener('pointerleave', onLeave);
    };
  }, [cards.length]);

  return (
    <section ref={section} className={`relative ${className}`} style={{ height: `calc(${length} * 100svh)` }}>
      <div
        ref={panel}
        className="sticky top-0 h-svh overflow-hidden"
        style={{
          '--tint': tint,
          '--tint-ink': tintInk,
          '--shade': '#2a0f1f',
          '--radius': `${radius}px`,
          '--p': 0,
          '--form': 0,
          '--pan': 0,
        }}
      >
        {children}
        {/* La luz detrás de la cuadrícula: crece con las tarjetas, sigue al puntero y se ve por los huecos. */}
        <div
          data-light
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: 'var(--form)',
            background:
              'radial-gradient(circle 34vmax at var(--gx, 50%) var(--gy, 50%), color-mix(in srgb, var(--tint) 90%, white) 0%, color-mix(in srgb, var(--tint) 45%, transparent) 38%, transparent 70%)',
          }}
        />
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 h-0 w-0 [transform-style:preserve-3d]"
          aria-hidden="true"
        >
          {cards.map((card, i) => (
            <div
              key={i}
              data-card
              className="absolute top-0 left-0 will-change-transform [transform-style:preserve-3d]"
              style={{ visibility: 'hidden' }}
              onClick={() => {
                if (card.href) window.open(card.href, '_blank', 'noopener,noreferrer');
              }}
            >
              {/* Rizada, la tarjeta es una cadena de tiras; plana, es una sola cara, sin costura en los bordes. */}
              <div data-strips className="absolute inset-0 [transform-style:preserve-3d]">
                <Strip card={card} side={1} k={0} />
                <Strip card={card} side={-1} k={0} />
              </div>
              <div
                data-flat
                className="absolute inset-0 overflow-hidden"
                style={{ borderRadius: 'var(--radius)', visibility: 'hidden' }}
              >
                <Face card={card} />
              </div>
            </div>
          ))}
        </div>
        <ul className="sr-only">
          {cards.map((c, i) => (
            <li key={i}>
              {c.href ? (
                <a href={c.href} target="_blank" rel="noopener noreferrer">{c.label}</a>
              ) : c.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default CardDeal;
