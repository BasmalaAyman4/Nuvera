'use client';
import { useState } from 'react';
import Image from 'next/image';
import { Sprout } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ProductGallery({
  images,
  name,
  locale,
}: {
  images: { id: string; url: string }[];
  name: string;
  locale: string;
}) {
  const [selected, setSelected] = useState(0);
  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-[#eee7dc] sm:aspect-square">
        {images[selected] ? (
          <Image
            data-product-main-image
            key={images[selected].id}
            src={images[selected].url}
            alt={name}
            fill
            preload
            sizes="(max-width: 767px) 90vw, 560px"
            className="object-contain p-6 sm:p-10"
          />
        ) : (
          <Sprout
            aria-hidden="true"
            className="absolute inset-0 m-auto text-primary"
            size={64}
          />
        )}
      </div>
      {images.length > 1 && (
        <div
          className="mt-4 flex gap-3 overflow-x-auto pb-2"
          aria-label={locale === 'ar' ? 'صور المنتج' : 'Product gallery'}
        >
          {images.map((image, index) => (
            <Button
              key={image.id}
              variant="outline"
              className={`relative size-20 shrink-0 overflow-hidden rounded-xl p-2 ${selected === index ? 'border-primary ring-1 ring-primary' : 'border-transparent bg-[#f4efe6]'}`}
              aria-pressed={selected === index}
              aria-label={
                locale === 'ar' ? `الصورة ${index + 1}` : `Image ${index + 1}`
              }
              onClick={() => setSelected(index)}
            >
              <Image
                src={image.url}
                alt=""
                fill
                sizes="80px"
                className="object-contain p-2"
              />
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
