# Collection configuration

Edit Homepage content → Collection card → Product types. The same type can belong to multiple collections if intentionally selected later. Current curated assignments are disjoint and cover all 16 active types:

- **Cleanse & Balance / تنظيف وتوازن:** Facial Cleansing, Facial Toner.
- **Face Care & Protection / عناية الوجه وحمايته:** Facial Moisturizing, Facial Treatment, Eye Treatment & Care, Lip Care, Sun & UV Care.
- **Body Care & Comfort / عناية الجسم ونعومته:** Body Cleansing, Body Moisturizing & Treatment, Body Hair Removal & Bleach, Foot Care, Hand Care, Fresh Body Fragrance.
- **Hair Care & Styling / عناية الشعر وتصفيفه:** Hair Cleansing, Hair Treatment, Hair Styling & Dye.

The collections preserve existing card images and IDs; bilingual titles, descriptions and CTA text were updated in the live project on 2026-11-18. Links use `?collection=<id>`, resolving current type assignments on the server. Hidden or invalid collection URLs return not found, rather than all products. Visible cards require at least one type. Server actions reject nonexistent/inactive type choices and never silently discard mappings.

Products → Publish creates/refreshes a minimal public listing snapshot; Hide soft-deactivates it. Both require live products.update permission, an authenticated actor, and audit logging. Publishing validates active classification and at least one priced active variant. Existing drafts were not published. The original products table remains private, including rich HTML. The snapshot contains only bilingual names, classification, starting selling price and one cover path. Cover reads require a visible public snapshot; signed URLs last five minutes (already issued URLs may live until expiry). Next image optimization may retain already served image copies in its cache; hiding is not media erasure.

The listing supports 24 products per page and bounded type filters. This is catalog browsing only: product details, basket and checkout are not implemented here. Published listing snapshots must be refreshed when product editing is added; future price changes must update the snapshot in the same authoritative workflow.
