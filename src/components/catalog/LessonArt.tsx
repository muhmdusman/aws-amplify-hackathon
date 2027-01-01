/**
 * Small illustrations for lesson cards, drawn in the shared visual language
 * (red force, blue velocity, green acceleration, purple momentum). Motion is
 * CSS-only and switched off under prefers-reduced-motion.
 */
const F = "var(--vector-force)";
const V = "var(--vector-vel)";
const A = "var(--vector-acc)";
const P = "var(--momentum)";
const OBJ = "var(--obj-a)";
const OBJ2 = "var(--obj-b)";
const INK = "var(--ink-2)";

function Arrow({ x1, y1, x2, y2, c, w = 3 }: { x1: number; y1: number; x2: number; y2: number; c: string; w?: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 7;
  const p = `${x2},${y2} ${x2 - h * Math.cos(a - 0.5)},${y2 - h * Math.sin(a - 0.5)} ${x2 - h * Math.cos(a + 0.5)},${y2 - h * Math.sin(a + 0.5)}`;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - 4 * Math.cos(a)} y2={y2 - 4 * Math.sin(a)} stroke={c} strokeWidth={w} strokeLinecap="round" />
      <polygon points={p} fill={c} />
    </g>
  );
}

const ART: Record<string, React.ReactNode> = {
  forces: (
    <>
      <line x1="10" y1="62" x2="150" y2="62" stroke={INK} strokeWidth="2" />
      <g className="art-slide">
        <rect x="62" y="36" width="36" height="26" rx="3" fill={OBJ} />
        <Arrow x1={98} y1={49} x2={132} y2={49} c={F} w={4} />
        <Arrow x1={62} y1={49} x2={42} y2={49} c={F} w={4} />
      </g>
    </>
  ),
  types: (
    <>
      <line x1="10" y1="62" x2="150" y2="62" stroke={INK} strokeWidth="2" />
      <rect x="22" y="44" width="46" height="18" fill="var(--wood)" />
      <rect x="32" y="36" width="26" height="8" fill={OBJ2} />
      <Arrow x1={45} y1={40} x2={45} y2={14} c={F} />
      <line x1="112" y1="6" x2="112" y2="30" stroke="var(--rope)" strokeWidth="2" />
      <circle cx="112" cy="36" r="7" fill="var(--obj-c)" />
      <Arrow x1={124} y1={36} x2={124} y2={14} c={F} />
      <Arrow x1={100} y1={36} x2={100} y2={58} c={F} />
    </>
  ),
  inertia: (
    <>
      <rect x="8" y="52" width="144" height="12" rx="2" fill="var(--surf-ice)" />
      <g className="art-glide">
        <ellipse cx="40" cy="50" rx="13" ry="5" fill={OBJ} />
        <Arrow x1={40} y1={36} x2={72} y2={36} c={V} />
      </g>
    </>
  ),
  carts: (
    <>
      <line x1="10" y1="62" x2="150" y2="62" stroke={INK} strokeWidth="2" />
      <g className="art-accel">
        <rect x="20" y="40" width="34" height="16" rx="3" fill={OBJ} />
        <circle cx="28" cy="58" r="4" fill={INK} />
        <circle cx="46" cy="58" r="4" fill={INK} />
        <Arrow x1={54} y1={48} x2={80} y2={48} c={F} w={4} />
        <Arrow x1={24} y1={30} x2={50} y2={30} c={A} />
      </g>
      {[30, 50, 78, 114].map((x) => (
        <circle key={x} cx={x} cy={66} r="2.5" fill={OBJ} />
      ))}
    </>
  ),
  pair: (
    <>
      <line x1="10" y1="62" x2="150" y2="62" stroke={INK} strokeWidth="2" />
      <g className="art-apart-l">
        <rect x="44" y="40" width="32" height="16" rx="3" fill={OBJ} />
        <Arrow x1={44} y1={48} x2={20} y2={48} c={F} w={4} />
      </g>
      <g className="art-apart-r">
        <rect x="84" y="40" width="32" height="16" rx="3" fill={OBJ2} />
        <Arrow x1={116} y1={48} x2={140} y2={48} c={F} w={4} />
      </g>
    </>
  ),
  scale: (
    <>
      <line x1="40" y1="6" x2="120" y2="6" stroke={INK} strokeWidth="3" />
      <path d="M60 6 l0 6 l-6 3 l12 4 l-12 4 l12 4 l-12 4 l6 3 l0 4" fill="none" stroke="var(--metal)" strokeWidth="2" />
      <rect x="51" y="38" width="18" height="18" fill={OBJ} />
      <path d="M100 6 l0 6 l-6 2 l12 3 l-12 3 l6 2 l0 4" fill="none" stroke="var(--metal)" strokeWidth="2" />
      <rect x="91" y="26" width="18" height="18" fill={OBJ} />
      <text x="54" y="70" fontSize="10" fill={INK}>Earth</text>
      <text x="90" y="56" fontSize="10" fill={INK}>Moon</text>
    </>
  ),
  friction: (
    <>
      <rect x="8" y="56" width="144" height="8" fill="var(--surf-wood)" />
      <rect x="54" y="32" width="28" height="24" rx="2" fill={OBJ} />
      <line x1="82" y1="44" x2="112" y2="44" stroke="var(--rope)" strokeWidth="2" />
      <Arrow x1={112} y1={38} x2={140} y2={38} c={F} />
      <Arrow x1={54} y1={54} x2={28} y2={54} c={F} />
    </>
  ),
  volume: (
    <>
      {[0, 1, 2].map((i) => (
        <rect key={`b${i}`} x={52 + i * 18} y="46" width="16" height="16" rx="2" fill={OBJ} />
      ))}
      {[0, 1, 2].map((i) => (
        <rect key={`t${i}`} className="art-drop" x={52 + i * 18} y="28" width="16" height="16" rx="2" fill={OBJ2} />
      ))}
      <line x1="44" y1="64" x2="116" y2="64" stroke={INK} strokeWidth="3" />
    </>
  ),
  speed: (
    <>
      <line x1="10" y1="56" x2="150" y2="56" stroke={INK} strokeWidth="3" />
      {[20, 46, 72, 98, 124].map((x) => (
        <circle key={x} cx={x} cy="61" r="2.6" fill={OBJ} />
      ))}
      <g className="art-glide">
        <rect x="14" y="38" width="30" height="12" rx="3" fill={OBJ} />
        <rect x="20" y="31" width="16" height="9" rx="2" fill="var(--metal)" />
        <circle cx="21" cy="52" r="4" fill={INK} />
        <circle cx="37" cy="52" r="4" fill={INK} />
        <Arrow x1={48} y1={36} x2={70} y2={36} c={V} w={3} />
      </g>
    </>
  ),
  spring: (
    <>
      <line x1="56" y1="6" x2="104" y2="6" stroke={INK} strokeWidth="3" />
      <path className="art-bounce" d="M80 6 L80 10 L71 13 L89 18 L71 23 L89 28 L80 31 L80 34" fill="none" stroke="var(--obj-b)" strokeWidth="2.5" strokeLinejoin="round" />
      <g className="art-drop">
        <rect x="70" y="34" width="20" height="13" rx="2" fill={OBJ} />
        <Arrow x1={97} y1={48} x2={97} y2={62} c={F} w={3} />
      </g>
    </>
  ),
  pendulum: (
    <>
      <line x1="40" y1="6" x2="120" y2="6" stroke={INK} strokeWidth="3" />
      <g className="art-swing" style={{ transformOrigin: "80px 6px" }}>
        <line x1="80" y1="6" x2="80" y2="54" stroke="var(--rope)" strokeWidth="2" />
        <circle cx="80" cy="58" r="8" fill={OBJ} />
      </g>
      <path d="M58 54 Q80 66 102 54" fill="none" stroke={INK} strokeDasharray="3 3" />
    </>
  ),
  collision: (
    <>
      <line x1="10" y1="62" x2="150" y2="62" stroke={INK} strokeWidth="2" />
      <g className="art-hit">
        <rect x="24" y="42" width="30" height="16" rx="3" fill={OBJ} />
        <rect x="24" y="30" width="26" height="6" fill={P} />
      </g>
      <rect x="92" y="42" width="30" height="16" rx="3" fill={OBJ2} />
    </>
  ),
  circle: (
    <>
      <circle cx="80" cy="36" r="26" fill="none" stroke={INK} strokeDasharray="3 3" />
      <circle cx="80" cy="36" r="3" fill="var(--metal)" />
      <g className="art-orbit" style={{ transformOrigin: "80px 36px" }}>
        <line x1="80" y1="36" x2="106" y2="36" stroke="var(--rope)" strokeWidth="2" />
        <circle cx="106" cy="36" r="6" fill={OBJ} />
        <Arrow x1={106} y1={36} x2={106} y2={12} c={V} />
        <Arrow x1={100} y1={40} x2={88} y2={40} c={F} />
      </g>
    </>
  ),
  advanced: (
    <>
      <path d="M12 60 Q50 4 90 30 T148 18" fill="none" stroke={OBJ} strokeWidth="3" />
      <path d="M12 60 Q50 10 90 36 T148 26" fill="none" stroke={INK} strokeDasharray="4 4" strokeWidth="2" />
    </>
  ),
};

export function LessonArt({ name, className = "" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 160 72" className={`lesson-art ${className}`} aria-hidden="true">
      {ART[name] ?? ART.advanced}
    </svg>
  );
}
