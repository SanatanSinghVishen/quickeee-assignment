import { useState } from 'react';
import { getProductImageUrl } from '../utils/imageHelper';

export default function ProductGallery({ images = [], productName = '' }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeIndex = selectedIndex < images.length ? selectedIndex : 0;
  const imageUrls = images.map((img) => getProductImageUrl(img));
  const currentImage = imageUrls[activeIndex] || '/placeholder.svg';

  return (
    <div className="flex flex-col md:flex-row gap-4">
      {imageUrls.length > 1 && (
        <div className="hidden md:flex flex-col gap-3">
          {imageUrls.map((url, i) => (
            <button
              key={url + i}
              type="button"
              onClick={() => setSelectedIndex(i)}
              className={`w-16 h-16 rounded-lg border p-1.5 flex items-center justify-center transition-colors duration-150 cursor-pointer bg-[#FDFBF7] ${
                activeIndex === i
                  ? 'border-[#1F1B16] ring-1 ring-[#1F1B16]'
                  : 'border-[#1F1B16]/12 hover:border-[#1F1B16]/35'
              }`}
            >
              <img
                src={url}
                alt={`${productName} view ${i + 1}`}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/placeholder.svg';
                }}
                className="w-full h-full object-contain"
              />
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 flex items-center justify-center bg-[#F6F2EB] rounded-xl p-6 md:p-10 min-h-[300px] md:min-h-[440px] border border-[#1F1B16]/10 overflow-hidden">
        <img
          key={currentImage}
          src={currentImage}
          alt={`${productName} timepiece`}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/placeholder.svg';
          }}
          className="max-w-full max-h-[380px] object-contain rounded-lg"
        />
      </div>
    </div>
  );
}
