import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types
export type Profile = {
  id: string;
  role: 'customer' | 'rider' | 'admin';
  display_name: string;
  phone: string | null;
  vehicle: 'bike' | 'scooter' | 'car' | null;
  created_at: string;
};

export type Delivery = {
  id: string;
  created_at: string;
  created_by: string;
  restaurant_name: string;
  address: string;
  phone: string | null;
  food_price: number | null;
  delivery_fee: number | null;
  notes: string | null;
  status: 'open' | 'assigned' | 'delivered' | 'canceled';
  assigned_to: string | null;
  assigned_at: string | null;
  delivered_at: string | null;
  canceled_at: string | null;
};

export type DeliveryEvent = {
  id: number;
  ts: string;
  actor: string;
  delivery_id: string;
  type: 'delivery.created' | 'delivery.assigned' | 'delivery.released' | 'delivery.delivered' | 'delivery.canceled';
  meta: Record<string, any>;
};
