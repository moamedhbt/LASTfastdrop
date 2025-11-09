import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabaseDeliveryService, Delivery } from '../lib/supabase-service';
import { Package, MapPin, Phone, DollarSign, FileText, CheckCircle, XCircle, Loader2, Bike, Timer, Star } from 'lucide-react';
import { toast } from 'sonner';

export default function RiderInterface() {
  const { user, profile } = useAuth();
  const [availableDeliveries, setAvailableDeliveries] = useState<Delivery[]>([]);
  const [myDeliveries, setMyDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'available' | 'my-deliveries'>('available');

  useEffect(() => {
    if (user) {
      loadAvailableDeliveries();
      loadMyDeliveries();
      
      // Subscribe to real-time updates
      const unsubscribeAvailable = supabaseDeliveryService.subscribeToAvailableDeliveries(
        setAvailableDeliveries
      );

      const unsubscribeMy = supabaseDeliveryService.subscribeToRiderDeliveries(
        user.uid,
        setMyDeliveries
      );

      return () => {
        unsubscribeAvailable();
        unsubscribeMy();
      };
    }
  }, [user]);

  async function loadAvailableDeliveries() {
    try {
      const data = await supabaseDeliveryService.getAvailableDeliveries();
      setAvailableDeliveries(data);
    } catch (error: any) {
      console.error('Error loading available deliveries:', error);
      toast.error('Failed to load available deliveries', {
        description: error.message || 'Please try again',
      });
    }
  }

  async function loadMyDeliveries() {
    if (!user) return;
    setLoading(true);
    try {
      const data = await supabaseDeliveryService.getRiderDeliveries(user.uid);
      setMyDeliveries(data);
    } catch (error: any) {
      console.error('Error loading my deliveries:', error);
      toast.error('Failed to load your deliveries', {
        description: error.message || 'Please try again',
      });
    } finally {
      setLoading(false);
    }
  }

  async function acceptDelivery(deliveryId: string) {
    if (!user) return;

    try {
      await supabaseDeliveryService.acceptDelivery(deliveryId, user.uid);
      toast.success('Delivery accepted!', {
        description: 'You can now pick up this order',
      });
    } catch (error: any) {
      console.error('Error accepting delivery:', error);
      toast.error('Failed to accept delivery', {
        description: error.message || 'Please try again',
      });
    }
  }

  async function releaseDelivery(deliveryId: string) {
    if (!user) return;

    try {
      await supabaseDeliveryService.releaseDelivery(deliveryId, user.uid);
      toast.success('Delivery released', {
        description: 'The delivery is now available for other riders',
      });
    } catch (error: any) {
      console.error('Error releasing delivery:', error);
      toast.error('Failed to release delivery', {
        description: error.message || 'Please try again',
      });
    }
  }

  async function markDelivered(deliveryId: string) {
    if (!user) return;

    try {
      await supabaseDeliveryService.markDelivered(deliveryId, user.uid);
      toast.success('Order delivered!', {
        description: 'Great job! The order has been completed',
      });
    } catch (error: any) {
      console.error('Error marking delivered:', error);
      toast.error('Failed to mark as delivered', {
        description: error.message || 'Please try again',
      });
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'text-blue-600 bg-blue-100';
      case 'assigned': return 'text-orange-600 bg-orange-100';
      case 'delivered': return 'text-green-600 bg-green-100';
      case 'canceled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open': return <Package className="w-4 h-4" />;
      case 'assigned': return <Bike className="w-4 h-4" />;
      case 'delivered': return <CheckCircle className="w-4 h-4" />;
      case 'canceled': return <XCircle className="w-4 h-4" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(date);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(date);
  };

  const getTimeSince = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Rider Dashboard</h2>
        <p className="text-gray-600">Accept deliveries and earn money</p>
        
        {/* Stats */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-md mx-auto">
          <div className="bg-white rounded-xl shadow-lg p-4">
            <div className="text-2xl font-bold text-blue-600">{myDeliveries.length}</div>
            <div className="text-sm text-gray-600">Active Orders</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-4">
            <div className="text-2xl font-bold text-green-600">
              ${myDeliveries.reduce((sum, d) => sum + d.delivery_fee, 0).toFixed(2)}
            </div>
            <div className="text-sm text-gray-600">Today's Earnings</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-4">
            <div className="text-2xl font-bold text-purple-600">
              {profile?.vehicle || 'Unknown'}
            </div>
            <div className="text-sm text-gray-600">Vehicle</div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl shadow-lg">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('available')}
            className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
              activeTab === 'available'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Available Orders ({availableDeliveries.length})
          </button>
          <button
            onClick={() => setActiveTab('my-deliveries')}
            className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
              activeTab === 'my-deliveries'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            My Orders ({myDeliveries.length}/5)
          </button>
        </div>
      </div>

      {/* Content */}
      {activeTab === 'available' && (
        <div className="space-y-4">
          {availableDeliveries.length === 0 ? (
            <div className="bg-white rounded-xl shadow-lg p-8 text-center">
              <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No available orders</h3>
              <p className="text-gray-600">Check back later for new delivery requests</p>
            </div>
          ) : (
            availableDeliveries.map((delivery) => (
              <div key={delivery.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {delivery.restaurant_name}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(delivery.status)}`}>
                        {getStatusIcon(delivery.status)}
                        {delivery.status}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600 mb-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span className="font-medium">Delivery:</span> {delivery.address}
                      </div>
                      {delivery.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4" />
                          <span className="font-medium">Phone:</span> {delivery.phone}
                        </div>
                      )}
                    </div>
                    
                    {delivery.notes && (
                      <div className="text-sm text-gray-600 flex items-center gap-2 mb-3">
                        <FileText className="w-4 h-4" />
                        <span className="font-medium">Notes:</span> {delivery.notes}
                      </div>
                    )}
                    
                    <div className="text-sm text-gray-500 flex items-center gap-2">
                      <Timer className="w-4 h-4" />
                      <span>Requested {getTimeSince(delivery.created_at)}</span>
                    </div>
                  </div>
                  
                  <div className="text-right ml-4">
                    <div className="text-2xl font-bold text-green-600 mb-1">
                      ${delivery.delivery_fee.toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-600">
                      Delivery fee
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Order: ${delivery.food_price.toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div className="text-sm text-gray-500">
                    Total: ${(delivery.food_price + delivery.delivery_fee).toFixed(2)}
                  </div>
                  
                  <button
                    onClick={() => acceptDelivery(delivery.id)}
                    disabled={myDeliveries.length >= 5}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-lg font-medium hover:shadow-lg transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {myDeliveries.length >= 5 ? 'Max Orders Reached' : 'Accept Delivery'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* My Deliveries */}
      {activeTab === 'my-deliveries' && (
        <div className="space-y-4">
          {loading ? (
            <div className="bg-white rounded-xl shadow-lg p-8 text-center">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600">Loading your deliveries...</p>
            </div>
          ) : myDeliveries.length === 0 ? (
            <div className="bg-white rounded-xl shadow-lg p-8 text-center">
              <Bike className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No active orders</h3>
              <p className="text-gray-600">Accept your first delivery to get started</p>
            </div>
          ) : (
            myDeliveries.map((delivery) => (
              <div key={delivery.id} className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {delivery.restaurant_name}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(delivery.status)}`}>
                        {getStatusIcon(delivery.status)}
                        {delivery.status}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600 mb-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span className="font-medium">Delivery:</span> {delivery.address}
                      </div>
                      {delivery.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4" />
                          <span className="font-medium">Phone:</span> {delivery.phone}
                        </div>
                      )}
                    </div>
                    
                    {delivery.notes && (
                      <div className="text-sm text-gray-600 flex items-center gap-2 mb-3">
                        <FileText className="w-4 h-4" />
                        <span className="font-medium">Notes:</span> {delivery.notes}
                      </div>
                    )}
                    
                    <div className="text-sm text-gray-500 flex items-center gap-2">
                      <Timer className="w-4 h-4" />
                      <span>Assigned {formatDate(delivery.assigned_at!)}</span>
                    </div>
                  </div>
                  
                  <div className="text-right ml-4">
                    <div className="text-2xl font-bold text-green-600 mb-1">
                      ${delivery.delivery_fee.toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-600">
                      Earnings
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div className="text-sm text-gray-500">
                    Total order: ${(delivery.food_price + delivery.delivery_fee).toFixed(2)}
                  </div>
                  
                  <div className="flex gap-2">
                    {delivery.status === 'assigned' && (
                      <>
                        <button
                          onClick={() => releaseDelivery(delivery.id)}
                          className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                        >
                          Release
                        </button>
                        <button
                          onClick={() => markDelivered(delivery.id)}
                          className="bg-green-100 hover:bg-green-200 text-green-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Delivered
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Rider Tips */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-500" />
          Pro Tips for Riders
        </h3>
        <ul className="text-sm text-gray-700 space-y-1">
          <li>• You can have maximum 5 active deliveries at a time</li>
          <li>• Check the delivery address carefully before accepting</li>
          <li>• Contact customers if you need clarification on the delivery location</li>
          <li>• Always update the order status to "delivered" when completed</li>
        </ul>
      </div>
    </div>
  );
}