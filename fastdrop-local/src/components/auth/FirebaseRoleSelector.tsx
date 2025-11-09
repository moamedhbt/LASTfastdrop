import { useState } from 'react';
import { User, Bike, Sparkles, Car, Bike as Scooter } from 'lucide-react';
import { StepWrapper } from './ProgressStepper';

interface EnhancedRoleSelectorProps {
  onSelectRole: (role: 'customer' | 'rider', vehicle?: 'bike' | 'scooter' | 'car') => void;
  onSkip?: () => void;
  loading: boolean;
}

export function EnhancedRoleSelector({ onSelectRole, onSkip, loading }: EnhancedRoleSelectorProps) {
  const [selectedRole, setSelectedRole] = useState<'customer' | 'rider' | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<'bike' | 'scooter' | 'car' | null>(null);
  const [showVehicleSelection, setShowVehicleSelection] = useState(false);

  const handleRoleSelect = (role: 'customer' | 'rider') => {
    setSelectedRole(role);
    
    if (role === 'rider') {
      // Show vehicle selection for riders
      setShowVehicleSelection(true);
    } else {
      // For customers, submit directly
      setTimeout(() => {
        onSelectRole(role);
      }, 300);
    }
  };

  const handleVehicleSelect = (vehicle: 'bike' | 'scooter' | 'car') => {
    setSelectedVehicle(vehicle);
    // Small delay for visual feedback
    setTimeout(() => {
      onSelectRole('rider', vehicle);
    }, 300);
  };

  if (showVehicleSelection && selectedRole === 'rider') {
    return (
      <StepWrapper
        title="Choose Your Vehicle"
        subtitle="What will you use for deliveries?"
      >
        <div className="space-y-4">
          <button
            onClick={() => handleVehicleSelect('bike')}
            disabled={loading}
            className={`group w-full bg-white border-2 rounded-2xl p-5 transition-all transform hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
              selectedVehicle === 'bike'
                ? 'border-green-500 bg-green-50 ring-4 ring-green-200'
                : 'border-gray-200 hover:border-green-500'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${
                selectedVehicle === 'bike'
                  ? 'bg-green-500 text-white scale-110'
                  : 'bg-green-100 text-green-600 group-hover:bg-green-500 group-hover:text-white'
              }`}>
                <Bike className="w-7 h-7" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-lg font-bold text-gray-900">Bicycle</h3>
                <p className="text-sm text-gray-600">Eco-friendly & perfect for short distances</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => handleVehicleSelect('scooter')}
            disabled={loading}
            className={`group w-full bg-white border-2 rounded-2xl p-5 transition-all transform hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
              selectedVehicle === 'scooter'
                ? 'border-green-500 bg-green-50 ring-4 ring-green-200'
                : 'border-gray-200 hover:border-green-500'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${
                selectedVehicle === 'scooter'
                  ? 'bg-green-500 text-white scale-110'
                  : 'bg-green-100 text-green-600 group-hover:bg-green-500 group-hover:text-white'
              }`}>
                <Scooter className="w-7 h-7" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-lg font-bold text-gray-900">Scooter/Motorcycle</h3>
                <p className="text-sm text-gray-600">Fast & efficient for city deliveries</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => handleVehicleSelect('car')}
            disabled={loading}
            className={`group w-full bg-white border-2 rounded-2xl p-5 transition-all transform hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
              selectedVehicle === 'car'
                ? 'border-green-500 bg-green-50 ring-4 ring-green-200'
                : 'border-gray-200 hover:border-green-500'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${
                selectedVehicle === 'car'
                  ? 'bg-green-500 text-white scale-110'
                  : 'bg-green-100 text-green-600 group-hover:bg-green-500 group-hover:text-white'
              }`}>
                <Car className="w-7 h-7" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-lg font-bold text-gray-900">Car</h3>
                <p className="text-sm text-gray-600">Great for large orders & long distances</p>
              </div>
            </div>
          </button>
        </div>

        <button
          onClick={() => setShowVehicleSelection(false)}
          className="w-full mt-6 text-gray-600 hover:text-gray-800 font-medium hover:underline"
        >
          Back
        </button>
      </StepWrapper>
    );
  }

  return (
    <StepWrapper
      title="How will you use FastDrop?"
      subtitle="Choose the option that best describes you"
    >
      <div className="space-y-4">
        <button
          onClick={() => handleRoleSelect('customer')}
          disabled={loading}
          className={`group w-full bg-white border-2 rounded-2xl p-6 transition-all transform hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
            selectedRole === 'customer'
              ? 'border-blue-500 bg-blue-50 ring-4 ring-blue-200'
              : 'border-gray-200 hover:border-blue-500'
          }`}
        >
          <div className="flex items-start gap-4">
            <div className={`w-16 h-16 rounded-xl flex items-center justify-center transition-all ${
              selectedRole === 'customer'
                ? 'bg-blue-500 text-white scale-110'
                : 'bg-blue-100 text-blue-600 group-hover:bg-blue-500 group-hover:text-white'
            }`}>
              <User className="w-8 h-8" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                I'm a Customer
                {selectedRole === 'customer' && (
                  <Sparkles className="w-5 h-5 text-blue-500 animate-in zoom-in" />
                )}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Order delicious food from your favorite restaurants and get it delivered fast
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                  Quick ordering
                </span>
                <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                  Track delivery
                </span>
                <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                  Real-time updates
                </span>
              </div>
            </div>
          </div>
        </button>

        <button
          onClick={() => handleRoleSelect('rider')}
          disabled={loading}
          className={`group w-full bg-white border-2 rounded-2xl p-6 transition-all transform hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
            selectedRole === 'rider'
              ? 'border-green-500 bg-green-50 ring-4 ring-green-200'
              : 'border-gray-200 hover:border-green-500'
          }`}
        >
          <div className="flex items-start gap-4">
            <div className={`w-16 h-16 rounded-xl flex items-center justify-center transition-all ${
              selectedRole === 'rider'
                ? 'bg-green-500 text-white scale-110'
                : 'bg-green-100 text-green-600 group-hover:bg-green-500 group-hover:text-white'
            }`}>
              <Bike className="w-8 h-8" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                I'm a Rider
                {selectedRole === 'rider' && (
                  <Sparkles className="w-5 h-5 text-green-500 animate-in zoom-in" />
                )}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Earn money on your schedule by delivering food to hungry customers
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="inline-block px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                  Flexible hours
                </span>
                <span className="inline-block px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                  Good earnings
                </span>
                <span className="inline-block px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                  Manage deliveries
                </span>
              </div>
            </div>
          </div>
        </button>
      </div>

      {onSkip && (
        <div className="mt-6 text-center">
          <button
            onClick={onSkip}
            className="text-sm text-gray-600 hover:text-gray-900 font-medium hover:underline"
          >
            Skip for now, I'll choose later
          </button>
        </div>
      )}

      <div className="mt-8 bg-gradient-to-r from-blue-50 to-green-50 border border-gray-200 rounded-xl p-4">
        <p className="text-sm text-gray-700 text-center">
          Don't worry! You can switch between roles anytime in your profile settings
        </p>
      </div>
    </StepWrapper>
  );
}
