import Svg, { Path, Circle } from "react-native-svg";

const base = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" };

export function ArrowRight({ size = 20, color = "#0E2433" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M5 12h14M13 6l6 6-6 6" stroke={color} strokeWidth={2.4} {...base} />
    </Svg>
  );
}

export function Clock({ size = 20, color = "#1293C6" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={2} {...base} />
      <Path d="M12 7v5l3 2" stroke={color} strokeWidth={2} {...base} />
    </Svg>
  );
}

export function Chat({ size = 36, color = "#1293C6" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" stroke={color} strokeWidth={1.8} {...base} />
    </Svg>
  );
}

export function Growth({ size = 36, color = "#1293C6" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M3 17l6-6 4 4 8-8M15 7h6v6" stroke={color} strokeWidth={1.8} {...base} />
    </Svg>
  );
}

export function Globe({ size = 36, color = "#1293C6" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={1.8} {...base} />
      <Path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9M12 3C9.5 5.6 8.2 8.6 8.2 12s1.3 6.4 3.8 9M3 12h18" stroke={color} strokeWidth={1.8} {...base} />
    </Svg>
  );
}
