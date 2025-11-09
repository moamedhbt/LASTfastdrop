import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Bike, Shield, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function RoleSelection() {
  const [selectedRole, setSelectedRole] = useState<'customer' | 'rider' | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [vehicle, setVehicle] = useState<'bike' | 'scooter' | 'car'>('bike');
  const [loading, setLoading] = useState(false);
  const { user, createProfile } = useAuth();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRole || !user) return;

    if (!displayName.trim()) {
      toast.error('Please enter your display name');
      return;
    }

    setLoading(true);
    try {
      await createProfile({
        displayName: displayName.trim(),
        role: selectedRole,
        vehicle: selectedRole === 'rider' ? vehicle : null,
      });
      
      toast.success('Profile created!', {
        description: `Welcome to FastDrop, ${displayName}!`,
      });
    } catch (error: any) {
      console.error('Profile creation error:', error);
      toast.error('Failed to create profile', {
        description: error.message || 'Please try again',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to FastDrop!</h1>
          <p className="text-gray-600">Choose your role to get started</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Role Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-4">
              What would you like to do?
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setSelectedRole('customer')}
                className={`p-6 border-2 rounded-xl transition-all ${
                  selectedRole === 'customer'
                    ? 'border-blue-500 bg-blue-50 shadow-lg'
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                }`}
              >
                <div className="text-center">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                    selectedRole === 'customer' ? 'bg-blue-500' : 'bg-gray-100'
                  }`}>
                    <User className={`w-8 h-8 ${
                      selectedRole === 'customer' ? 'text-white' : 'text-gray-600'
                    }`} />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Customer</h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Order food and get it delivered to your location
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                      Easy Ordering
                    </span>
                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                      Track Delivery
                    </span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRole('rider')}
                className={`p-6 border-2 rounded-xl transition-all ${
                  selectedRole === 'rider'
                    ? 'border-green-500 bg-green-50 shadow-lg'
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                }`}
              >
                <div className="text-center">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                    selectedRole === 'rider' ? 'bg-green-500' : 'bg-gray-100'
                  }`}>
                    <Bike className={`w-8 h-8 ${
                      selectedRole === 'rider' ? 'text-white' : 'text-gray-600'
                    }`} />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Rider</h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Deliver orders and earn money on your schedule
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                      Earn Money
                    </span>
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                      Flexible Hours
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Vehicle Selection for Riders */}
          {selectedRole === 'rider' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                What's your vehicle?
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'bike', label: 'Bike', icon: '🚴‍♂️' },
                  { value: 'scooter', label: 'Scooter', icon: '🛵' },
                  { value: 'car', label: 'Car', icon: '🚗' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setVehicle(option.value as 'bike' | 'scooter' | 'car')}
                    className={`p-4 border-2 rounded-lg transition-all ${
                      vehicle === option.value
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-2xl mb-2">{option.icon}</div>
                      <div className="text-sm font-medium text-gray-900">{option.label}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Display Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Display Name *
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your display name"
              required
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!selectedRole || !displayName.trim() || loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-6 rounded-xl font-semibold hover:shadow-lg transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Shield className="w-5 h-5" />
                Get Started
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="text-center mt-6 text-sm text-gray-500">
          By creating an account, you agree to our Terms of Service and Privacy Policy
        </div>
      </div>
    </div>
  );
}