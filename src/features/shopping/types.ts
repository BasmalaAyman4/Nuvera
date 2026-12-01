export type ShoppingProduct = {
  id: string;
  name_en: string;
  name_ar: string;
  variants: {
    id: string;
    size_en: string;
    size_ar: string;
    price: number;
    sale_price: number;
    available_quantity: number;
    image: string | null;
  }[];
};
