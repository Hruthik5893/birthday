import React from 'react';

export default function EditorialArtwork({ motif = 'arch', palette, className = '' }) {
  const bg = palette?.bg || '#F4E8D4';
  const accent = palette?.accent || '#B67D35';
  const secondary = palette?.secondary || '#C97A63';

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{ backgroundColor: bg }}
      aria-hidden="true"
    >
      {/* Warm sunlit atmospheric radial glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 38%, ${accent}33 0%, ${secondary}1E 45%, transparent 78%)`,
        }}
      />

      <svg
        viewBox="0 0 400 500"
        className="h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Fine architectural hairline border */}
        <rect x="24" y="24" width="352" height="452" stroke={accent} strokeOpacity="0.32" strokeWidth="1" />
        <line x1="200" y1="24" x2="200" y2="476" stroke={accent} strokeOpacity="0.14" strokeDasharray="3 6" />
        <line x1="24" y1="250" x2="376" y2="250" stroke={accent} strokeOpacity="0.14" strokeDasharray="3 6" />

        {motif === 'arch' && (
          <g>
            <path
              d="M90 420 V220 C90 140 138 92 200 92 C262 92 310 140 310 220 V420"
              stroke={accent}
              strokeWidth="1.6"
              strokeOpacity="0.82"
            />
            <path
              d="M122 420 V232 C122 172 155 130 200 130 C245 130 278 172 278 232 V420"
              fill={secondary}
              fillOpacity="0.22"
              stroke={accent}
              strokeOpacity="0.55"
            />
            <circle cx="200" cy="215" r="42" fill={accent} fillOpacity="0.86" />
            <path d="M56 420 H344" stroke={accent} strokeOpacity="0.65" strokeWidth="1.3" />
          </g>
        )}

        {motif === 'horizon' && (
          <g>
            <circle cx="200" cy="210" r="88" stroke={accent} strokeOpacity="0.55" strokeWidth="1.3" />
            <circle cx="200" cy="210" r="56" fill={accent} fillOpacity="0.82" />
            <path d="M40 286 Q120 264 200 286 T360 286" stroke={accent} strokeWidth="1.7" strokeOpacity="0.9" />
            <path d="M40 318 Q120 296 200 318 T360 318" stroke={secondary} strokeWidth="1.7" strokeOpacity="0.88" />
            <path d="M40 350 Q120 328 200 350 T360 350" stroke={accent} strokeWidth="1.2" strokeOpacity="0.52" />
          </g>
        )}

        {motif === 'botanical' && (
          <g>
            <path d="M200 410 C198 310 206 200 200 100" stroke={accent} strokeWidth="1.6" strokeOpacity="0.82" />
            <ellipse cx="160" cy="250" rx="44" ry="18" transform="rotate(-32 160 250)" fill={secondary} fillOpacity="0.34" stroke={accent} strokeOpacity="0.72" />
            <ellipse cx="242" cy="222" rx="44" ry="18" transform="rotate(32 242 222)" fill={accent} fillOpacity="0.26" stroke={accent} strokeOpacity="0.82" />
            <ellipse cx="164" cy="176" rx="34" ry="14" transform="rotate(-28 164 176)" fill={accent} fillOpacity="0.36" />
            <circle cx="200" cy="100" r="16" fill={accent} fillOpacity="0.9" />
          </g>
        )}

        {motif === 'starlight' && (
          <g>
            <circle cx="200" cy="235" r="108" stroke={accent} strokeOpacity="0.32" strokeDasharray="4 6" />
            <circle cx="200" cy="235" r="72" stroke={secondary} strokeOpacity="0.58" />
            <path
              d="M200 105 L212 222 L330 235 L212 248 L200 365 L188 248 L70 235 L188 222 Z"
              fill={accent}
              fillOpacity="0.86"
            />
            <circle cx="115" cy="145" r="4" fill={accent} />
            <circle cx="288" cy="160" r="3" fill={accent} />
            <circle cx="296" cy="330" r="4.5" fill={secondary} />
          </g>
        )}

        {motif === 'vinyl' && (
          <g>
            <circle cx="200" cy="240" r="112" fill="#2A2018" stroke={accent} strokeOpacity="0.7" strokeWidth="1.5" />
            <circle cx="200" cy="240" r="88" stroke="#FAF5EC" strokeOpacity="0.18" />
            <circle cx="200" cy="240" r="64" stroke="#FAF5EC" strokeOpacity="0.24" />
            <circle cx="200" cy="240" r="36" fill={secondary} fillOpacity="0.92" />
            <circle cx="200" cy="240" r="9" fill="#FAF5EC" />
            <path d="M298 122 L252 240" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="298" cy="122" r="10" fill={accent} />
          </g>
        )}

        {motif === 'crown' && (
          <g>
            <path
              d="M96 310 L118 175 L168 232 L200 135 L232 232 L282 175 L304 310 Z"
              fill={secondary}
              fillOpacity="0.26"
              stroke={accent}
              strokeWidth="1.7"
            />
            <path d="M96 334 H304" stroke={accent} strokeWidth="1.7" strokeOpacity="0.8" />
            <circle cx="200" cy="118" r="8" fill={accent} />
            <circle cx="118" cy="158" r="5" fill={accent} />
            <circle cx="282" cy="158" r="5" fill={accent} />
          </g>
        )}

        {motif === 'sunburst' && (
          <g>
            <circle cx="200" cy="245" r="58" fill={accent} fillOpacity="0.82" />
            <circle cx="200" cy="245" r="94" stroke={accent} strokeOpacity="0.48" strokeDasharray="2 8" />
            <path d="M200 105 V155 M200 335 V385 M60 245 H110 M290 245 H340" stroke={accent} strokeOpacity="0.72" strokeWidth="1.4" />
          </g>
        )}

        {motif === 'crescent' && (
          <g>
            <path
              d="M232 146 A92 92 0 1 0 286 308 A74 74 0 1 1 232 146 Z"
              fill={accent}
              fillOpacity="0.84"
            />
            <circle cx="268" cy="176" r="4.5" fill={accent} />
            <circle cx="136" cy="166" r="3" fill={secondary} fillOpacity="0.8" />
          </g>
        )}
      </svg>
    </div>
  );
}
