import React, { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { Loader2, CheckCircle, RotateCcw } from 'lucide-react';
import { StepWrapper } from './ProgressStepper';

interface OTPInputProps {
  length?: number;
  onComplete: (otp: string) => void;
  onResend: () => void;
  onBack: () => void;
  loading: boolean;
  phoneNumber?: string;
  email?: string;
}

export function OTPInput({
  length = 6,
  onComplete,
  onResend,
  onBack,
  loading,
  phoneNumber,
  email,
}: OTPInputProps) {
  const [otp, setOtp] = useState<string[]>(new Array(length).fill(''));
  const [activeIndex, setActiveIndex] = useState(0);
  const [resendCountdown, setResendCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Countdown timer for resend
  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [resendCountdown]);

  // Focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index: number, value: string) => {
    // Only allow numbers
    const numValue = value.replace(/[^0-9]/g, '');
    if (numValue.length > 1) {
      // Handle paste
      const digits = numValue.slice(0, length).split('');
      const newOtp = [...otp];
      digits.forEach((digit, i) => {
        if (index + i < length) {
          newOtp[index + i] = digit;
        }
      });
      setOtp(newOtp);
      
      // Focus last filled input or next empty
      const nextIndex = Math.min(index + digits.length, length - 1);
      inputRefs.current[nextIndex]?.focus();
      setActiveIndex(nextIndex);

      // Check if complete
      if (newOtp.every(digit => digit !== '')) {
        onComplete(newOtp.join(''));
      }
      return;
    }

    // Single digit entry
    const newOtp = [...otp];
    newOtp[index] = numValue;
    setOtp(newOtp);

    // Auto-advance to next field
    if (numValue && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
      setActiveIndex(index + 1);
    }

    // Auto-submit when complete
    if (newOtp.every(digit => digit !== '')) {
      onComplete(newOtp.join(''));
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        // Move to previous field if current is empty
        inputRefs.current[index - 1]?.focus();
        setActiveIndex(index - 1);
      } else {
        // Clear current field
        const newOtp = [...otp];
        newOtp[index] = '';
        setOtp(newOtp);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
      setActiveIndex(index - 1);
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
      setActiveIndex(index + 1);
    }
  };

  const handleResend = () => {
    if (canResend && !loading) {
      setResendCountdown(30);
      setCanResend(false);
      setOtp(new Array(length).fill(''));
      setActiveIndex(0);
      inputRefs.current[0]?.focus();
      onResend();
    }
  };

  const progress = otp.filter(digit => digit !== '').length;
  const contactInfo = phoneNumber || email || '';

  return (
    <StepWrapper
      title="Enter verification code"
      subtitle={`We sent a ${phoneNumber ? '6-digit code' : 'magic link'} to ${contactInfo}`}
      onBack={onBack}
      showBack={true}
    >
      <div className="space-y-8">
        {/* OTP Input Fields */}
        <div className="flex gap-3 justify-center">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onFocus={() => setActiveIndex(index)}
              disabled={loading}
              className={`w-14 h-16 sm:w-16 sm:h-20 text-center text-2xl sm:text-3xl font-bold border-2 rounded-xl transition-all ${
                digit
                  ? 'border-blue-500 bg-blue-50 text-blue-600'
                  : activeIndex === index
                  ? 'border-blue-400 bg-white ring-2 ring-blue-200'
                  : 'border-gray-300 bg-white'
              } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            />
          ))}
        </div>

        {/* Progress Indicator */}
        <div className="space-y-2">
          <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-300"
              style={{ width: `${(progress / length) * 100}%` }}
            />
          </div>
          <p className="text-center text-sm text-gray-600">
            {progress} of {length} digits entered
          </p>
        </div>

        {/* Status Messages */}
        {loading && (
          <div className="flex items-center justify-center gap-2 text-blue-600 animate-in fade-in">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="font-medium">Verifying code...</span>
          </div>
        )}

        {/* Resend Button */}
        <div className="text-center space-y-3">
          <p className="text-sm text-gray-600">Didn't receive the code?</p>
          <button
            type="button"
            onClick={handleResend}
            disabled={!canResend || loading}
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            {canResend ? (
              'Resend code'
            ) : (
              `Resend in ${resendCountdown}s`
            )}
          </button>
        </div>

        {/* Help Text */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <p className="text-sm text-blue-900">
            <strong>Tip:</strong> You can paste the complete code, and we'll fill it in automatically!
          </p>
        </div>
      </div>
    </StepWrapper>
  );
}
