import { useState } from 'react';
import { XMarkIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

export default function ImageGallery({ images = [] }) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!images.length) {
    return (
      <div className="h-80 bg-navy-card rounded-xl flex items-center justify-center text-gray-500">
        No images available
      </div>
    );
  }

  const prev = () => setCurrentIndex(i => (i - 1 + images.length) % images.length);
  const next = () => setCurrentIndex(i => (i + 1) % images.length);

  return (
    <>
      {/* Gallery Grid */}
      <div className="grid grid-cols-4 gap-2 h-80 rounded-xl overflow-hidden">
        {/* Main image */}
        <div
          className="col-span-3 cursor-pointer overflow-hidden"
          onClick={() => { setCurrentIndex(0); setLightboxOpen(true); }}
        >
          <img src={images[0]} alt="Main" className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
        </div>
        {/* Thumbnails */}
        <div className="flex flex-col gap-2">
          {images.slice(1, 4).map((img, i) => (
            <div
              key={i}
              className="flex-1 cursor-pointer overflow-hidden relative"
              onClick={() => { setCurrentIndex(i + 1); setLightboxOpen(true); }}
            >
              <img src={img} alt={`Photo ${i + 2}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
              {i === 2 && images.length > 4 && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white font-semibold text-lg">
                  +{images.length - 4}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center" onClick={() => setLightboxOpen(false)}>
          <button onClick={() => setLightboxOpen(false)} className="absolute top-4 right-4 text-white hover:text-gold">
            <XMarkIcon className="h-8 w-8" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); prev(); }} className="absolute left-4 text-white hover:text-gold p-2">
            <ChevronLeftIcon className="h-10 w-10" />
          </button>
          <img
            src={images[currentIndex]}
            alt={`Photo ${currentIndex + 1}`}
            className="max-h-[85vh] max-w-[85vw] object-contain"
            onClick={e => e.stopPropagation()}
          />
          <button onClick={(e) => { e.stopPropagation(); next(); }} className="absolute right-4 text-white hover:text-gold p-2">
            <ChevronRightIcon className="h-10 w-10" />
          </button>
          <div className="absolute bottom-4 text-white text-sm">
            {currentIndex + 1} / {images.length}
          </div>
          {/* Thumbnail strip */}
          <div className="absolute bottom-12 flex gap-2 overflow-x-auto max-w-[80vw] px-4">
            {images.map((img, i) => (
              <img
                key={i}
                src={img}
                alt=""
                onClick={(e) => { e.stopPropagation(); setCurrentIndex(i); }}
                className={`h-14 w-20 object-cover rounded cursor-pointer flex-shrink-0 transition-all ${
                  i === currentIndex ? 'ring-2 ring-gold' : 'opacity-60 hover:opacity-100'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
