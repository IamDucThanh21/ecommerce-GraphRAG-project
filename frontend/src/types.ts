/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  categoryId: string;
  brand: string;
  rating: number;
  reviewsCount: number;
  badges?: string[];
  specs?: { [key: string]: string };
  description?: string;
  features?: string[];
  colors?: string[];
  storageOptions?: string[];
}

export interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  image: string;
}

export interface AccessoryCategory {
  id: string;
  name: string;
  icon: string;
}

export type Page = 'home' | 'listing' | 'detail' | 'auth' | 'cart' | 'checkout' | 'profile-overview' | 'profile-info';

export interface CartItem {
  id: string;
  name: string;
  price: number; // in VND
  originalPrice: number; // in VND
  image: string;
  quantity: number;
  selected: boolean;
  brand: string;
  specs: {
    wattage?: string;
    connector?: string;
    protocol?: string;
  };
}

export interface UserProfile {
  name: string;
  avatar: string;
  phone: string;
  email: string;
  gender: 'Nam' | 'Nữ' | 'Khác';
  birthday: string;
  level: string; // e.g. "TechClub Gold", "Thành viên TechSilver"
  totalOrders: number;
  lastUpdated: string;
}

export interface Address {
  id: string;
  title: string; // e.g. "Nhà riêng", "Công ty"
  receiverName: string;
  phone: string;
  detailAddress: string;
  isDefault: boolean;
  type: 'home' | 'company' | 'office';
}

export interface DiscountCode {
  code: string;
  discountValue: number;
  isApplied: boolean;
  minOrderValue?: number;
}

export type AppScreen = 'cart' | 'checkout' | 'profile-overview' | 'profile-info';
