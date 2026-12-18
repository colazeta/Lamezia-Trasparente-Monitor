import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import {
  memoryResources,
  imagePath,
  photoType,
  type Memory,
} from "@/lib/civicCalendar";

const rights: Record<string, string> = {
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
};

export function Photograph({ event }: { event: Memory }) {
  const [index, setIndex] = useState(0);
  const photoKey = event.photos[index],
    photo = memoryResources.photos[photoKey];
  const type = photoType(event, photo);
  const license = rights[photo.license];
  const controls = event.photos.length > 1 && (
    <div className="memory-carousel">
      <button
        type="button"
        aria-label="Foto precedente"
        onClick={() =>
          setIndex((index + event.photos.length - 1) % event.photos.length)
        }
      >
        <ChevronLeft size={17} aria-hidden />
      </button>
      <span aria-live="polite">
        {index + 1} / {event.photos.length}
      </span>
      <button
        type="button"
        aria-label="Foto successiva"
        onClick={() => setIndex((index + 1) % event.photos.length)}
      >
        <ChevronRight size={17} aria-hidden />
      </button>
    </div>
  );
  return (
    <figure className="memory-image">
      <Dialog>
        <DialogTrigger
          className="memory-open"
          aria-label={"Ingrandisci la fotografia. " + photo.caption}
        >
          <img
            src={imagePath(photoKey)}
            alt={photo.caption}
            fetchPriority="high"
          />
          <span className="memory-expand">
            <Expand size={18} aria-hidden />
          </span>
        </DialogTrigger>
        <DialogContent withCloseButton={false} className="memory-zoom">
          <div className="memory-zoom-bar">
            <DialogTitle>{type}</DialogTitle>
            {controls}
            <DialogClose aria-label="Chiudi fotografia">
              <X size={21} aria-hidden />
            </DialogClose>
          </div>
          <img src={imagePath(photoKey)} alt={photo.caption} />
          <DialogDescription className="memory-photo-description">
            {photo.caption} ·{" "}
            <a href={photo.source} target="_blank" rel="noopener noreferrer">
              {photo.author} ↗
            </a>{" "}
            ·{" "}
            {license ? (
              <a href={license} target="_blank" rel="noopener noreferrer">
                {photo.license}
              </a>
            ) : (
              photo.license
            )}{" "}
            · Wikimedia Commons
          </DialogDescription>
        </DialogContent>
      </Dialog>
      <figcaption>
        <span>
          <b>{type}</b> ·{" "}
          <a href={photo.source} target="_blank" rel="noopener noreferrer">
            {photo.author}
          </a>{" "}
          ·{" "}
          {license ? (
            <a href={license} target="_blank" rel="noopener noreferrer">
              {photo.license}
            </a>
          ) : (
            photo.license
          )}
        </span>
        {controls}
      </figcaption>
    </figure>
  );
}
