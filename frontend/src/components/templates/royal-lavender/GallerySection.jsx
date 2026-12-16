import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";

function GallerySection({ photos, heading }) {
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    if (activeIndex === null) return undefined;

    const handleKey = (event) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowRight") setActiveIndex((i) => (i + 1) % photos.length);
      if (event.key === "ArrowLeft") setActiveIndex((i) => (i - 1 + photos.length) % photos.length);
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activeIndex, photos.length]);

  if (!photos || photos.length === 0) return null;

  return (
    <section className="px-5 py-14">
      <div className="mx-auto max-w-2xl">
        <h2 className="text-center font-serif text-3xl font-semibold text-[#40364A] sm:text-4xl">
          {heading}
        </h2>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4">
          {photos.map((photo, index) => (
            <button
              key={photo.id || photo.url}
              type="button"
              onClick={() => setActiveIndex(index)}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-[#E8DDF5] bg-[#E8DDF5]/40"
            >
              <img
                src={photo.url}
                alt={photo.caption || `Wedding photo ${index + 1}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </button>
          ))}
        </div>
      </div>

      {activeIndex !== null && photos[activeIndex] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#40364A]/85 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
            aria-label="Close lightbox"
          >
            <X size={20} />
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex - 1 + photos.length) % photos.length);
                }}
                className="absolute left-4 grid size-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
                aria-label="Previous photo"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex + 1) % photos.length);
                }}
                className="absolute right-4 grid size-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
                aria-label="Next photo"
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}

          <div className="max-h-[85vh] max-w-2xl overflow-hidden rounded-2xl bg-white p-2" onClick={(e) => e.stopPropagation()}>
            <img
              src={photos[activeIndex].url}
              alt={photos[activeIndex].caption || "Wedding photo"}
              className="max-h-[75vh] w-full rounded-xl object-contain"
            />
            {photos[activeIndex].caption && (
              <p className="py-2 text-center text-xs font-medium text-[#40364A]">
                {photos[activeIndex].caption}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default GallerySection;
