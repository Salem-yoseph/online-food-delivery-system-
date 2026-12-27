export type UserRole = 'customer' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  address: string;
  phone: string;
  created_at: string;
}

export interface Restaurant {
  id: number;
  name: string;
  cuisine: string;
  rating: number;
  delivery_time: string;
  image_url: string;
  address: string;
  is_featured: number;
  item_count?: number;
}

export interface MenuItem {
  id: number;
  restaurant_id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  is_available: number;
}

export type OrderStatus =
  | 'Pending'
  | 'Preparing'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod =
  | 'Telebirr'
  | 'CBE Birr'
  | 'Cash on Delivery'
  | 'Bank Card';

export interface OrderItem {
  id: number;
  order_id: number;
  menu_item_id: number;
  name: string;
  unit_price: number;
  quantity: number;
}

export interface Order {
  id: number;
  user_id: number;
  restaurant_id: number;
  status: OrderStatus;
  subtotal: number;
  delivery_fee: number;
  total: number;
  delivery_address: string;
  phone: string;
  payment_method: PaymentMethod;
  created_at: string;
  restaurant_name: string;
  restaurant_image: string;
  restaurant_cuisine: string;
  restaurant_delivery_time: string;
  restaurant_address?: string;
  items: OrderItem[];
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}
