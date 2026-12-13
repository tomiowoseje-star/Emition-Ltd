import type { ProductIllustrationId, ProductItem } from '../utils/products';
import { SafeImage } from './SafeImage';

function StudioBackdrop({ idPrefix }: { idPrefix: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${idPrefix}-bg`} cx="50%" cy="38%" r="68%">
          <stop offset="0%" stopColor="#162338" />
          <stop offset="52%" stopColor="#0A0E16" />
          <stop offset="100%" stopColor="#05070B" />
        </radialGradient>
        <radialGradient id={`${idPrefix}-warm-rim`} cx="78%" cy="22%" r="42%">
          <stop offset="0%" stopColor="#FFF8B3" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#FFF8B3" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${idPrefix}-cool-rim`} cx="22%" cy="30%" r="46%">
          <stop offset="0%" stopColor="#679CE0" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#679CE0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-slate`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B2432" />
          <stop offset="48%" stopColor="#10151F" />
          <stop offset="100%" stopColor="#080B10" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-white-body`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#E6EBF2" />
          <stop offset="100%" stopColor="#C1CAD8" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-white-side`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DCE3EE" />
          <stop offset="65%" stopColor="#B8C3D4" />
          <stop offset="100%" stopColor="#94A2B8" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-metal`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#434C5C" />
          <stop offset="45%" stopColor="#262D3A" />
          <stop offset="100%" stopColor="#141821" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-graphite`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B4554" />
          <stop offset="42%" stopColor="#1E242F" />
          <stop offset="100%" stopColor="#0E1219" />
        </linearGradient>
      </defs>

      {/* Studio void & rim lights */}
      <rect width="400" height="300" fill={`url(#${idPrefix}-bg)`} />
      <rect width="400" height="300" fill={`url(#${idPrefix}-warm-rim)`} />
      <rect width="400" height="300" fill={`url(#${idPrefix}-cool-rim)`} />

      {/* Dark obsidian slate plinth */}
      <path
        d="M18 228 L94 192 L316 192 L386 232 L364 274 L38 274 Z"
        fill={`url(#${idPrefix}-slate)`}
        stroke="rgba(103,156,224,0.16)"
        strokeWidth="1"
      />
      <path
        d="M38 274 L364 274 L386 232 L386 248 L364 288 L38 288 Z"
        fill="#07090E"
      />
      <ellipse cx="204" cy="232" rx="110" ry="18" fill="rgba(0,0,0,0.58)" />
    </>
  );
}

function UsbCPort({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <rect
        x="-17"
        y="-6"
        width="34"
        height="12"
        rx="6"
        fill="#1D222C"
        stroke="#8895A8"
        strokeWidth="1.4"
      />
      <rect x="-13" y="-3.2" width="26" height="6.4" rx="3.2" fill="#080A0F" />
      <rect x="-10" y="-1" width="20" height="2" rx="1" fill="#C68B59" />
    </g>
  );
}

function StudioHardwareSvg({
  illustrationId,
  alt,
}: {
  illustrationId: ProductIllustrationId;
  alt: string;
}) {
  if (illustrationId === '40w-dynamic-adapter') {
    const p = 'p40w';
    return (
      <svg
        role="img"
        aria-label={alt}
        viewBox="0 0 400 300"
        className="h-full w-full"
      >
        <StudioBackdrop idPrefix={p} />
        {/* Rear metal prongs peek */}
        <rect x="106" y="132" width="16" height="24" rx="2" fill="#8B96A8" />
        <rect x="106" y="132" width="16" height="6" rx="1" fill="#D4DCE8" />
        {/* Side extrusion */}
        <path
          d="M124 88 C124 72 138 64 156 64 L228 76 C244 79 252 92 252 108 L252 212 C252 226 240 234 224 232 L144 218 C130 215 124 202 124 188 Z"
          fill={`url(#${p}-white-side)`}
        />
        {/* Top glossy highlight rim */}
        <path
          d="M136 74 L234 88"
          stroke="#FFF8B3"
          strokeOpacity="0.52"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Front chamfered faceplate */}
        <rect
          x="182"
          y="80"
          width="112"
          height="146"
          rx="22"
          fill={`url(#${p}-white-body)`}
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
        <rect
          x="192"
          y="90"
          width="92"
          height="126"
          rx="16"
          fill="none"
          stroke="rgba(16,44,82,0.12)"
          strokeWidth="1.5"
        />
        {/* Subtle dynamic boost indicator slit */}
        <rect x="226" y="114" width="24" height="3.5" rx="1.75" fill="#FFF8B3" />
        <UsbCPort x={238} y={160} scale={1.15} />
        {/* Crisp power engraving */}
        <text
          x="238"
          y="202"
          textAnchor="middle"
          fill="#6E7C91"
          fontSize="11"
          fontWeight="700"
          letterSpacing="1.4"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          40W · 60W MAX
        </text>
      </svg>
    );
  }

  if (illustrationId === '70w-power-adapter') {
    const p = 'p70w';
    return (
      <svg
        role="img"
        aria-label={alt}
        viewBox="0 0 400 300"
        className="h-full w-full"
      >
        <StudioBackdrop idPrefix={p} />
        {/* Wide pro power brick side extrusion */}
        <path
          d="M96 86 C96 70 110 60 128 60 L234 68 C252 70 262 82 262 98 L262 214 C262 228 248 236 232 234 L118 220 C104 218 96 206 96 190 Z"
          fill={`url(#${p}-white-side)`}
        />
        {/* Top warm specular edge */}
        <path
          d="M114 68 L244 78"
          stroke="#FFF8B3"
          strokeOpacity="0.48"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Precision pro front square face */}
        <rect
          x="164"
          y="72"
          width="146"
          height="156"
          rx="20"
          fill={`url(#${p}-white-body)`}
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
        {/* Corner bevel inner frame */}
        <rect
          x="176"
          y="84"
          width="122"
          height="132"
          rx="14"
          fill="none"
          stroke="rgba(16,44,82,0.12)"
          strokeWidth="1.5"
        />
        {/* Centered precision USB-C recess */}
        <UsbCPort x={237} y={148} scale={1.25} />
        <text
          x="237"
          y="196"
          textAnchor="middle"
          fill="#6E7C91"
          fontSize="12"
          fontWeight="700"
          letterSpacing="1.8"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          70W USB-C
        </text>
      </svg>
    );
  }

  if (illustrationId === '35w-dual-port-adapter') {
    const p = 'p35w';
    return (
      <svg
        role="img"
        aria-label={alt}
        viewBox="0 0 400 300"
        className="h-full w-full"
      >
        <StudioBackdrop idPrefix={p} />
        {/* Compact slim dual-port chassis */}
        <path
          d="M114 96 C114 80 128 70 144 70 L226 78 C242 80 252 92 252 108 L252 210 C252 224 240 232 224 230 L134 218 C120 216 114 204 114 190 Z"
          fill={`url(#${p}-white-side)`}
        />
        <path
          d="M130 78 L234 88"
          stroke="#679CE0"
          strokeOpacity="0.55"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Front dual-port faceplate */}
        <rect
          x="178"
          y="78"
          width="120"
          height="148"
          rx="22"
          fill={`url(#${p}-white-body)`}
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
        <rect
          x="189"
          y="89"
          width="98"
          height="126"
          rx="15"
          fill="none"
          stroke="rgba(16,44,82,0.12)"
          strokeWidth="1.5"
        />
        {/* Twin side-by-side / stacked USB-C ports */}
        <UsbCPort x={238} y={132} scale={1.12} />
        <UsbCPort x={238} y={168} scale={1.12} />
        <text
          x="238"
          y="202"
          textAnchor="middle"
          fill="#6E7C91"
          fontSize="11"
          fontWeight="700"
          letterSpacing="1.4"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          35W DUAL
        </text>
      </svg>
    );
  }

  if (illustrationId === 'anker-maggo-5k-slim') {
    const p = 'pmaggo';
    return (
      <svg
        role="img"
        aria-label={alt}
        viewBox="0 0 400 300"
        className="h-full w-full"
      >
        <StudioBackdrop idPrefix={p} />
        <rect
          x="140"
          y="46"
          width="124"
          height="188"
          rx="20"
          fill={`url(#${p}-metal)`}
          stroke="#679CE0"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <rect
          x="148"
          y="48"
          width="120"
          height="184"
          rx="18"
          fill={`url(#${p}-graphite)`}
          stroke="rgba(255, 248, 179,0.35)"
          strokeWidth="1.2"
        />
        <circle
          cx="208"
          cy="126"
          r="38"
          fill="none"
          stroke="#8EA2BE"
          strokeOpacity="0.6"
          strokeWidth="5.5"
        />
        <circle
          cx="208"
          cy="126"
          r="38"
          fill="none"
          stroke="#FFF8B3"
          strokeOpacity="0.32"
          strokeWidth="1.2"
        />
        <rect
          x="205.5"
          y="174"
          width="5"
          height="18"
          rx="2.5"
          fill="#8EA2BE"
          opacity="0.72"
        />
        <g transform="translate(190, 210)">
          <circle cx="0" cy="0" r="2.2" fill="#FFF8B3" />
          <circle cx="12" cy="0" r="2.2" fill="#FFF8B3" />
          <circle cx="24" cy="0" r="2.2" fill="#FFF8B3" />
          <circle cx="36" cy="0" r="2.2" fill="#679CE0" opacity="0.75" />
        </g>
      </svg>
    );
  }

  if (illustrationId === 'anker-nano-67w-node') {
    const p = 'pnano67';
    return (
      <svg
        role="img"
        aria-label={alt}
        viewBox="0 0 400 300"
        className="h-full w-full"
      >
        <StudioBackdrop idPrefix={p} />
        {/* Flat braided power cord exiting rear */}
        <path
          d="M90 198 C64 198 54 176 74 160 C92 146 116 146 134 148"
          fill="none"
          stroke="#2E3747"
          strokeWidth="10"
          strokeLinecap="round"
        />
        {/* Ultra-slim desktop power bar chassis */}
        <path
          d="M84 156 L124 120 L312 120 L330 154 L330 202 L84 202 Z"
          fill={`url(#${p}-graphite)`}
          stroke="#679CE0"
          strokeOpacity="0.36"
          strokeWidth="1.3"
        />
        {/* Matte anodized top surface */}
        <path
          d="M84 156 L124 120 L312 120 L292 156 Z"
          fill={`url(#${p}-metal)`}
        />
        {/* Two recessed AC outlet silhouettes on top */}
        <rect x="132" y="130" width="44" height="18" rx="4" fill="#0B0F17" stroke="#536075" strokeWidth="1" />
        <rect x="192" y="130" width="44" height="18" rx="4" fill="#0B0F17" stroke="#536075" strokeWidth="1" />
        <rect x="145" y="136" width="5" height="6" rx="1" fill="#8A99B0" />
        <rect x="159" y="136" width="5" height="6" rx="1" fill="#8A99B0" />
        <rect x="205" y="136" width="5" height="6" rx="1" fill="#8A99B0" />
        <rect x="219" y="136" width="5" height="6" rx="1" fill="#8A99B0" />
        {/* Front port array: 2x USB-C + 2x USB-A */}
        <UsbCPort x={132} y={179} scale={0.82} />
        <UsbCPort x={176} y={179} scale={0.82} />
        <rect x="206" y="172" width="26" height="14" rx="2.5" fill="#181D27" stroke="#7E8CA1" strokeWidth="1.2" />
        <rect x="210" y="175" width="18" height="4" rx="1" fill="#2A62C4" />
        <rect x="242" y="172" width="26" height="14" rx="2.5" fill="#181D27" stroke="#7E8CA1" strokeWidth="1.2" />
        <rect x="246" y="175" width="18" height="4" rx="1" fill="#2A62C4" />
        <circle cx="290" cy="179" r="3" fill="#FFF8B3" />
        <text
          x="206"
          y="222"
          textAnchor="middle"
          fill="#8E9CB3"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="1.6"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          67W · 6-IN-1 NODE
        </text>
      </svg>
    );
  }

  if (illustrationId === 'belkin-surgeplus-node') {
    const p = 'pbelknode';
    return (
      <svg
        role="img"
        aria-label={alt}
        viewBox="0 0 400 300"
        className="h-full w-full"
      >
        <StudioBackdrop idPrefix={p} />
        {/* Sculpted white/slate horizontal 3-way UK power node */}
        <rect
          x="74"
          y="108"
          width="252"
          height="104"
          rx="18"
          fill={`url(#${p}-white-body)`}
          stroke="#FFFFFF"
          strokeWidth="1.4"
        />
        <rect
          x="84"
          y="118"
          width="232"
          height="84"
          rx="12"
          fill="none"
          stroke="rgba(16,44,82,0.12)"
          strokeWidth="1.4"
        />
        {/* 3 UK socket modules */}
        {[118, 174, 230].map((cx) => (
          <g key={cx} transform={`translate(${cx}, 158)`}>
            <rect x="-20" y="-22" width="40" height="44" rx="7" fill="#DCE3EE" stroke="#9AA8BC" strokeWidth="1.1" />
            <rect x="-3" y="-13" width="6" height="9" rx="1" fill="#1C2433" />
            <rect x="-13" y="4" width="9" height="5" rx="1" fill="#1C2433" />
            <rect x="4" y="4" width="9" height="5" rx="1" fill="#1C2433" />
          </g>
        ))}
        {/* Right-side 30W USB-C PD bay */}
        <rect x="266" y="130" width="38" height="60" rx="8" fill="#111826" />
        <UsbCPort x={285} y={150} scale={0.76} />
        <circle cx="285" cy="174" r="3" fill="#FFF8B3" />
        <text
          x="200"
          y="236"
          textAnchor="middle"
          fill="#8E9CB3"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="1.6"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          3-WAY · 30W PD NODE
        </text>
      </svg>
    );
  }

  if (illustrationId === 'anker-prime-100w-node') {
    const p = 'pprime100';
    return (
      <svg
        role="img"
        aria-label={alt}
        viewBox="0 0 400 300"
        className="h-full w-full"
      >
        <StudioBackdrop idPrefix={p} />
        {/* Gunmetal metallic travel node body */}
        <path
          d="M114 96 C114 82 126 72 142 72 L222 80 C238 82 248 92 248 108 L248 206 C248 220 236 228 220 226 L132 214 C118 212 114 202 114 188 Z"
          fill={`url(#${p}-metal)`}
        />
        <path d="M132 80 L232 90" stroke="#FFF8B3" strokeOpacity="0.48" strokeWidth="2.5" strokeLinecap="round" />
        {/* Brushed graphite faceplate */}
        <rect
          x="176"
          y="80"
          width="116"
          height="146"
          rx="18"
          fill={`url(#${p}-graphite)`}
          stroke="#7C8FA9"
          strokeOpacity="0.55"
          strokeWidth="1.4"
        />
        {/* 2x USB-C + 1x USB-A */}
        <UsbCPort x={234} y={118} scale={1.0} />
        <UsbCPort x={234} y={150} scale={1.0} />
        <rect x="214" y="174" width="40" height="16" rx="3" fill="#131822" stroke="#7E8CA1" strokeWidth="1.2" />
        <rect x="220" y="178" width="28" height="4.5" rx="1" fill="#2A62C4" />
        <text
          x="234"
          y="214"
          textAnchor="middle"
          fill="#FFF8B3"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="1.6"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          100W GaN NODE
        </text>
      </svg>
    );
  }

  if (illustrationId === 'anker-prime-250w-nexus') {
    const p = 'pnexus250';
    return (
      <svg
        role="img"
        aria-label={alt}
        viewBox="0 0 400 300"
        className="h-full w-full"
      >
        <StudioBackdrop idPrefix={p} />
        {/* Desktop tower nexus body */}
        <rect
          x="110"
          y="58"
          width="180"
          height="172"
          rx="20"
          fill={`url(#${p}-graphite)`}
          stroke="#679CE0"
          strokeOpacity="0.48"
          strokeWidth="1.5"
        />
        {/* Side smart control dial */}
        <rect x="290" y="106" width="12" height="44" rx="4" fill="#8B98AC" />
        {/* Live wattage telemetry screen */}
        <rect x="130" y="76" width="140" height="54" rx="10" fill="#070B12" stroke="#234C87" strokeWidth="1.4" />
        <text
          x="200"
          y="108"
          textAnchor="middle"
          fill="#FFF8B3"
          fontSize="22"
          fontWeight="700"
          fontFamily="ui-monospace, SFMono-Regular, monospace"
        >
          250W
        </text>
        <text
          x="200"
          y="122"
          textAnchor="middle"
          fill="#679CE0"
          fontSize="8.5"
          fontWeight="600"
          letterSpacing="1.6"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          6-PORT POWER NEXUS
        </text>
        {/* 4x USB-C + 2x USB-A grid */}
        <UsbCPort x={156} y={156} scale={0.85} />
        <UsbCPort x={200} y={156} scale={0.85} />
        <UsbCPort x={244} y={156} scale={0.85} />
        <UsbCPort x={156} y={188} scale={0.85} />
        <rect x="184" y="181" width="30" height="14" rx="2.5" fill="#141923" stroke="#7E8CA1" strokeWidth="1.2" />
        <rect x="189" y="184.5" width="20" height="4" rx="1" fill="#2A62C4" />
        <rect x="228" y="181" width="30" height="14" rx="2.5" fill="#141923" stroke="#7E8CA1" strokeWidth="1.2" />
        <rect x="233" y="184.5" width="20" height="4" rx="1" fill="#2A62C4" />
      </svg>
    );
  }

  if (illustrationId === 'anker-solix-c300-nexus') {
    const p = 'psolix300';
    return (
      <svg
        role="img"
        aria-label={alt}
        viewBox="0 0 400 300"
        className="h-full w-full"
      >
        <StudioBackdrop idPrefix={p} />
        {/* Top carry strap & illuminated dome */}
        <path
          d="M158 66 C158 44 242 44 242 66"
          fill="none"
          stroke="#485568"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <rect x="166" y="54" width="68" height="14" rx="7" fill="#FFF8B3" opacity="0.88" />
        {/* Vertical power station tower */}
        <rect
          x="130"
          y="68"
          width="140"
          height="168"
          rx="18"
          fill={`url(#${p}-graphite)`}
          stroke="#679CE0"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        {/* Metallic mid bezel */}
        <rect x="142" y="82" width="116" height="44" rx="8" fill="#070B12" stroke="#234C87" strokeWidth="1.2" />
        <text
          x="200"
          y="108"
          textAnchor="middle"
          fill="#FFF8B3"
          fontSize="16"
          fontWeight="700"
          fontFamily="ui-monospace, SFMono-Regular, monospace"
        >
          288Wh · 300W
        </text>
        {/* High-output USB-C + DC port array */}
        <UsbCPort x={166} y={152} scale={0.86} />
        <UsbCPort x={234} y={152} scale={0.86} />
        <UsbCPort x={166} y={182} scale={0.86} />
        <circle cx="234" cy="182" r="11" fill="#101520" stroke="#7E8CA1" strokeWidth="1.6" />
        <circle cx="234" cy="182" r="4" fill="#FFF8B3" opacity="0.75" />
        {/* Lower cooling vent slits */}
        <rect x="156" y="210" width="88" height="3" rx="1.5" fill="#2B3649" />
        <rect x="156" y="218" width="88" height="3" rx="1.5" fill="#2B3649" />
      </svg>
    );
  }

  // belkin-3in1-nexus
  const p = 'pbelk3in1';
  return (
    <svg
      role="img"
      aria-label={alt}
      viewBox="0 0 400 300"
      className="h-full w-full"
    >
      <StudioBackdrop idPrefix={p} />
      {/* Circular weighted dark base with earbud pad */}
      <ellipse cx="200" cy="212" rx="74" ry="20" fill={`url(#${p}-graphite)`} stroke="#679CE0" strokeOpacity="0.45" strokeWidth="1.4" />
      <ellipse cx="200" cy="208" rx="34" ry="9" fill="#0B0F17" stroke="rgba(255, 248, 179,0.35)" strokeWidth="1.2" />
      {/* Sculptural brushed metal T-stem */}
      <rect x="193" y="96" width="14" height="114" rx="6" fill={`url(#${p}-metal)`} />
      <rect x="130" y="98" width="140" height="10" rx="5" fill={`url(#${p}-metal)`} />
      {/* Left Qi2 MagSafe floating phone pad */}
      <circle cx="136" cy="104" r="34" fill={`url(#${p}-graphite)`} stroke="#8EA2BE" strokeWidth="2.5" />
      <circle cx="136" cy="104" r="22" fill="none" stroke="#FFF8B3" strokeOpacity="0.55" strokeWidth="2" />
      {/* Right Apple Watch magnetic fast puck */}
      <circle cx="268" cy="104" r="22" fill={`url(#${p}-white-body)`} stroke="#8EA2BE" strokeWidth="2" />
      <circle cx="268" cy="104" r="12" fill="none" stroke="#679CE0" strokeOpacity="0.55" strokeWidth="1.5" />
      <text
        x="200"
        y="250"
        textAnchor="middle"
        fill="#8E9CB3"
        fontSize="10.5"
        fontWeight="700"
        letterSpacing="1.6"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        3-IN-1 MAGNETIC NEXUS
      </text>
    </svg>
  );
}

interface ProductVisualProps {
  product: ProductItem;
  className?: string;
  borderless?: boolean;
}

const SEAMLESS_VISUAL_MASK = {
  WebkitMaskImage:
    'radial-gradient(ellipse 50% 50% at 50% 50%, #000 50%, rgba(0,0,0,0.88) 74%, rgba(0,0,0,0.32) 91%, transparent 100%)',
  maskImage:
    'radial-gradient(ellipse 50% 50% at 50% 50%, #000 50%, rgba(0,0,0,0.88) 74%, rgba(0,0,0,0.32) 91%, transparent 100%)',
} as const;

export function ProductVisual({
  product,
  className = '',
  borderless = true,
}: ProductVisualProps) {
  return (
    <div
      className={`relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden p-2.5 ${
        borderless ? 'bg-transparent' : 'bg-[#060910]'
      } ${className}`}
    >
      {product.imageSrc ? (
        <SafeImage
          src={product.imageSrc}
          alt={product.alt}
          style={borderless ? SEAMLESS_VISUAL_MASK : undefined}
          className="h-auto max-h-full w-auto max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : product.illustrationId ? (
        <div
          className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
          style={borderless ? SEAMLESS_VISUAL_MASK : undefined}
        >
          <StudioHardwareSvg
            illustrationId={product.illustrationId}
            alt={product.alt}
          />
        </div>
      ) : null}
    </div>
  );
}
