import ordinary from '@/assets/hero/ordinary.webp';
import hyaluronic from '@/assets/hero/hyaluronic.webp';
import moisturizer from '@/assets/hero/moisturizer.webp';
import cleansers from '@/assets/collections/cleansers.webp';
import serums from '@/assets/collections/serums.webp';
import moisturizers from '@/assets/collections/moisturizers.webp';
import treatments from '@/assets/collections/treatments.webp';
const builtins = {
  ordinary,
  hyaluronic,
  moisturizer,
  cleansers,
  serums,
  moisturizers,
  treatments,
};
export function contentImage(path: string | null) {
  if (!path) return null;
  if (path.startsWith('builtin:'))
    return builtins[path.slice(8) as keyof typeof builtins] ?? null;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/homepage-images/${path.split('/').map(encodeURIComponent).join('/')}`;
}
