import { imagePath, memoryResources } from "@/lib/civicCalendar";
import "./archivePhoto.css";

/** Una fotografia vera, con chi l’ha scattata e la sua licenza. */
export function ArchivePhoto({ id }: { id: string }) {
  const photo = memoryResources.photos[id];
  return (
    <figure className="arch-photo">
      <img
        src={imagePath(id)}
        alt={photo.caption}
        width={photo.width}
        height={photo.height}
        loading="lazy"
        decoding="async"
      />
      <figcaption>
        {photo.caption}.{" "}
        <a href={photo.source} target="_blank" rel="noopener noreferrer">
          Foto di {photo.author}
        </a>
        , {photo.license}
      </figcaption>
    </figure>
  );
}
