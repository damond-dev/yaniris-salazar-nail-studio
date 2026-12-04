import { useRef } from 'react';

export function GlowCard({ children, className = '' }) {
  const ref = useRef(null);
  const handlePointerMove = (event) => {
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds) return;
    ref.current.style.setProperty('--pointer-x', `${event.clientX - bounds.left}px`);
    ref.current.style.setProperty('--pointer-y', `${event.clientY - bounds.top}px`);
  };
  return (
    <article ref={ref} onPointerMove={handlePointerMove} className={`glow-card ${className}`}>
      <div className="glow-card__light" aria-hidden="true" />
      <div className="glow-card__content">{children}</div>
    </article>
  );
}
