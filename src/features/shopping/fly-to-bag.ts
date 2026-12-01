/** Animate an already-loaded image using transforms; never delay reduced-motion users. */
export async function flyToBag(
  origin: HTMLElement | null,
  signal: AbortSignal,
) {
  if (
    signal.aborted ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return;
  const source = document.querySelector<HTMLImageElement>(
    '[data-product-main-image]',
  );
  const bag = document.querySelector<HTMLElement>('[data-shopping-bag]');
  if (
    !source?.complete ||
    !source.naturalWidth ||
    !bag ||
    !origin ||
    !Element.prototype.animate
  )
    return;
  const sourceRect = source.getBoundingClientRect();
  const start =
    sourceRect.bottom > 0 && sourceRect.top < window.innerHeight
      ? sourceRect
      : origin.getBoundingClientRect();
  const end = bag.getBoundingClientRect();
  const x = start.left + start.width / 2 - 40;
  const y = Math.max(
    0,
    Math.min(window.innerHeight - 80, start.top + start.height / 2 - 40),
  );
  const dx = end.left + end.width / 2 - x - 40;
  const dy = end.top + end.height / 2 - y - 40;
  const clone = document.createElement('img');
  clone.src = source.currentSrc || source.src;
  clone.alt = '';
  clone.setAttribute('aria-hidden', 'true');
  clone.dataset.cartFlight = '';
  clone.className =
    'pointer-events-none fixed z-[100] h-20 w-20 rounded-2xl bg-cream object-contain p-1 shadow-lg will-change-transform';
  clone.style.left = `${x}px`;
  clone.style.top = `${y}px`;
  document.body.append(clone);
  let animation: Animation | undefined;
  const cancel = () => animation?.cancel();
  signal.addEventListener('abort', cancel, { once: true });
  try {
    animation = clone.animate(
      [
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        {
          transform: `translate(${dx * 0.45}px,${dy * 0.45 - 55}px) scale(.85)`,
          opacity: 0.95,
          offset: 0.45,
        },
        { transform: `translate(${dx}px,${dy}px) scale(.18)`, opacity: 0.25 },
      ],
      {
        duration: 620,
        easing: 'cubic-bezier(.22,.61,.36,1)',
        fill: 'forwards',
      },
    );
    await animation.finished;
  } catch {
    /* Animation cancellation must not discard a validated cart addition. */
  } finally {
    animation?.cancel();
    signal.removeEventListener('abort', cancel);
    clone.remove();
  }
}
