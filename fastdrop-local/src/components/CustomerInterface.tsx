import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabaseDeliveryService, Delivery } from '../lib/supabase-service';
import { Package, MapPin, Phone, DollarSign, FileText, Loader2, CheckCircle, Clock, XCircle, PlusCircle, Send } from 'lucide-react';
import { toast } from 'sonner';

export default function CustomerInterface() {
  const { user, profile } = useAuth();
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [availableDeliveries, setAvailableDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'my-deliveries' | 'available'>('my-deliveries');

  // Form state
  const [restaurantName, setRestaurantName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [foodPrice, setFoodPrice] = useState('');
  const [deliveryFee, setDeliveryFee] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (user) {
      loadDeliveries();
      loadAvailableDeliveries();
      
      // Subscribe to real-time updates
      const unsubscribeCustomer = supabaseDeliveryService.subscribeToCustomerDeliveries(
        user.uid,
        setDeliveries
      );

      const unsubscribeAvailable = supabaseDeliveryService.subscribeToAvailableDeliveries(
        setAvailableDeliveries
      );

      return () => {
        unsubscribeCustomer();
        unsubscribeAvailable();
      };
    }
  }, [user]);

  async function loadDeliveries() {
    if (!user) return;
    setLoading(true);
    try {
      const data = await supabaseDeliveryService.getCustomerDeliveries(user.uid);
      setDeliveries(data);
    } catch (error: any) {
      console.error('Error loading deliveries:', error);
      toast.error('Failed to load deliveries', {
        description: error.message || 'Please try again',
      });
    } finally {
      setLoading(false);
    }
  }

  async function loadAvailableDeliveries() {
    try {
      const data = await supabaseDeliveryService.getAvailableDeliveries();
      setAvailableDeliveries(data);
    } catch (error: any) {
      console.error('Error loading available deliveries:', error);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !profile) return;

    if (!restaurantName.trim() || !address.trim() || !foodPrice || !deliveryFee) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const deliveryData = {
        restaurant_name: restaurantName.trim(),
        address: address.trim(),
        phone: phone.trim() || undefined,
        food_price: parseFloat(foodPrice),
        delivery_fee: parseFloat(deliveryFee),
        notes: notes.trim() || undefined,
        created_by: user.uid,
      };

      await supabaseDeliveryService.createDelivery(deliveryData);

      // Reset form
      setRestaurantName('');
      setAddress('');
      setPhone('');
      setFoodPrice('');
      setDeliveryFee('');
      setNotes('');
      setShowForm(false);

      toast.success('Delivery request created!', {
        description: 'Riders can now see and accept your order',
      });
    } catch (error: any) {
      console.error('Error creating delivery:', error);
      toast.error('Failed to create delivery', {
        description: error.message || 'Please try again',
      });
    } finally {
      setLoading(false);
    }
  }

  async function cancelDelivery(deliveryId: string) {
    if (!user) return;

    try {
      await supabaseDeliveryService.cancelDelivery(deliveryId, user.uid);
      toast.success('Delivery canceled', {
        description: 'Your delivery request has been canceled',
      });
    } catch (error: any) {
      console.error('Error canceling delivery:', error);
      toast.error('Failed to cancel delivery', {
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
      case 'open': return <Clock className="w-4 h-4" />;
      case 'assigned': return <Package className="w-4 h-4" />;
      case 'delivered': return <CheckCircle className="w-4 h-4" />;
      case 'canceled': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Customer Portal</h2>
        <p className="text-gray-600">Create delivery requests and track orders</p>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl shadow-lg">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('my-deliveries')}
            className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
              activeTab === 'my-deliveries'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            My Deliveries
          </button>
          <button
            onClick={() => setActiveTab('available')}
            className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
              activeTab === 'available'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Available Orders
          </button>
        </div>
      </div>

      {/* Content */}
      {activeTab === 'my-deliveries' && (
        <div className="space-y-6">
          {/* Create Delivery Button */}
          {!showForm && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <button
                onClick={() => setShowForm(true)}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-6 rounded-xl font-semibold hover:shadow-lg transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-5 h-5" />
                Create New Delivery Request
              </button>
            </div>
          )}

          {/* Create Delivery Form */}
          {showForm && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">New Delivery Request</h3>
                <button
                  onClick={() => setShowForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Restaurant Name *
                    </label>
                    <div className="relative">
                      <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="text"
                        value={restaurantName}
                        onChange={(e) => setRestaurantName(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter restaurant name"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Delivery Address *
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter delivery address"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Your phone number"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Food Price *
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="number"
                        step="0.01"
                        value={foodPrice}
                        onChange={(e) => setFoodPrice(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Delivery Fee *
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="number"
                      step="0.01"
                      value={deliveryFee}
                      onChange={(e) => setDeliveryFee(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Special Instructions
                  </label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows={3}
                      placeholder="Any special instructions for the delivery..."
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-6 rounded-xl font-semibold hover:shadow-lg transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                  {loading ? 'Creating...' : 'Create Delivery Request'}
                </button>
              </form>
            </div>
          )}

          {/* My Deliveries List */}
          <div className="space-y-4">
            {deliveries.length === 0 ? (
              <div className="bg-white rounded-xl shadow-lg p-8 text-center">
                <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No deliveries yet</h3>
                <p className="text-gray-600">Create your first delivery request to get started</p>
              </div>
            ) : (
              deliveries.map((delivery) => (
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
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          {delivery.address}
                        </div>
                        {delivery.phone && (
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4" />
                            {delivery.phone}
                          </div>
                        )}
                      </div>
                      {delivery.notes && (
                        <div className="mt-2 text-sm text-gray-600 flex items-center gap-2">
                          <FileText className="w-4 h-4" />
                          {delivery.notes}
                        </div>
                      )}
                    </div>
                    
                    <div className="text-right">
                      <div className="text-lg font-semibold text-gray-900">
                        ${(delivery.food_price + delivery.delivery_fee).toFixed(2)}
                      </div>
                      <div className="text-sm text-gray-600">
                        Food: ${delivery.food_price.toFixed(2)} + Fee: ${delivery.delivery_fee.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="text-sm text-gray-500">
                      Created {formatDate(delivery.created_at)}
                    </div>
                    
                    {delivery.status === 'open' && (
                      <button
                        onClick={() => cancelDelivery(delivery.id)}
                        className="bg-red-100 hover:bg-red-200 text-red-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                    
                    {delivery.status === 'assigned' && delivery.assigned_at && (
                      <div className="text-sm text-green-600 font-medium">
                        Picked up at {formatTime(delivery.assigned_at)}
                      </div>
                    )}
                    
                    {delivery.status === 'delivered' && delivery.delivered_at && (
                      <div className="text-sm text-green-600 font-medium">
                        Delivered at {formatTime(delivery.delivered_at)}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Available Deliveries Tab */}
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
              <div key={delivery.id} className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {delivery.restaurant_name}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {delivery.address}
                      </div>
                      {delivery.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4" />
                          {delivery.phone}
                        </div>
                      )}
                    </div>
                    {delivery.notes && (
                      <div className="mt-2 text-sm text-gray-600 flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        {delivery.notes}
                      </div>
                    )}
                  </div>
                  
                  <div className="text-right">
                    <div className="text-lg font-semibold text-gray-900">
                      ${(delivery.food_price + delivery.delivery_fee).toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-600">
                      Delivery fee: ${delivery.delivery_fee.toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div className="text-sm text-gray-500">
                    Created {formatDate(delivery.created_at)}
                  </div>
                  <div className="text-sm text-blue-600 font-medium">
                    Available for pickup
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}