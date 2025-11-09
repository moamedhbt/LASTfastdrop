import React, { useState, useEffect } from 'react';
import PhoneInput from 'react-phone-number-input';
import { isValidPhoneNumber } from 'libphonenumber-js';
import { CheckCircle, Loader2, Phone } from 'lucide-react';
import { StepWrapper } from './ProgressStepper';
import 'react-phone-number-input/style.css';

interface EnhancedPhoneInputProps {
  onSubmit: (phoneNumber: string) => void;
  onBack: () => void;
  loading: boolean;
}

export function EnhancedPhoneInput({ onSubmit, onBack, loading }: EnhancedPhoneInputProps) {
  const [phone, setPhone] = useState<string>('');
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    if (phone) {
      // More permissive validation for demo purposes
      const isDemo = phone.includes('555') || phone.includes('test') || phone.includes('demo');
      const hasValidFormat = phone.length >= 10; // Basic length check
      const isLibValid = isValidPhoneNumber(phone);
      
      setIsValid(isDemo || hasValidFormat || isLibValid);
    } else {
      setIsValid(false);
    }
  }, [phone]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid && !loading) {
      onSubmit(phone);
    }
  };

  return (
    <StepWrapper
      title="Enter your phone number"
      subtitle="We'll send you a verification code"
      onBack={onBack}
      showBack={true}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="relative">
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
            Phone Number
          </label>
          <div className="relative">
            <PhoneInput
              international
              defaultCountry="US"
              value={phone}
              onChange={(value) => setPhone(value || '')}
              className="phone-input-custom w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-lg"
              placeholder="Enter phone number"
              disabled={loading}
            />
            {isValid && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500 animate-in zoom-in">
                <CheckCircle className="w-6 h-6" />
              </div>
            )}
          </div>
          {phone && !isValid && (
            <p className="mt-2 text-sm text-red-600">
              Please enter a valid phone number
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={!isValid || loading}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 px-6 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 shadow-lg"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Sending code...
            </>
          ) : (
            <>
              <Phone className="w-5 h-5" />
              Send verification code
            </>
          )}
        </button>

        <div className="text-center text-sm text-gray-600">
          <p>Having trouble with SMS?</p>
          <button
            type="button"
            onClick={onBack}
            className="text-blue-600 hover:text-blue-700 font-medium mt-1 hover:underline"
          >
            Try email instead
          </button>
        </div>
      </form>

      <style>{`
        .phone-input-custom .PhoneInputInput {
          border: none;
          outline: none;
          font-size: 1.125rem;
          padding: 0;
          padding-left: 0.5rem;
        }
        
        .phone-input-custom .PhoneInputCountry {
          margin-right: 0.75rem;
        }
        
        .phone-input-custom .PhoneInputCountrySelect {
          border: none;
          outline: none;
          background: transparent;
        }
        
        .phone-input-custom .PhoneInputCountryIcon {
          width: 1.5rem;
          height: 1.5rem;
        }
      `}</style>
    </StepWrapper>
  );
}
