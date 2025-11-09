import { supabase, Profile, Delivery, DeliveryEvent } from './supabase';

export type DeliveryStatus = 'open' | 'assigned' | 'delivered' | 'canceled';

export class SupabaseDeliveryService {
  
  // Create a new delivery request
  async createDelivery(data: Omit<Delivery, 'id' | 'created_at' | 'status'>): Promise<string> {
    if (!supabase.auth.getUser()) {
      throw new Error('User must be authenticated');
    }

    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      throw new Error('User must be authenticated');
    }

    const { data: delivery, error } = await supabase
      .from('deliveries')
      .insert([{
        created_by: user.user.id,
        restaurant_name: data.restaurant_name,
        address: data.address,
        phone: data.phone,
        food_price: data.food_price,
        delivery_fee: data.delivery_fee,
        notes: data.notes,
        status: 'open'
      }])
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create delivery: ${error.message}`);
    }

    // Log event
    await this.logEvent('delivery.created', delivery.id, user.user.id, { delivery });

    return delivery.id;
  }

  // Get deliveries for a customer
  async getCustomerDeliveries(customerId: string): Promise<Delivery[]> {
    const { data: deliveries, error } = await supabase
      .from('deliveries')
      .select('*')
      .eq('created_by', customerId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch customer deliveries: ${error.message}`);
    }

    return deliveries || [];
  }

  // Get available deliveries for riders
  async getAvailableDeliveries(): Promise<Delivery[]> {
    const { data: deliveries, error } = await supabase
      .from('deliveries')
      .select('*')
      .eq('status', 'open')
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(`Failed to fetch available deliveries: ${error.message}`);
    }

    return deliveries || [];
  }

  // Get assigned deliveries for a rider
  async getRiderDeliveries(riderId: string): Promise<Delivery[]> {
    const { data: deliveries, error } = await supabase
      .from('deliveries')
      .select('*')
      .eq('assigned_to', riderId)
      .eq('status', 'assigned')
      .order('assigned_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch rider deliveries: ${error.message}`);
    }

    return deliveries || [];
  }

  // Check if rider has reached the 5-job limit
  async checkRiderJobLimit(riderId: string): Promise<boolean> {
    const { count, error } = await supabase
      .from('deliveries')
      .select('*', { count: 'exact', head: true })
      .eq('assigned_to', riderId)
      .eq('status', 'assigned');

    if (error) {
      throw new Error(`Failed to check job limit: ${error.message}`);
    }

    return (count || 0) >= 5;
  }

  // Accept a delivery (with limit check)
  async acceptDelivery(deliveryId: string, riderId: string): Promise<void> {
    // Get current user
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      throw new Error('User must be authenticated');
    }

    // Check job limit
    const hasReachedLimit = await this.checkRiderJobLimit(riderId);
    if (hasReachedLimit) {
      throw new Error('You have reached the maximum of 5 active deliveries');
    }

    // Check if delivery exists and is available
    const { data: delivery, error: fetchError } = await supabase
      .from('deliveries')
      .select('*')
      .eq('id', deliveryId)
      .single();

    if (fetchError || !delivery) {
      throw new Error('Delivery not found');
    }

    if (delivery.status !== 'open') {
      throw new Error('Delivery is no longer available');
    }

    // Update delivery using Supabase RPC or direct update
    const { data: updatedDelivery, error: updateError } = await supabase
      .from('deliveries')
      .update({
        status: 'assigned',
        assigned_to: riderId,
        assigned_at: new Date().toISOString()
      })
      .eq('id', deliveryId)
      .eq('status', 'open') // Ensure it's still open
      .select()
      .single();

    if (updateError) {
      throw new Error(`Failed to accept delivery: ${updateError.message}`);
    }

    // Log event
    await this.logEvent('delivery.assigned', deliveryId, user.user.id, { 
      previous_status: 'open',
      new_status: 'assigned'
    });
  }

  // Release a delivery
  async releaseDelivery(deliveryId: string, riderId: string): Promise<void> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      throw new Error('User must be authenticated');
    }

    // Check if delivery exists and is assigned to this rider
    const { data: delivery, error: fetchError } = await supabase
      .from('deliveries')
      .select('*')
      .eq('id', deliveryId)
      .single();

    if (fetchError || !delivery) {
      throw new Error('Delivery not found');
    }

    if (delivery.assigned_to !== riderId) {
      throw new Error('You are not assigned to this delivery');
    }

    // Update delivery
    const { error: updateError } = await supabase
      .from('deliveries')
      .update({
        status: 'open',
        assigned_to: null,
        assigned_at: null
      })
      .eq('id', deliveryId);

    if (updateError) {
      throw new Error(`Failed to release delivery: ${updateError.message}`);
    }

    // Log event
    await this.logEvent('delivery.released', deliveryId, user.user.id, { 
      previous_status: 'assigned',
      new_status: 'open'
    });
  }

  // Mark delivery as delivered
  async markDelivered(deliveryId: string, riderId: string): Promise<void> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      throw new Error('User must be authenticated');
    }

    // Check if delivery exists and is assigned to this rider
    const { data: delivery, error: fetchError } = await supabase
      .from('deliveries')
      .select('*')
      .eq('id', deliveryId)
      .single();

    if (fetchError || !delivery) {
      throw new Error('Delivery not found');
    }

    if (delivery.assigned_to !== riderId) {
      throw new Error('You are not assigned to this delivery');
    }

    // Update delivery
    const { error: updateError } = await supabase
      .from('deliveries')
      .update({
        status: 'delivered',
        delivered_at: new Date().toISOString()
      })
      .eq('id', deliveryId);

    if (updateError) {
      throw new Error(`Failed to mark delivery as delivered: ${updateError.message}`);
    }

    // Log event
    await this.logEvent('delivery.delivered', deliveryId, user.user.id, { 
      previous_status: 'assigned',
      new_status: 'delivered'
    });
  }

  // Cancel a delivery
  async cancelDelivery(deliveryId: string, customerId: string): Promise<void> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      throw new Error('User must be authenticated');
    }

    // Check if delivery exists and belongs to this customer
    const { data: delivery, error: fetchError } = await supabase
      .from('deliveries')
      .select('*')
      .eq('id', deliveryId)
      .single();

    if (fetchError || !delivery) {
      throw new Error('Delivery not found');
    }

    if (delivery.created_by !== customerId) {
      throw new Error('You can only cancel your own deliveries');
    }

    if (delivery.status === 'delivered') {
      throw new Error('Cannot cancel a delivered order');
    }

    // Update delivery
    const { error: updateError } = await supabase
      .from('deliveries')
      .update({
        status: 'canceled',
        canceled_at: new Date().toISOString()
      })
      .eq('id', deliveryId);

    if (updateError) {
      throw new Error(`Failed to cancel delivery: ${updateError.message}`);
    }

    // Log event
    await this.logEvent('delivery.canceled', deliveryId, user.user.id, { 
      previous_status: delivery.status,
      new_status: 'canceled'
    });
  }

  // Log delivery event
  private async logEvent(type: DeliveryEvent['type'], deliveryId: string, actor: string, meta: Record<string, any>) {
    try {
      await supabase
        .from('delivery_events')
        .insert([{
          delivery_id: deliveryId,
          actor,
          type,
          meta
        }]);
    } catch (error) {
      console.error('Failed to log delivery event:', error);
      // Don't throw here as this is just logging
    }
  }

  // Real-time subscription for customer deliveries
  subscribeToCustomerDeliveries(
    customerId: string, 
    callback: (deliveries: Delivery[]) => void
  ): () => void {
    const subscription = supabase
      .channel('customer-deliveries')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'deliveries',
        filter: `created_by=eq.${customerId}`
      }, (payload) => {
        this.getCustomerDeliveries(customerId).then(callback).catch(console.error);
      })
      .subscribe();

    // Initial fetch
    this.getCustomerDeliveries(customerId).then(callback).catch(console.error);

    return () => {
      subscription.unsubscribe();
    };
  }

  // Real-time subscription for available deliveries
  subscribeToAvailableDeliveries(
    callback: (deliveries: Delivery[]) => void
  ): () => void {
    const subscription = supabase
      .channel('available-deliveries')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'deliveries',
        filter: 'status=eq.open'
      }, () => {
        this.getAvailableDeliveries().then(callback).catch(console.error);
      })
      .subscribe();

    // Initial fetch
    this.getAvailableDeliveries().then(callback).catch(console.error);

    return () => {
      subscription.unsubscribe();
    };
  }

  // Real-time subscription for rider's assigned deliveries
  subscribeToRiderDeliveries(
    riderId: string, 
    callback: (deliveries: Delivery[]) => void
  ): () => void {
    const subscription = supabase
      .channel('rider-deliveries')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'deliveries',
        filter: `assigned_to=eq.${riderId}`
      }, () => {
        this.getRiderDeliveries(riderId).then(callback).catch(console.error);
      })
      .subscribe();

    // Initial fetch
    this.getRiderDeliveries(riderId).then(callback).catch(console.error);

    return () => {
      subscription.unsubscribe();
    };
  }
}

// Create singleton instance
export const supabaseDeliveryService = new SupabaseDeliveryService();