/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: types.ts
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */


export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  image: string;
  description: string;
  rating: number;
  reviewsCount: number;
  isBestSeller?: boolean;
  isNew?: boolean;
  stock: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  size?: string;
}

export enum OrderStatus {
  PENDING = 'Đang chờ',
  PROCESSING = 'Đang làm',
  SHIPPING = 'Giao hàng',
  COMPLETED = 'Đã hoàn thành',
  CANCELLED = 'Đã hủy'
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  date: string;
  time: string;
  note?: string;
  customerConfirmed?: boolean;
  customerConfirmedAt?: string | null;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Staff' | 'Customer';
  joinDate: string;
  status: 'Hoạt động' | 'Đã khóa';
  avatar?: string;
}
