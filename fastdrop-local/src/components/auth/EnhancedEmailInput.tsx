import React, { useState } from 'react';
import { Mail, Loader2, CheckCircle } from 'lucide-react';
import { StepWrapper } from './ProgressStepper';

interface EnhancedEmailInputProps {
  onSubmit: (email: string) => void;
  onBack: () => void;
  loading: boolean;
}

export function EnhancedEmailInput({ onSubmit, onBack, loading }: EnhancedEmailInputProps) {
  const [email, setEmail] = useState('');
  const [isValid, setIsValid] = useState(false);

  const validateEmail = (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  };

  const handleChange = (value: string) => {
    setEmail(value);
    setIsValid(validateEmail(value));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid && !loading) {
      onSubmit(email);
    }
  };

  return (
    <StepWrapper
      title="Enter your email"
      subtitle="We'll send you a magic link to sign in"
      onBack={onBack}
      showBack={true}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="relative">
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Email Address
          </label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              <Mail className="w-5 h-5" />
            </div>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => handleChange(e.target.value)}
              placeholder="you@example.com"
              disabled={loading}
              className="w-full pl-12 pr-12 py-4 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-lg"
              autoComplete="email"
              autoFocus
            />
            {isValid && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500 animate-in zoom-in">
                <CheckCircle className="w-6 h-6" />
              </div>
            )}
          </div>
          {email && !isValid && (
            <p className="mt-2 text-sm text-red-600">
              Please enter a valid email address
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={!isValid || loading}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-4 px-6 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 shadow-lg"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Sending magic link...
            </>
          ) : (
            <>
              <Mail className="w-5 h-5" />
              Send magic link
            </>
          )}
        </button>

        <div className="text-center text-sm text-gray-600">
          <p>Prefer to use your phone?</p>
          <button
            type="button"
            onClick={onBack}
            className="text-purple-600 hover:text-purple-700 font-medium mt-1 hover:underline"
          >
            Try SMS instead
          </button>
        </div>
      </form>

      <div className="mt-8 bg-purple-50 border border-purple-200 rounded-xl p-4">
        <p className="text-sm text-purple-900">
          <strong>Check your spam folder</strong> if you don't see the email within a few minutes.
        </p>
      </div>
    </StepWrapper>
  );
}
