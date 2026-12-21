import type { ArtKey } from '../content/types';

/**
 * Ilustrasi vektor sederhana untuk tiap kategori belajar. Dibuat sebagai SVG
 * lokal agar tetap ringan dan tersedia tanpa internet.
 */
const PALETTE: Record<ArtKey, { sky: string; water: string; accent: string }> = {
  intro: { sky: '#E7F4F7', water: '#3198B5', accent: '#176B45' },
  prep: { sky: '#F7F8F2', water: '#3198B5', accent: '#8B6848' },
  pond: { sky: '#E7F4F7', water: '#2A87A2', accent: '#43A66B' },
  seed: { sky: '#EAF5EC', water: '#3198B5', accent: '#E9A23B' },
  feed: { sky: '#FBF3E4', water: '#3198B5', accent: '#B27A2E' },
  water: { sky: '#E7F4F7', water: '#1F7F9C', accent: '#3198B5' },
  growth: { sky: '#EAF5EC', water: '#3198B5', accent: '#176B45' },
  harvest: { sky: '#FBF3E4', water: '#3198B5', accent: '#E9A23B' },
  business: { sky: '#F7F8F2', water: '#3198B5', accent: '#104A32' },
  health: { sky: '#FDEDEB', water: '#3198B5', accent: '#D95C52' },
};

function Fish({ x, y, s = 1, color = '#4B5B52' }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 C 14 -10, 40 -10, 54 0 C 40 9, 14 9, 0 0 Z" fill={color} />
      <path d="M52 0 L 68 -9 L 64 0 L 68 9 Z" fill={color} />
      <circle cx="9" cy="-2" r="1.8" fill="#fff" />
      <path d="M2 1 L -10 6 M2 -1 L -10 -6 M3 2 L -7 10" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
    </g>
  );
}

function Motif({ art, accent }: { art: ArtKey; accent: string }) {
  switch (art) {
    case 'prep':
      return (
        <g>
          <rect x="250" y="38" width="56" height="34" rx="6" fill={accent} opacity=".9" />
          <path d="M262 52 h32 M262 60 h20" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'pond':
      return <rect x="236" y="36" width="80" height="40" rx="8" fill="none" stroke={accent} strokeWidth="5" />;
    case 'seed':
      return (
        <g fill={accent}>
          <circle cx="262" cy="50" r="6" />
          <circle cx="280" cy="42" r="5" />
          <circle cx="292" cy="58" r="7" />
          <circle cx="308" cy="46" r="4" />
        </g>
      );
    case 'feed':
      return (
        <g>
          <path d="M252 30 h52 l-6 46 h-40 Z" fill={accent} />
          <path d="M262 48 h32" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'water':
      return (
        <g>
          <path d="M280 24 C 268 44, 262 52, 262 60 a18 18 0 0 0 36 0 C 298 52, 292 44, 280 24 Z" fill={accent} />
          <path d="M272 60 a8 8 0 0 0 8 8" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'growth':
      return <path d="M244 76 L 268 56 L 284 64 L 314 32 M300 32 h14 v14" stroke={accent} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    case 'harvest':
      return (
        <g>
          <path d="M248 40 h64 l-8 36 h-48 Z" fill={accent} />
          <path d="M256 52 h48 M260 64 h40" stroke="#fff" strokeWidth="3" />
        </g>
      );
    case 'business':
      return (
        <g fill={accent}>
          <rect x="252" y="56" width="12" height="20" rx="2" />
          <rect x="270" y="44" width="12" height="32" rx="2" />
          <rect x="288" y="32" width="12" height="44" rx="2" />
        </g>
      );
    case 'health':
      return (
        <g>
          <circle cx="280" cy="52" r="24" fill={accent} />
          <path d="M280 40 v24 M268 52 h24" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        </g>
      );
    default:
      return (
        <g>
          <circle cx="286" cy="48" r="20" fill={accent} opacity=".9" />
          <path d="M276 48 l7 7 l13 -14" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
  }
}

export function CategoryArt({ art, height }: { art: ArtKey; height?: number }) {
  const c = PALETTE[art];
  return (
    <div className="illustration" style={height ? { aspectRatio: 'auto', height } : undefined} aria-hidden="true">
      <svg viewBox="0 0 360 158" preserveAspectRatio={height ? 'xMaxYMid slice' : 'xMidYMid slice'}>
        <rect width="360" height="158" fill={c.sky} />
        <circle cx="54" cy="40" r="20" fill="#F4C860" opacity=".75" />
        <Motif art={art} accent={c.accent} />
        <path d="M0 96 C 60 86, 120 106, 180 96 S 300 86, 360 96 V158 H0 Z" fill={c.water} />
        <path d="M0 112 C 60 102, 120 122, 180 112 S 300 102, 360 112 V158 H0 Z" fill={c.water} opacity=".8" />
        <Fish x={70} y={128} s={1} color="#2F3E36" />
        <Fish x={190} y={140} s={0.75} color="#3C4B43" />
        <g fill="#fff" opacity=".55">
          <circle cx="66" cy="114" r="2.5" />
          <circle cx="60" cy="106" r="1.8" />
          <circle cx="184" cy="128" r="2" />
        </g>
      </svg>
    </div>
  );
}
