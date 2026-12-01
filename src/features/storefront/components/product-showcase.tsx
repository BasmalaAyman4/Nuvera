'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { StaticImageData } from 'next/image';
export type HeroSlide = {
  id: string;
  name: string;
  ar: string;
  description: string;
  descriptionAr: string;
  cta: string;
  ctaAr: string;
  image: StaticImageData | string;
};

export function ProductShowcase({
  locale,
  products,
}: {
  locale: string;
  products: HeroSlide[];
}) {
  const [selected, setSelected] = useState(0);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [available, setAvailable] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const sync = () =>
      setAvailable(visible && !document.hidden && !motion.matches);
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0.25 },
    );
    if (root.current) observer.observe(root.current);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
    };
  }, []);
  const playing = available && !focused && !hovered;
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(
      () => setSelected((index) => (index + 1) % products.length),
      1700,
    );
    return () => window.clearInterval(timer);
  }, [playing, selected, products.length]);
  function choose(index: number) {
    setSelected((index + products.length) % products.length);
  }
  const ar = locale === 'ar';
  const product = products[selected];
  return (
    <div
      className="grid min-h-0 grid-cols-1 items-center gap-3 [direction:ltr] lg:min-h-[580px] lg:grid-cols-[1fr_1.12fr] lg:gap-8"
      ref={root}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
    >
      <div
        className="relative z-2 min-w-0 max-w-[650px] py-6 lg:max-w-[530px]"
        dir={ar ? 'rtl' : 'ltr'}
      >
        <div
          className="min-h-[360px]"
          aria-live={playing ? 'off' : 'polite'}
          aria-atomic="true"
        >
          <div
            key={selected}
            className="animate-hero-copy motion-reduce:animate-none"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[.24em] text-primary">
              {ar ? 'اختيارات العناية' : 'The skincare edit'}
            </p>
            <h1
              id="store-hero-title"
              className="mt-6 text-[2.8rem] font-semibold leading-[1.12] tracking-tight text-balance wrap-anywhere sm:text-[clamp(2.6rem,4.3vw,4.4rem)] rtl:leading-[1.4] rtl:tracking-normal"
            >
              {ar ? product.ar : product.name}
            </h1>
            <p className="mt-5 max-w-[390px] text-sm leading-[1.9] text-muted-foreground">
              {ar ? product.descriptionAr : product.description}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3" dir="ltr">
          <Button
            variant="outline"
            className="size-[42px] rounded-full p-0"
            aria-label={ar ? 'المنتج السابق' : 'Previous product'}
            onClick={() => choose(selected - 1)}
          >
            <ArrowLeft size={18} />
          </Button>
          <span className="text-xs tabular-nums">
            {selected + 1} / {products.length}
          </span>
          <Button
            variant="outline"
            className="size-[42px] rounded-full p-0"
            aria-label={ar ? 'المنتج التالي' : 'Next product'}
            onClick={() => choose(selected + 1)}
          >
            <ArrowRight size={18} />
          </Button>
        </div>
      </div>
      <div
        className="mx-auto w-full min-w-0 max-w-[530px] py-8 pr-3 pl-[34px] [direction:ltr] sm:py-[30px] sm:pr-0 sm:pl-[30px] lg:max-w-none"
        aria-label={
          ar ? 'اكتشفي منتجات العناية بالبشرة' : 'Explore skincare products'
        }
      >
        <div className="relative aspect-square w-full rounded-full border border-primary/25">
          <div
            className="absolute inset-[5%] rounded-full bg-[radial-gradient(circle_at_35%_30%,#e7ecd9,#d5dfc8_65%,#c9d3bd)] shadow-[inset_0_0_70px_#fff6]"
            aria-hidden="true"
          />
          <div
            className="absolute top-[83%] left-[40%] h-[4%] w-[35%] rounded-full bg-[#5260472b] blur-[12px]"
            aria-hidden="true"
          />
          <div
            className="absolute top-[8%] left-[30%] h-[79%] w-1/2 rotate-12 animate-hero-product motion-reduce:animate-none"
            key={selected}
          >
            <Image
              src={product.image}
              alt={ar ? product.ar : product.name}
              fill
              sizes="(max-width: 639px) 50vw, (max-width: 1023px) 300px, 360px"
              loading="eager"
              fetchPriority="high"
              className="object-contain"
            />
          </div>
          <div
            className="pointer-events-none absolute inset-0"
            role="group"
            aria-label={
              ar ? 'اختاري المنتج المعروض' : 'Choose the featured product'
            }
          >
            {products.map((item, index) => (
              <Button
                key={item.name}
                variant="unstyled"
                aria-pressed={selected === index}
                aria-label={ar ? item.ar : item.name}
                onClick={() => choose(index)}
                className={cn(
                  'pointer-events-auto absolute flex aspect-square h-auto w-[clamp(64px,6.5vw,88px)] -translate-1/2 items-center justify-center rounded-full border border-[#dce3d4] bg-[#fffaf5] shadow-[0_8px_24px_#35422d0b] transition-[scale,border-color] duration-200 hover:scale-108 motion-reduce:transition-none [&:nth-child(1)]:top-[14.645%] [&:nth-child(1)]:left-[14.645%] [&:nth-child(2)]:top-1/2 [&:nth-child(2)]:left-0 [&:nth-child(3)]:top-[85.355%] [&:nth-child(3)]:left-[14.645%]',
                  selected === index &&
                    'border-2 border-primary bg-[#f6f8f0] shadow-[0_0_0_6px_#fff7]',
                )}
              >
                <Image
                  src={item.image}
                  alt=""
                  width={60}
                  height={78}
                  sizes="60px"
                  className="h-[72%] w-[65%] object-contain"
                />
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
