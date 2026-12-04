import { Fragment, useEffect, useRef } from 'react';

const REACH_PX = 240;
const WEIGHT_LIGHT = 300;
const WEIGHT_HEAVY = 700;
const OPACITY_LIGHT = 0.42;
const EASE = 0.14;

// Texto dividido en letras. Las palabras nunca se rompen, el espacio queda entre bloques y los
// lectores de pantalla reciben el texto plano una sola vez. Soporta saltos de línea con \n.
function PressureText({ text }) {
  const lines = text.split('\n');
  return (
    <>
      <span className="sr-only">{text.replace(/\n/g, ' ')}</span>
      <span aria-hidden="true">
        {lines.map((line, lineIndex) => (
          <Fragment key={lineIndex}>
            {lineIndex > 0 && <br />}
            {line.split(' ').map((word, wordIndex) => (
              <Fragment key={`${word}-${wordIndex}`}>
                {wordIndex > 0 && ' '}
                <span className="pressure-word">
                  {Array.from(word).map((char, charIndex) => (
                    <span key={charIndex} className="pressure-letter" data-pressure-letter>{char}</span>
                  ))}
                </span>
              </Fragment>
            ))}
          </Fragment>
        ))}
      </span>
    </>
  );
}

// Título de sección con el efecto "pressure type". `accent` se pinta aparte con el estilo de acento.
// Un solo requestAnimationFrame por título, activo únicamente cuando está en pantalla, mueve el
// grosor y la opacidad de cada letra.
export function PressureHeading({ as: Tag = 'h2', title, accent, className, children, ...rest }) {
  const headingRef = useRef(null);

  useEffect(() => {
    const heading = headingRef.current;
    if (!heading) return undefined;

    const letters = [];
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let pointerX = 0;
    let pointerY = 0;
    let currentX = 0;
    let currentY = 0;
    let steering = false;
    let visible = true;
    let ready = false;
    let raf = 0;

    const measure = () => {
      const box = heading.getBoundingClientRect();
      letters.length = 0;
      heading.querySelectorAll('[data-pressure-letter]').forEach((el) => {
        const rect = el.getBoundingClientRect();
        letters.push({
          el,
          x: rect.left - box.left + rect.width / 2,
          y: rect.top - box.top + rect.height / 2,
          weight: 0,
          opacity: 0,
        });
      });
      if (!ready) {
        currentX = heading.clientWidth / 2;
        currentY = heading.clientHeight / 2;
        pointerX = currentX;
        pointerY = currentY;
        ready = true;
      }
    };
    measure();
    document.fonts?.ready.then(measure);

    const onResize = () => measure();
    window.addEventListener('resize', onResize);
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(heading);

    const onMove = (event) => {
      const box = heading.getBoundingClientRect();
      pointerX = event.clientX - box.left;
      pointerY = event.clientY - box.top;
      steering = true;
    };
    const onLeave = () => { steering = false; };
    heading.addEventListener('pointermove', onMove);
    heading.addEventListener('pointerleave', onLeave);

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { rootMargin: '120px' });
    observer.observe(heading);

    const tick = (time) => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      if (!steering) {
        if (reduced) {
          pointerX = heading.clientWidth / 2;
          pointerY = heading.clientHeight / 2;
        } else {
          pointerX = (0.5 + 0.38 * Math.sin(time / 1700)) * heading.clientWidth;
          pointerY = (0.5 + 0.28 * Math.sin(time / 850)) * heading.clientHeight;
        }
      }
      currentX += (pointerX - currentX) * EASE;
      currentY += (pointerY - currentY) * EASE;

      for (let i = 0; i < letters.length; i += 1) {
        const letter = letters[i];
        const dx = currentX - letter.x;
        const dy = currentY - letter.y;
        const closeness = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / REACH_PX);
        const pressure = closeness * closeness;
        const weight = WEIGHT_LIGHT + (WEIGHT_HEAVY - WEIGHT_LIGHT) * pressure;
        const opacity = OPACITY_LIGHT + (1 - OPACITY_LIGHT) * pressure;
        if (Math.abs(letter.weight - weight) > 0.6) {
          letter.el.style.fontWeight = weight.toFixed(1);
          letter.weight = weight;
        }
        if (Math.abs(letter.opacity - opacity) > 0.02) {
          letter.el.style.opacity = opacity.toFixed(3);
          letter.opacity = opacity;
        }
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      heading.removeEventListener('pointermove', onMove);
      heading.removeEventListener('pointerleave', onLeave);
    };
  }, [title, accent]);

  return (
    <Tag ref={headingRef} className={['pressure-heading', className].filter(Boolean).join(' ')} {...rest}>
      <PressureText text={title} />
      {accent && (
        <>
          {' '}
          <span className="script-word">{accent}</span>
        </>
      )}
      {children}
    </Tag>
  );
}

export default PressureHeading;
