import React from 'react';

export default function EditorialArtwork({
  image,
  video,
  alt = '',
  palette,
  className = '',
  eager = false,
}) {
  const bg = palette?.bg || '#F4E8D4';
  const baseUrl = import.meta.env.BASE_URL || '/';
  const resolveAsset = (path) => (path ? `${baseUrl}${path.replace(/^\/+/, '')}` : '');

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{ backgroundColor: bg }}
      aria-hidden={alt ? undefined : 'true'}
    >
      {video ? (
        <video
          src={resolveAsset(video)}
          autoPlay
          loop
          muted
          playsInline
          className="h-full w-full object-cover object-[50%_22%]"
        />
      ) : image ? (
        <img
          src={resolveAsset(image)}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-cover object-[50%_22%]"
        />
      ) : null}

      {/* Subtle warm editorial sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(250,245,236,0.06) 0%, transparent 40%, rgba(35,27,21,0.12) 100%)',
        }}
      />
    </div>
  );
}
