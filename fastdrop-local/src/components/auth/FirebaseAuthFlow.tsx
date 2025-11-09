import { useState } from 'react';
import { ConfirmationResult } from 'firebase/auth';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner';
import { AuthMethodSelector } from './AuthMethodSelector';
import { EnhancedPhoneInput } from './EnhancedPhoneInput';
import { EnhancedEmailInput } from './EnhancedEmailInput';
import { OTPInput } from './OTPInput';
import { EnhancedRoleSelector } from './FirebaseRoleSelector';
import { ProgressStepper } from './ProgressStepper';

type AuthStep = 'welcome' | 'method' | 'phone' | 'email' | 'otp' | 'email-sent' | 'role' | 'profile';
type AuthMethod = 'email' | 'phone' | null;
type AuthMode = 'signin' | 'signup' | null;

export function EnhancedAuthFlow() {
  const [currentStep, setCurrentStep] = useState<AuthStep>('welcome');
  const [authMode, setAuthMode] = useState<AuthMode>(null);
  const [authMethod, setAuthMethod] = useState<AuthMethod>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const { user, sendEmailOTP, sendPhoneOTP, verifyPhoneOTP, createProfile } = useAuth();

  const getStepNumber = (): number => {
    const steps: Record<AuthStep, number> = {
      welcome: 1,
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

  const handleWelcomeChoice = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setCurrentStep('method');
  };

  const handleSelectMethod = (method: 'email' | 'phone') => {
    setAuthMethod(method);
    setCurrentStep(method);
  };

  const handlePhoneSubmit = async (phone: string) => {
    setLoading(true);
    setPhoneNumber(phone);
    
    try {
      // Format phone number to E.164 format
      const formattedPhone = phone.startsWith('+') ? phone : `+1${phone.replace(/\D/g, '')}`;
      
      const result = await sendPhoneOTP(formattedPhone);
      setConfirmationResult(result);

      toast.success('Code sent!', {
        description: `Check your phone at ${phone}`,
      });
      setCurrentStep('otp');
    } catch (error: any) {
      console.error('Phone OTP error:', error);
      
      if (error.code === 'auth/invalid-phone-number') {
        toast.error('Invalid phone number', {
          description: 'Please enter a valid phone number',
        });
      } else if (error.code === 'auth/too-many-requests') {
        toast.error('Too many attempts', {
          description: 'Please try again later or use email instead',
        });
      } else {
        toast.error('Failed to send SMS', {
          description: error.message || 'Please try again or use email instead',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (emailAddress: string) => {
    setLoading(true);
    setEmail(emailAddress);

    try {
      await sendEmailOTP(emailAddress);

      toast.success('Magic link sent!', {
        description: `Check your inbox at ${emailAddress}`,
      });
      setCurrentStep('email-sent');
    } catch (error: any) {
      console.error('Email OTP error:', error);
      
      if (error.code === 'auth/invalid-email') {
        toast.error('Invalid email', {
          description: 'Please enter a valid email address',
        });
      } else if (error.code === 'auth/too-many-requests') {
        toast.error('Too many attempts', {
          description: 'Please try again later',
        });
      } else {
        toast.error('Failed to send magic link', {
          description: error.message || 'Please check your email and try again',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOTPComplete = async (otp: string) => {
    if (!confirmationResult) {
      toast.error('Session expired', {
        description: 'Please request a new code',
      });
      return;
    }

    setLoading(true);

    try {
      await verifyPhoneOTP(confirmationResult, otp);

      toast.success('Phone verified!', {
        description: 'Setting up your account...',
      });
      
      // After successful verification, check if profile exists
      // If user exists (sign-in), they'll be redirected automatically
      // If new user (sign-up), show role selection
      setCurrentStep('role');
    } catch (error: any) {
      console.error('OTP verification error:', error);
      
      if (error.code === 'auth/invalid-verification-code') {
        toast.error('Invalid code', {
          description: 'Please check the code and try again',
        });
      } else if (error.code === 'auth/code-expired') {
        toast.error('Code expired', {
          description: 'Please request a new code',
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
    } else if (authMethod === 'email' && email) {
      await handleEmailSubmit(email);
    }
  };

  const handleRoleSelect = async (role: 'customer' | 'rider', vehicleType?: 'bike' | 'scooter' | 'car') => {
    if (!user) {
      toast.error('Authentication required', {
        description: 'Please sign in first',
      });
      return;
    }
    
    setLoading(true);

    try {
      await createProfile({
        displayName: email || phoneNumber || 'User',
        role,
        vehicle: role === 'rider' ? vehicleType : null,
      });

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
    if (currentStep === 'method') {
      setCurrentStep('welcome');
      setAuthMode(null);
    } else if (currentStep === 'phone' || currentStep === 'email') {
      setCurrentStep('method');
      setAuthMethod(null);
    } else if (currentStep === 'otp') {
      setCurrentStep('phone');
    } else if (currentStep === 'email-sent') {
      setCurrentStep('email');
    }
  };

  return (
    <>
      {/* Hidden recaptcha container */}
      <div id="recaptcha-container"></div>
      
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-block bg-gradient-to-br from-blue-600 to-purple-600 text-white w-16 h-16 rounded-2xl flex items-center justify-center font-bold text-2xl shadow-xl mb-4">
              FD
            </div>
            <h1 className="text-3xl font-bold text-gray-900">FastDrop</h1>
            <p className="text-gray-600 mt-1">Experience delivery like never before</p>
          </div>

          {/* Progress Stepper */}
          {currentStep !== 'welcome' && currentStep !== 'method' && (
            <ProgressStepper
              currentStep={currentStep}
              totalSteps={getTotalSteps()}
              currentStepNumber={getStepNumber()}
            />
          )}

          {/* Main Content Card */}
          <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 md:p-10">
            {currentStep === 'welcome' && (
              <div className="text-center space-y-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to FastDrop</h2>
                <p className="text-gray-600 mb-8">Get started in seconds</p>
                
                <div className="space-y-4">
                  <button
                    onClick={() => handleWelcomeChoice('signin')}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-6 rounded-2xl font-semibold hover:shadow-lg transition-all transform hover:scale-105 active:scale-95"
                  >
                    Sign In
                  </button>
                  
                  <button
                    onClick={() => handleWelcomeChoice('signup')}
                    className="w-full bg-white border-2 border-gray-200 text-gray-900 py-4 px-6 rounded-2xl font-semibold hover:border-purple-400 hover:shadow-lg transition-all transform hover:scale-105 active:scale-95"
                  >
                    Sign Up
                  </button>
                </div>

                <p className="text-sm text-gray-500 mt-8">
                  {authMode === 'signin' ? 'Don\'t have an account?' : 'Already have an account?'}
                  {' '}
                  <button
                    onClick={() => handleWelcomeChoice(authMode === 'signin' ? 'signup' : 'signin')}
                    className="text-purple-600 hover:text-purple-700 font-medium hover:underline"
                  >
                    {authMode === 'signin' ? 'Sign up' : 'Sign in'}
                  </button>
                </p>
              </div>
            )}

            {currentStep === 'method' && (
              <div>
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {authMode === 'signin' ? 'Sign In' : 'Create Account'}
                  </h2>
                  <p className="text-gray-600">
                    {authMode === 'signin' 
                      ? 'Choose how you\'d like to sign in' 
                      : 'Choose your preferred authentication method'}
                  </p>
                </div>
                <AuthMethodSelector onSelectMethod={handleSelectMethod} />
                <button
                  onClick={handleBack}
                  className="w-full mt-4 text-gray-600 hover:text-gray-800 font-medium hover:underline"
                >
                  Back
                </button>
              </div>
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
    </>
  );
}
