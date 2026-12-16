const base = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

export function ArrowRight({ size = 20, color = "currentColor", className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...base}>
      <path d="M5 12h14M13 6l6 6-6 6" stroke={color} strokeWidth="2.4" />
    </svg>
  );
}

export function Clock({ size = 20, color = "#1293C6" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base}>
      <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2" />
      <path d="M12 7v5l3 2" stroke={color} strokeWidth="2" />
    </svg>
  );
}

export function Chat({ size = 36, color = "#1293C6" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base}>
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" stroke={color} strokeWidth="1.8" />
    </svg>
  );
}

export function Growth({ size = 36, color = "#1293C6" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base}>
      <path d="M3 17l6-6 4 4 8-8M15 7h6v6" stroke={color} strokeWidth="1.8" />
    </svg>
  );
}

export function Globe({ size = 36, color = "#1293C6" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base}>
      <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.8" />
      <path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9M12 3C9.5 5.6 8.2 8.6 8.2 12s1.3 6.4 3.8 9M3 12h18" stroke={color} strokeWidth="1.8" />
    </svg>
  );
}

export function Plane({ size = 22, color = "#FCAE47", className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} className={className} aria-hidden="true">
      <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
    </svg>
  );
}
