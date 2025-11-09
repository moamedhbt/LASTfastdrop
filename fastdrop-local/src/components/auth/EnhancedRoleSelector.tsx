import React, { useState } from 'react';
import { User, Bike, Sparkles } from 'lucide-react';
import { StepWrapper } from './ProgressStepper';

interface EnhancedRoleSelectorProps {
  onSelectRole: (role: 'customer' | 'rider') => void;
  onSkip?: () => void;
  loading: boolean;
}

export function EnhancedRoleSelector({ onSelectRole, onSkip, loading }: EnhancedRoleSelectorProps) {
  const [selectedRole, setSelectedRole] = useState<'customer' | 'rider' | null>(null);

  const handleSelect = (role: 'customer' | 'rider') => {
    setSelectedRole(role);
    // Small delay for visual feedback
    setTimeout(() => {
      onSelectRole(role);
    }, 300);
  };

  return (
    <StepWrapper
      title="How will you use FastDrop?"
      subtitle="Choose the option that best describes you"
    >
      <div className="space-y-4">
        <button
          onClick={() => handleSelect('customer')}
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
          onClick={() => handleSelect('rider')}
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
