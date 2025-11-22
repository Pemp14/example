export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: { id: string; email: string; role: string; created_at: string }
        Insert: { id: string; email: string; role?: string; created_at?: string }
        Update: { id?: string; email?: string; role?: string; created_at?: string }
      }
      dish_categories: {
        Row: { id: string; name_ro: string; name_ru: string; name_en: string; sort_order: number; created_at: string }
        Insert: { id?: string; name_ro: string; name_ru: string; name_en: string; sort_order?: number; created_at?: string }
        Update: { id?: string; name_ro?: string; name_ru?: string; name_en?: string; sort_order?: number; created_at?: string }
      }
      dishes: {
        Row: { id: string; category_id: string; name_ro: string; name_ru: string; name_en: string; description_ro: string; description_ru: string; description_en: string; image_url: string | null; price: number; discount_percent: number; is_active: boolean; is_new: boolean; sort_order: number; created_at: string; updated_at: string }
        Insert: { id?: string; category_id: string; name_ro: string; name_ru: string; name_en: string; description_ro?: string; description_ru?: string; description_en?: string; image_url?: string | null; price: number; discount_percent?: number; is_active?: boolean; is_new?: boolean; sort_order?: number; created_at?: string; updated_at?: string }
        Update: { id?: string; category_id?: string; name_ro?: string; name_ru?: string; name_en?: string; description_ro?: string; description_ru?: string; description_en?: string; image_url?: string | null; price?: number; discount_percent?: number; is_active?: boolean; is_new?: boolean; sort_order?: number; created_at?: string; updated_at?: string }
      }
      menu_categories: {
        Row: { id: string; name_ro: string; name_ru: string; name_en: string; slug: string; sort_order: number; is_active: boolean; created_at: string }
        Insert: { id?: string; name_ro: string; name_ru: string; name_en: string; slug: string; sort_order?: number; is_active?: boolean; created_at?: string }
        Update: { id?: string; name_ro?: string; name_ru?: string; name_en?: string; slug?: string; sort_order?: number; is_active?: boolean; created_at?: string }
      }
      menu_items: {
        Row: { id: string; category_id: string; name_ro: string; name_ru: string; name_en: string; description_ro: string; description_ru: string; description_en: string; price: number; weight: string; tags: string[]; image_url: string; is_available: boolean; sort_order: number; created_at: string }
        Insert: { id?: string; category_id: string; name_ro: string; name_ru: string; name_en: string; description_ro?: string; description_ru?: string; description_en?: string; price: number; weight?: string; tags?: string[]; image_url?: string; is_available?: boolean; sort_order?: number; created_at?: string }
        Update: { id?: string; category_id?: string; name_ro?: string; name_ru?: string; name_en?: string; description_ro?: string; description_ru?: string; description_en?: string; price?: number; weight?: string; tags?: string[]; image_url?: string; is_available?: boolean; sort_order?: number; created_at?: string }
      }
      orders: {
        Row: { id: string; order_number: string; customer_name: string; customer_phone: string; customer_email: string; pickup_time: string; total_amount: number; comments: string; status: 'pending' | 'confirmed' | 'cancelled' | 'completed'; language: 'ro' | 'ru' | 'en'; created_at: string; updated_at: string }
        Insert: { id?: string; order_number: string; customer_name: string; customer_phone: string; customer_email?: string; pickup_time: string; total_amount: number; comments?: string; status?: 'pending' | 'confirmed' | 'cancelled' | 'completed'; language?: 'ro' | 'ru' | 'en'; created_at?: string; updated_at?: string }
        Update: { id?: string; order_number?: string; customer_name?: string; customer_phone?: string; customer_email?: string; pickup_time?: string; total_amount?: number; comments?: string; status?: 'pending' | 'confirmed' | 'cancelled' | 'completed'; language?: 'ro' | 'ru' | 'en'; created_at?: string; updated_at?: string }
      }
      order_items: {
        Row: { id: string; order_id: string; dish_id: string | null; dish_name: string; dish_price: number; quantity: number; created_at: string }
        Insert: { id?: string; order_id: string; dish_id?: string | null; dish_name: string; dish_price: number; quantity?: number; created_at?: string }
        Update: { id?: string; order_id?: string; dish_id?: string | null; dish_name?: string; dish_price?: number; quantity?: number; created_at?: string }
      }
      reservations: {
        Row: { id: string; customer_name: string; customer_phone: string; customer_email: string; reservation_date: string; reservation_time: string; guests_count: number; special_requests: string; status: 'pending' | 'confirmed' | 'cancelled' | 'completed'; language: 'ro' | 'ru' | 'en'; created_at: string }
        Insert: { id?: string; customer_name: string; customer_phone: string; customer_email?: string; reservation_date: string; reservation_time: string; guests_count: number; special_requests?: string; status?: 'pending' | 'confirmed' | 'cancelled' | 'completed'; language?: 'ro' | 'ru' | 'en'; created_at?: string }
        Update: { id?: string; customer_name?: string; customer_phone?: string; customer_email?: string; reservation_date?: string; reservation_time?: string; guests_count?: number; special_requests?: string; status?: 'pending' | 'confirmed' | 'cancelled' | 'completed'; language?: 'ro' | 'ru' | 'en'; created_at?: string }
      }
      about_us_content: {
        Row: { id: string; title_ro: string; title_ru: string; title_en: string; content_ro: string; content_ru: string; content_en: string; image_url: string | null; display_order: number; created_at: string }
        Insert: { id?: string; title_ro: string; title_ru: string; title_en: string; content_ro: string; content_ru: string; content_en: string; image_url?: string | null; display_order?: number; created_at?: string }
        Update: { id?: string; title_ro?: string; title_ru?: string; title_en?: string; content_ro?: string; content_ru?: string; content_en?: string; image_url?: string | null; display_order?: number; created_at?: string }
      }
      about_us_gallery: {
        Row: { id: string; image_url: string; caption_ro: string | null; caption_ru: string | null; caption_en: string | null; display_order: number; created_at: string }
        Insert: { id?: string; image_url: string; caption_ro?: string | null; caption_ru?: string | null; caption_en?: string | null; display_order?: number; created_at?: string }
        Update: { id?: string; image_url?: string; caption_ro?: string | null; caption_ru?: string | null; caption_en?: string | null; display_order?: number; created_at?: string }
      }
    }
  }
}
