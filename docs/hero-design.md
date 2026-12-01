# Skincare hero

The supplied 16.5-second UI reference was inspected at five timestamps. Its large circular product stage, smaller orbiting choices and opposite text column informed this implementation. Existing storefront branding and the admin UI are preserved.

## Editing

- `src/features/storefront/components/store-hero.tsx`: server-rendered copy, links and composition.
- `product-showcase.tsx`: the small interactive product selector; product names, image imports and accessible labels.
- Tailwind utilities in the two hero components own layout and responsive styles; animation tokens live in `src/app/globals.css`.
- `src/i18n/messages/{en,ar}.json`: localized copy.
- `src/assets/hero/`: three locally served transparent WebP assets, 50,206 bytes combined (about 49 KiB).

Images were sourced from the official product pages and trimmed/compressed locally:

- [Niacinamide 10% + Zinc 1%](https://theordinary.com/en-us/niacinamide-10-zinc-1-serum-100436.html)
- [Hyaluronic Acid 2% + B5](https://theordinary.com/en-us/hyaluronic-acid-2-b5-serum-with-ceramides-100637.html)
- [Natural Moisturizing Factors + HA](https://theordinary.com/en-us/natural-moisturizing-factors-ha-moisturizer-100435.html)

These are editorial hero selections, not live inventory or purchasable product records. The collection link uses the existing collection route. There are no invented prices, stock claims or reviews.

## Performance and verification

No video, animation library, scroll listener or hero database request. A single cleaned-up six-second interval runs only while the hero is visible, the page is active, reduced motion is off, and playback is not paused. Hover and keyboard focus pause temporarily; leaving the hero resumes autoplay automatically. Manual selection restarts the six-second interval. No playback icon is rendered. Previous/next controls reuse Button. The selected product name and bilingual description replace the generic headline and introduction, with synchronized text/image entrances. Text enters horizontally and the main image vertically using bounded transform/opacity animations. Thumbnails sit on the circular border. The initial main image is preloaded; Next Image reserves dimensions. Live announcements are disabled during autoplay.

ESLint, TypeScript, 41 unit tests, the architecture check (64 reachable source files) and production Webpack build passed. Browser review confirmed desktop layout, product switching, EN/AR rendering and mobile image loading. Arabic at a 390-pixel viewport had equal client/scroll widths (375 pixels excluding the scrollbar), with no horizontal overflow. This is not a Lighthouse score or real-user Core Web Vitals measurement.

## Featured collection

FeaturedCollections renders the four editorial cards below the hero. Copy lives in store.featured in each locale file. Shared WaveEdge renders both the hero boundary and card image/text boundaries. Product assets reuse the existing local WebP files and load lazily. All links currently open the general collection until persistent category browsing is implemented.

### Generic collection imagery

The four collection cards now use unbranded AI-generated images saved in src/assets/collections, replacing the previous branded cutouts in this section. Built-in image generation was used. Prompt set: square photorealistic premium skincare editorial photographs, soft warm natural light, no logos/text/UI; cleansing clay smear with green leaves (Purify & Balance), frosted serum dropper with golden droplets (Hydrate & Glow), open ivory cream jar and spatula (Nourish & Repair), amber treatment bottle and oil droplets (Treat & Transform). Final assets are 800px WebP, 211,972 bytes combined, rendered with responsive Next Image and default lazy loading. English copy matches the supplied reference and Arabic is localized. These are editorial category visuals, not actual inventory photographs. Category links still use the general collection route.
