import { initializeApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: "fastdrop-b6248.firebasestorage.app",
  messagingSenderId: "350486326394",
  appId: "1:350486326394:web:04b9d2d5b66a11c6815c47",
  measurementId: "G-HKFN31DR10"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth: Auth = getAuth(app);

// Initialize Firestore
export const db: Firestore = getFirestore(app);

// Types
export type UserProfile = {
  uid: string;
  email?: string | null;
  phoneNumber?: string | null;
  displayName: string;
  role: 'customer' | 'rider';
  createdAt: Date;
  lastLoginAt: Date;
  vehicle?: 'bike' | 'scooter' | 'car' | null;
  rating?: number;
  totalDeliveries?: number;
};

export type Delivery = {
  id: string;
  created_at: Date;
  created_by: string;
  restaurant_name: string;
  address: string;
  phone?: string;
  food_price: number;
  delivery_fee: number;
  notes?: string;
  status: 'open' | 'assigned' | 'delivered' | 'canceled';
  assigned_to?: string;
  assigned_at?: Date;
  delivered_at?: Date;
  canceled_at?: Date;
};
