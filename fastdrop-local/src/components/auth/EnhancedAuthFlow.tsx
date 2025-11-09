import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { toast } from 'sonner';
import { AuthMethodSelector } from './AuthMethodSelector';
import { EnhancedPhoneInput } from './EnhancedPhoneInput';
import { EnhancedEmailInput } from './EnhancedEmailInput';
import { OTPInput } from './OTPInput';
import { EnhancedRoleSelector } from './EnhancedRoleSelector';
import { ProgressStepper } from './ProgressStepper';
import { Loader2 } from 'lucide-react';

type AuthStep = 'method' | 'phone' | 'email' | 'otp' | 'email-sent' | 'role' | 'profile';
type AuthMethod = 'email' | 'phone' | null;

export function EnhancedAuthFlow() {
  const [currentStep, setCurrentStep] = useState<AuthStep>('method');
  const [authMethod, setAuthMethod] = useState<AuthMethod>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, refreshProfile } = useAuth();

  const getStepNumber = (): number => {
    const steps: Record<AuthStep, number> = {
      method: 1,
      phone: 2,
      email: 2,
      otp: 3,
      'email-sent': 3,
      role: 4,
      profile: 5,
    };
    return steps[currentStep];
  };

  const getTotalSteps = (): number => {
    return authMethod === 'email' ? 4 : 5;
  };

  const handleSelectMethod = (method: 'email' | 'phone') => {
    setAuthMethod(method);
    setCurrentStep(method);
  };

  const handlePhoneSubmit = async (phone: string) => {
    setLoading(true);
    setPhoneNumber(phone);
    
    try {
      // TEMPORARY: Add testing bypass for demo purposes
      if (phone.includes('555') || phone.includes('test')) {
        toast.success('Demo mode - SMS simulation!', {
          description: `Testing OTP features for ${phone}`,
        });
        setCurrentStep('otp');
        return;
      }

      const { error } = await supabase.auth.signInWithOtp({
        phone,
      });

      if (error) throw error;

      toast.success('Code sent!', {
        description: `Check your phone at ${phone}`,
      });
      setCurrentStep('otp');
    } catch (error: any) {
      console.error('Phone OTP error:', error);
      toast.error('Failed to send SMS', {
        description: error.message || 'Please try again or use email instead',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (emailAddress: string) => {
    setLoading(true);
    setEmail(emailAddress);

    try {
      // TEMPORARY: Add testing bypass for demo purposes
      if (emailAddress.toLowerCase().includes('test') || emailAddress.toLowerCase().includes('demo')) {
        toast.success('Demo mode activated!', {
          description: `Testing UX features for ${emailAddress}`,
        });
        setCurrentStep('role');
        return;
      }

      // Use magic link authentication (modern Supabase approach)
      const { error } = await supabase.auth.signInWithOtp({
        email: emailAddress,
        options: {
          emailRedirectTo: `${window.location.origin}`,
          shouldCreateUser: true,
        },
      });

      if (error) throw error;

      toast.success('Magic link sent!', {
        description: `Check your inbox at ${emailAddress}`,
      });
      setCurrentStep('email-sent');
    } catch (error: any) {
      console.error('Magic Link error:', error);
      toast.error('Failed to send magic link', {
        description: error.message || 'Please check your email and try again',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOTPComplete = async (otp: string) => {
    setLoading(true);

    try {
      // TEMPORARY: Add testing bypass for demo purposes
      if (otp === '123456' || otp === '000000' || phoneNumber.includes('555')) {
        toast.success('Demo mode - OTP verified!', {
          description: 'Testing role selection...',
        });
        setCurrentStep('role');
        return;
      }

      const { error } = await supabase.auth.verifyOtp({
        phone: phoneNumber,
        token: otp,
        type: 'sms',
      });

      if (error) throw error;

      toast.success('Phone verified!', {
        description: 'Setting up your account...',
      });
      
      // Check if user has profile
      await refreshProfile();
      setCurrentStep('role');
    } catch (error: any) {
      console.error('OTP verification error:', error);
      
      if (error.message?.includes('expired')) {
        toast.error('Code expired', {
          description: 'Please request a new code',
        });
      } else if (error.message?.includes('invalid')) {
        toast.error('Invalid code', {
          description: 'Please check the code and try again',
        });
      } else {
        toast.error('Verification failed', {
          description: error.message || 'Please try again',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (authMethod === 'phone' && phoneNumber) {
      await handlePhoneSubmit(phoneNumber);
    }
  };

  const handleRoleSelect = async (role: 'customer' | 'rider') => {
    if (!user) return;
    
    setLoading(true);

    try {
      const { error } = await supabase.from('profiles').insert({
        id: user.id,
        role,
        display_name: email || phoneNumber || 'User',
        phone: phoneNumber || null,
      });

      if (error) throw error;

      await refreshProfile();
      
      toast.success('Welcome to FastDrop!', {
        description: `You're all set as a ${role}`,
      });
    } catch (error: any) {
      console.error('Profile creation error:', error);
      toast.error('Failed to create profile', {
        description: error.message || 'Please try again',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (currentStep === 'phone' || currentStep === 'email') {
      setCurrentStep('method');
      setAuthMethod(null);
    } else if (currentStep === 'otp') {
      setCurrentStep('phone');
    } else if (currentStep === 'email-sent') {
      setCurrentStep('email');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-block bg-gradient-to-br from-blue-600 to-purple-600 text-white w-16 h-16 rounded-2xl flex items-center justify-center font-bold text-2xl shadow-xl mb-4">
            FD
          </div>
          <h1 className="text-3xl font-bold text-gray-900">FastDrop</h1>
          <p className="text-gray-600 mt-1">Fast food delivery made fun</p>
        </div>

        {/* Progress Stepper */}
        {currentStep !== 'method' && (
          <ProgressStepper
            currentStep={currentStep}
            totalSteps={getTotalSteps()}
            currentStepNumber={getStepNumber()}
          />
        )}

        {/* Main Content Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 md:p-10">
          {currentStep === 'method' && (
            <AuthMethodSelector onSelectMethod={handleSelectMethod} />
          )}

          {currentStep === 'phone' && (
            <EnhancedPhoneInput
              onSubmit={handlePhoneSubmit}
              onBack={handleBack}
              loading={loading}
            />
          )}

          {currentStep === 'email' && (
            <EnhancedEmailInput
              onSubmit={handleEmailSubmit}
              onBack={handleBack}
              loading={loading}
            />
          )}

          {currentStep === 'otp' && (
            <OTPInput
              onComplete={handleOTPComplete}
              onResend={handleResendOTP}
              onBack={handleBack}
              loading={loading}
              phoneNumber={phoneNumber}
            />
          )}

          {currentStep === 'email-sent' && (
            <div className="text-center space-y-6 py-8">
              <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-in zoom-in">
                <svg className="w-10 h-10 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Check your email</h2>
              <p className="text-gray-600 max-w-md mx-auto">
                We sent a magic link to <strong>{email}</strong>. Click it to sign in instantly!
              </p>
              <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 max-w-md mx-auto">
                <p className="text-sm text-purple-900">
                  <strong>Tip:</strong> Check your spam folder if you don't see the email within a minute.
                </p>
              </div>
              <button
                onClick={handleBack}
                className="text-purple-600 hover:text-purple-700 font-medium hover:underline"
              >
                Use a different email
              </button>
            </div>
          )}

          {currentStep === 'role' && (
            <EnhancedRoleSelector
              onSelectRole={handleRoleSelect}
              loading={loading}
            />
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-sm text-gray-600">
          <p>By continuing, you agree to FastDrop's Terms & Privacy Policy</p>
        </div>
      </div>
    </div>
  );
}
