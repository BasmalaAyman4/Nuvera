import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');
const config: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'xxzbtkcmezdzqhsjahhw.supabase.co',
        pathname: '/storage/v1/object/sign/product-images/**',
      },
      {
        protocol: 'https',
        hostname: 'xxzbtkcmezdzqhsjahhw.supabase.co',
        pathname: '/storage/v1/object/public/catalog-reference-images/**',
      },
      {
        protocol: 'https',
        hostname: 'xxzbtkcmezdzqhsjahhw.supabase.co',
        pathname: '/storage/v1/object/public/homepage-images/**',
      },
    ],
  },
  experimental: { serverActions: { bodySizeLimit: '3mb' } },
};
export default withNextIntl(config);
