'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export type StoreBrand = {
  id: string;
  name_en: string;
  name_ar: string;
  image: string | null;
};
export function BrandCarousel({
  brands,
  locale,
}: {
  brands: StoreBrand[];
  locale: string;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [interacting, setInteracting] = useState(false);
  const [focused, setFocused] = useState(false);
  const [canScroll, setCanScroll] = useState(false);
  const [visible, setVisible] = useState(false);
  const ar = locale === 'ar';
  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const resize = new ResizeObserver(() =>
      setCanScroll(element.scrollWidth > element.clientWidth + 1),
    );
    resize.observe(element);
    const visibility = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.4 },
    );
    visibility.observe(element);
    return () => {
      resize.disconnect();
      visibility.disconnect();
    };
  }, []);
  function move(direction: number) {
    const element = rail.current;
    if (!element) return;
    const step =
      element.firstElementChild?.getBoundingClientRect().width ?? 160;
    const end = element.scrollWidth - element.clientWidth;
    const next = element.scrollLeft + direction * (step + 24);
    element.scrollTo({
      left: next > end + 1 ? 0 : next < -1 ? end : next,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }
  useEffect(() => {
    if (!canScroll || !visible || interacting || focused) return;
    const timer = window.setInterval(() => {
      if (
        !document.hidden &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        move(1);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [canScroll, visible, interacting, focused]);
  return (
    <div
      className="min-w-0"
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
    >
      <div
        ref={rail}
        dir="ltr"
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto py-1 [scrollbar-width:none] sm:gap-5 sm:py-2 [&::-webkit-scrollbar]:hidden"
        tabIndex={0}
        role="region"
        aria-label={ar ? 'العلامات التجارية' : 'Brands'}
      >
        {brands.map((brand) => (
          <div
            key={brand.id}
            className="group/brand w-20 shrink-0 snap-start text-center sm:w-24 md:w-26"
            dir={ar ? 'rtl' : 'ltr'}
          >
            <div className="mx-auto flex size-16 items-center justify-center overflow-hidden rounded-full border border-white/60 bg-[#f8f4ec] p-2.5 shadow-[0_4px_16px_rgba(0,0,0,0.1)] transition-transform duration-300 group-hover/brand:scale-105 sm:size-20 sm:p-3 md:size-22">
              {brand.image ? (
                <Image
                  src={brand.image}
                  alt={ar ? brand.name_ar : brand.name_en}
                  width={80}
                  height={80}
                  sizes="88px"
                  className="size-full object-contain transition-transform duration-300 group-hover/brand:scale-110"
                />
              ) : (
                <span className="text-xl font-medium text-[#4e5e41] sm:text-2xl">
                  {(ar ? brand.name_ar : brand.name_en).slice(0, 1)}
                </span>
              )}
            </div>
            <p className="mt-1.5 truncate px-1 text-center text-xs font-medium tracking-tight text-[#fdfaf5]/90 transition-colors group-hover/brand:text-white sm:text-[13px]">
              {ar ? brand.name_ar : brand.name_en}
            </p>
          </div>
        ))}
      </div>
      {canScroll && (
        <div className="mt-2 flex justify-end gap-1.5" dir="ltr">
          <Button
            variant="outline"
            className="size-7 rounded-full border-white/35 bg-white/10 p-0 text-white backdrop-blur-xs transition-colors hover:border-white hover:bg-white/20 sm:size-8"
            aria-label={ar ? 'العلامات السابقة' : 'Previous brands'}
            onClick={() => move(-1)}
          >
            <ArrowLeft size={14} />
          </Button>
          <Button
            variant="outline"
            className="size-7 rounded-full border-white/35 bg-white/10 p-0 text-white backdrop-blur-xs transition-colors hover:border-white hover:bg-white/20 sm:size-8"
            aria-label={ar ? 'العلامات التالية' : 'Next brands'}
            onClick={() => move(1)}
          >
            <ArrowRight size={14} />
          </Button>
        </div>
      )}
    </div>
  );
}
