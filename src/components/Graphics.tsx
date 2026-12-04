import React from 'react';

interface CockroachSVGProps {
  squashed?: boolean;
  golden?: boolean;
  className?: string;
}

export const CockroachSVG: React.FC<CockroachSVGProps> = ({
  squashed = false,
  golden = false,
  className = 'w-24 h-24',
}) => {
  const bodyColor = golden ? '#D97706' : '#7C2D12';
  const shellHighlight = golden ? '#FDE047' : '#B45309';
  const headColor = golden ? '#92400E' : '#431407';
  const legColor = golden ? '#78350F' : '#290D04';

  if (squashed) {
    return (
      <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
        <g opacity="0.92">
          <path
            d="M60 18 C73 20 87 14 91 27 C97 38 110 48 101 60 C110 74 97 87 86 89 C79 103 63 108 52 97 C37 105 23 93 25 78 C12 69 15 51 27 45 C22 31 37 18 50 23 Z"
            fill={golden ? '#FEF08A' : '#84CC16'}
            opacity="0.72"
          />
          <ellipse cx="60" cy="60" rx="29" ry="15" transform="rotate(-18 60 60)" fill={bodyColor} opacity="0.9" />
          <path d="M36 40 L24 28 M44 79 L28 93 M81 40 L95 26 M77 79 L93 92" stroke={legColor} strokeWidth="3.8" strokeLinecap="round" />
          <line x1="48" y1="53" x2="54" y2="59" stroke="#FEF3C7" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="54" y1="53" x2="48" y2="59" stroke="#FEF3C7" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="65" y1="53" x2="71" y2="59" stroke="#FEF3C7" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="71" y1="53" x2="65" y2="59" stroke="#FEF3C7" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      {/* Ground shadow */}
      <ellipse cx="58" cy="65" rx="33" ry="20" fill="rgba(15, 23, 42, 0.2)" />
      {/* Long curved antennae pointing forward (right) */}
      <path
        d="M90 52 Q108 38 117 24 M90 68 Q108 82 117 96"
        fill="none"
        stroke={legColor}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* 6 jointed legs */}
      <g stroke={legColor} strokeWidth="3.4" strokeLinecap="round" fill="none">
        <path d="M44 46 L33 27 L21 22" />
        <path d="M59 44 L57 21 L47 14" />
        <path d="M74 46 L79 24 L89 18" />
        <path d="M44 74 L33 93 L21 98" />
        <path d="M59 76 L57 99 L47 106" />
        <path d="M74 74 L79 96 L89 102" />
      </g>
      {/* Abdomen & Wing Shells */}
      <ellipse cx="51" cy="60" rx="32" ry="19" fill={bodyColor} stroke={headColor} strokeWidth="2.4" />
      <path d="M22 60 Q51 46 80 57" fill="none" stroke={headColor} strokeWidth="2" />
      <ellipse cx="47" cy="53" rx="20" ry="6.5" fill={shellHighlight} opacity="0.52" />
      {/* Segment ribs */}
      <path
        d="M34 47 Q38 60 34 73 M46 44 Q50 60 46 76 M58 44 Q62 60 58 76"
        fill="none"
        stroke={headColor}
        strokeWidth="1.6"
        opacity="0.5"
      />
      {/* Thorax & Head */}
      <ellipse cx="78" cy="60" rx="12" ry="14.5" fill={headColor} />
      <circle cx="90" cy="60" r="8.5" fill={headColor} />
      {/* Expressive eyes */}
      <circle cx="93" cy="55" r="2.6" fill="#FFFBEB" />
      <circle cx="93" cy="65" r="2.6" fill="#FFFBEB" />
      <circle cx="94" cy="55" r="1.2" fill="#0F172A" />
      <circle cx="94" cy="65" r="1.2" fill="#0F172A" />
      {golden && (
        <path d="M43 60 L50 55 L57 60 L50 65 Z" fill="#FEF9C3" opacity="0.9" />
      )}
    </svg>
  );
};

interface WeaponSVGProps {
  weaponId: string;
  className?: string;
}

export const WeaponSVG: React.FC<WeaponSVGProps> = ({ weaponId, className = 'w-14 h-14' }) => {
  switch (weaponId) {
    case 'koran-gulung':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <g transform="rotate(-30 40 40)">
            <rect x="24" y="10" width="32" height="58" rx="6" fill="#E2E8F0" stroke="#334155" strokeWidth="2.5" />
            <ellipse cx="40" cy="14" rx="16" ry="5" fill="#CBD5E1" stroke="#334155" strokeWidth="2" />
            <ellipse cx="40" cy="14" rx="8" ry="2.2" fill="#64748B" />
            <line x1="30" y1="28" x2="50" y2="28" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="30" y1="36" x2="48" y2="36" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
            <line x1="30" y1="44" x2="50" y2="44" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
            <rect x="24" y="52" width="32" height="6" fill="#DC2626" opacity="0.85" />
          </g>
        </svg>
      );
    case 'sapu-lidi':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <g transform="rotate(-28 40 40)">
            <path d="M36 10 L44 10 L46 34 L34 34 Z" fill="#92400E" stroke="#451A03" strokeWidth="2" />
            <rect x="33" y="30" width="14" height="7" rx="2" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.5" />
            <path d="M34 37 L24 68 M37 37 L31 70 M40 37 L40 71 M43 37 L49 70 M46 37 L56 68" stroke="#D97706" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        </svg>
      );
    case 'raket-nyamuk':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <g transform="rotate(-30 40 40)">
            <ellipse cx="40" cy="28" rx="18" ry="21" fill="#FEF08A" fillOpacity="0.45" stroke="#CA8A04" strokeWidth="3.5" />
            <path d="M27 20 L53 20 M24 28 L56 28 M27 36 L53 36 M33 11 L33 45 M40 8 L40 48 M47 11 L47 45" stroke="#64748B" strokeWidth="1.3" />
            <rect x="36" y="49" width="8" height="24" rx="3" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />
            <circle cx="40" cy="56" r="2" fill="#EF4444" />
          </g>
        </svg>
      );
    case 'buku-bahasa':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <g transform="rotate(-12 40 40)">
            <rect x="18" y="14" width="44" height="52" rx="4" fill="#059669" stroke="#064E3B" strokeWidth="2.5" />
            <rect x="18" y="14" width="9" height="52" rx="2" fill="#047857" stroke="#064E3B" strokeWidth="2" />
            <rect x="31" y="23" width="24" height="14" rx="2" fill="#ECFDF5" />
            <line x1="34" y1="28" x2="52" y2="28" stroke="#065F46" strokeWidth="2" strokeLinecap="round" />
            <line x1="34" y1="33" x2="48" y2="33" stroke="#065F46" strokeWidth="2" strokeLinecap="round" />
            <line x1="31" y1="50" x2="54" y2="50" stroke="#A7F3D0" strokeWidth="2" strokeLinecap="round" />
          </g>
        </svg>
      );
    case 'sandal-swallow':
    default:
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <g transform="rotate(-28 40 40)">
            <path
              d="M40 8 C52 8 58 20 56 38 C54 55 52 70 40 72 C28 70 26 55 24 38 C22 20 28 8 40 8 Z"
              fill="#F8FAFC"
              stroke="#0284C7"
              strokeWidth="3.5"
            />
            <path
              d="M40 22 L28 41 M40 22 L52 41"
              fill="none"
              stroke="#0284C7"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle cx="40" cy="22" r="3" fill="#0369A1" />
          </g>
        </svg>
      );
  }
};
