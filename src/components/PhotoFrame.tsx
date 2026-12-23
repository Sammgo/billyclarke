import type { Photo } from '../content/photos';

export function PhotoFrame({ photo, sizes }: { photo: Photo; sizes?: string }) {
  return (
    <div className="frame" style={{ aspectRatio: String(photo.ratio) }}>
      {photo.src ? (
        <img src={photo.src} alt={photo.title} loading="lazy" sizes={sizes} />
      ) : (
        <div className="frame__placeholder" style={{ ['--tone' as string]: photo.tone ?? '#7a7266' }}>
          <span>{photo.title}</span>
        </div>
      )}
    </div>
  );
}
