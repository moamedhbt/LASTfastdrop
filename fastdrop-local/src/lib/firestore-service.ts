import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  serverTimestamp,
  increment,
  writeBatch
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile } from './firebase';

export type DeliveryStatus = 'open' | 'assigned' | 'delivered' | 'canceled';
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
  status: DeliveryStatus;
  assigned_to?: string;
  assigned_at?: Date;
  delivered_at?: Date;
  canceled_at?: Date;
};

export class FirestoreDeliveryService {
  
  // Create a new delivery request
  async createDelivery(data: Omit<Delivery, 'id' | 'created_at' | 'status'>): Promise<string> {
    if (!auth.currentUser) {
      throw new Error('User must be authenticated');
    }

    const deliveryData = {
      ...data,
      created_by: auth.currentUser.uid,
      created_at: serverTimestamp(),
      status: 'open' as DeliveryStatus,
    };

    const docRef = await addDoc(collection(db, 'deliveries'), deliveryData);
    return docRef.id;
  }

  // Get deliveries for a customer
  async getCustomerDeliveries(customerId: string): Promise<Delivery[]> {
    const q = query(
      collection(db, 'deliveries'),
      where('created_by', '==', customerId),
      orderBy('created_at', 'desc')
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      created_at: doc.data().created_at?.toDate() || new Date(),
      assigned_at: doc.data().assigned_at?.toDate(),
      delivered_at: doc.data().delivered_at?.toDate(),
      canceled_at: doc.data().canceled_at?.toDate(),
    } as Delivery));
  }

  // Get available deliveries for riders
  async getAvailableDeliveries(): Promise<Delivery[]> {
    const q = query(
      collection(db, 'deliveries'),
      where('status', '==', 'open'),
      orderBy('created_at', 'asc')
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      created_at: doc.data().created_at?.toDate() || new Date(),
      assigned_at: doc.data().assigned_at?.toDate(),
      delivered_at: doc.data().delivered_at?.toDate(),
      canceled_at: doc.data().canceled_at?.toDate(),
    } as Delivery));
  }

  // Get assigned deliveries for a rider
  async getRiderDeliveries(riderId: string): Promise<Delivery[]> {
    const q = query(
      collection(db, 'deliveries'),
      where('assigned_to', '==', riderId),
      where('status', 'in', ['assigned']),
      orderBy('assigned_at', 'desc')
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      created_at: doc.data().created_at?.toDate() || new Date(),
      assigned_at: doc.data().assigned_at?.toDate(),
      delivered_at: doc.data().delivered_at?.toDate(),
      canceled_at: doc.data().canceled_at?.toDate(),
    } as Delivery));
  }

  // Check if rider has reached the 5-job limit
  async checkRiderJobLimit(riderId: string): Promise<boolean> {
    const q = query(
      collection(db, 'deliveries'),
      where('assigned_to', '==', riderId),
      where('status', '==', 'assigned')
    );
    
    const snapshot = await getDocs(q);
    return snapshot.size >= 5;
  }

  // Accept a delivery (with limit check)
  async acceptDelivery(deliveryId: string, riderId: string): Promise<void> {
    const batch = writeBatch(db);
    
    // Check job limit
    const hasReachedLimit = await this.checkRiderJobLimit(riderId);
    if (hasReachedLimit) {
      throw new Error('You have reached the maximum of 5 active deliveries');
    }

    const deliveryRef = doc(db, 'deliveries', deliveryId);
    const deliverySnap = await getDoc(deliveryRef);
    
    if (!deliverySnap.exists()) {
      throw new Error('Delivery not found');
    }

    const delivery = deliverySnap.data();
    if (delivery.status !== 'open') {
      throw new Error('Delivery is no longer available');
    }

    // Update delivery
    batch.update(deliveryRef, {
      status: 'assigned',
      assigned_to: riderId,
      assigned_at: serverTimestamp(),
    });

    await batch.commit();
  }

  // Release a delivery
  async releaseDelivery(deliveryId: string, riderId: string): Promise<void> {
    const deliveryRef = doc(db, 'deliveries', deliveryId);
    const deliverySnap = await getDoc(deliveryRef);
    
    if (!deliverySnap.exists()) {
      throw new Error('Delivery not found');
    }

    const delivery = deliverySnap.data();
    if (delivery.assigned_to !== riderId) {
      throw new Error('You are not assigned to this delivery');
    }

    await updateDoc(deliveryRef, {
      status: 'open',
      assigned_to: null,
      assigned_at: null,
    });
  }

  // Mark delivery as delivered
  async markDelivered(deliveryId: string, riderId: string): Promise<void> {
    const deliveryRef = doc(db, 'deliveries', deliveryId);
    const deliverySnap = await getDoc(deliveryRef);
    
    if (!deliverySnap.exists()) {
      throw new Error('Delivery not found');
    }

    const delivery = deliverySnap.data();
    if (delivery.assigned_to !== riderId) {
      throw new Error('You are not assigned to this delivery');
    }

    await updateDoc(deliveryRef, {
      status: 'delivered',
      delivered_at: serverTimestamp(),
    });
  }

  // Cancel a delivery
  async cancelDelivery(deliveryId: string, customerId: string): Promise<void> {
    const deliveryRef = doc(db, 'deliveries', deliveryId);
    const deliverySnap = await getDoc(deliveryRef);
    
    if (!deliverySnap.exists()) {
      throw new Error('Delivery not found');
    }

    const delivery = deliverySnap.data();
    if (delivery.created_by !== customerId) {
      throw new Error('You can only cancel your own deliveries');
    }

    if (delivery.status === 'delivered') {
      throw new Error('Cannot cancel a delivered order');
    }

    await updateDoc(deliveryRef, {
      status: 'canceled',
      canceled_at: serverTimestamp(),
    });
  }

  // Real-time subscription for customer deliveries
  subscribeToCustomerDeliveries(
    customerId: string, 
    callback: (deliveries: Delivery[]) => void
  ): () => void {
    const q = query(
      collection(db, 'deliveries'),
      where('created_by', '==', customerId),
      orderBy('created_at', 'desc')
    );
    
    return onSnapshot(q, (snapshot) => {
      const deliveries = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        created_at: doc.data().created_at?.toDate() || new Date(),
        assigned_at: doc.data().assigned_at?.toDate(),
        delivered_at: doc.data().delivered_at?.toDate(),
        canceled_at: doc.data().canceled_at?.toDate(),
      } as Delivery));
      
      callback(deliveries);
    });
  }

  // Real-time subscription for available deliveries
  subscribeToAvailableDeliveries(
    callback: (deliveries: Delivery[]) => void
  ): () => void {
    const q = query(
      collection(db, 'deliveries'),
      where('status', '==', 'open'),
      orderBy('created_at', 'asc')
    );
    
    return onSnapshot(q, (snapshot) => {
      const deliveries = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        created_at: doc.data().created_at?.toDate() || new Date(),
        assigned_at: doc.data().assigned_at?.toDate(),
        delivered_at: doc.data().delivered_at?.toDate(),
        canceled_at: doc.data().canceled_at?.toDate(),
      } as Delivery));
      
      callback(deliveries);
    });
  }

  // Real-time subscription for rider's assigned deliveries
  subscribeToRiderDeliveries(
    riderId: string, 
    callback: (deliveries: Delivery[]) => void
  ): () => void {
    const q = query(
      collection(db, 'deliveries'),
      where('assigned_to', '==', riderId),
      where('status', 'in', ['assigned']),
      orderBy('assigned_at', 'desc')
    );
    
    return onSnapshot(q, (snapshot) => {
      const deliveries = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        created_at: doc.data().created_at?.toDate() || new Date(),
        assigned_at: doc.data().assigned_at?.toDate(),
        delivered_at: doc.data().delivered_at?.toDate(),
        canceled_at: doc.data().canceled_at?.toDate(),
      } as Delivery));
      
      callback(deliveries);
    });
  }
}

// Create singleton instance
export const deliveryService = new FirestoreDeliveryService();