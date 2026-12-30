export interface ProductColor {
  name: string;
  hex: string;
}

export type ProductTag = 'new' | 'bestseller' | 'sale';

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  categoryLabel: string;
  price: number;
  salePrice?: number;
  tags: ProductTag[];
  sizes: string[];
  blurb: string;
  details: string[];
  colors: ProductColor[];
  stock: number;
  images: string[];
  imagePosition?: 'top' | 'center' | 'bottom';
}

export interface CategoryItem {
  id: string;
  label: string;
  image: string;
}

export interface HeroSlide {
  image: string;
  eyebrow: string;
  title: string;
  text?: string;
  button: string;
  link: string;
}

export interface CartItem {
  cartItemId?: number;
  orderItemId?: number;
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  color: string;
  size: string;
  qty: number;
}

export interface Address {
  id: string;
  dbId?: number;
  label: string;
  isDefault: boolean;
  name: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  pincode?: string;
  country: string;
  phone: string;
}

export interface OrderLineItem {
  orderItemId?: number;
  name: string;
  meta: string;
  image: string;
  price: number;
  qty: number;
}

export type OrderPaymentMethod = 'cod' | 'upi' | 'card' | 'netbanking' | 'wallet' | 'emi';

export type OrderPaymentStatus = 'paid' | 'pending_cod' | 'pending_online';

export interface OrderPayment {
  mode: 'online' | 'cod';
  method: OrderPaymentMethod;
  label: string;
  detail?: string;
  status: OrderPaymentStatus;
  reference?: string;
  verifiedAt?: string;
}

export interface StoreOrder {
  id: string;
  dbId?: number;
  date: string;
  status?: string;
  subtotal?: number;
  discount?: number;
  shippingFee?: number;
  total: number;
  promoCode?: string;
  items: CartItem[];
  fresh?: boolean;
  demo?: boolean;
  payment?: OrderPayment;
  trackingNumber?: string;
  courierName?: string;
  address?: {
    name: string;
    email: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state?: string;
    pincode?: string;
    country: string;
  };
}

export interface ReturnRequest {
  id: string;
  dbId: number;
  orderId: number;
  reason: string;
  method: string;
  refundAmount: number;
  status: string;
  createdAt: string;
}

export interface ReviewItem {
  name: string;
  rating: number;
  text: string;
}

export interface MegaMenuBanner {
  title: string;
  image: string;
  badge?: string;
  catId: string;
}

export interface MegaMenuGroup {
  id: string;
  label: string;
  columns: Record<string, string[]>;
  banners: MegaMenuBanner[];
  strip?: MegaMenuBanner[];
}

export interface SavedPaymentMethod {
  id: string;
  dbId?: number;
  type: 'upi' | 'card' | 'netbanking' | 'wallet' | 'cod';
  label: string;
  detail: string;
  holderName?: string;
  isDefault: boolean;
}

export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  orderUpdatesEmail: boolean;
  orderUpdatesSms: boolean;
  marketingEmails: boolean;
}
