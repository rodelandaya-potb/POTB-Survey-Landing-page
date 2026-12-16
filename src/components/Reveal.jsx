import { useEffect, useRef, useState } from "react";

// True habang nasa screen ang element, at false kapag lumabas.
// Kaya umuulit ang animation pag nag-scroll down at pag nag-scroll up.
export function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return [ref, inView];
}

// Lumilitaw (fade + angat) tuwing papasok sa screen.
export default function Reveal({ children, className = "", delay = 0, style }) {
  const [ref, inView] = useInView(0.15);

  return (
    <div ref={ref} style={{ "--d": `${delay}ms`, ...style }} className={`reveal ${inView ? "in" : ""} ${className}`}>
      {children}
    </div>
  );
}
