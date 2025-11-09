import { ArrowLeft, ArrowRight } from 'lucide-react';

type AuthStep = 'method' | 'phone' | 'email' | 'otp' | 'email-sent' | 'role' | 'profile';

interface ProgressStepperProps {
  currentStep: AuthStep;
  totalSteps: number;
  currentStepNumber: number;
}

export function ProgressStepper({ currentStep, totalSteps, currentStepNumber }: ProgressStepperProps) {
  const stepNames: Record<AuthStep, string> = {
    method: 'Sign In Method',
    phone: 'Phone Number',
    email: 'Email Address',
    otp: 'Verify Code',
    'email-sent': 'Check Your Email',
    role: 'Choose Role',
    profile: 'Complete Profile',
  };

  return (
    <div className="w-full max-w-md mx-auto mb-8">
      {/* Progress bar */}
      <div className="relative">
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-500 ease-out"
            style={{ width: `${(currentStepNumber / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      {/* Step indicator */}
      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-gray-600 font-medium">
          Step {currentStepNumber} of {totalSteps}
        </span>
        <span className="text-blue-600 font-semibold">{stepNames[currentStep]}</span>
      </div>
    </div>
  );
}

interface StepWrapperProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  showBack?: boolean;
}

export function StepWrapper({ children, title, subtitle, onBack, showBack = false }: StepWrapperProps) {
  return (
    <div className="w-full max-w-md mx-auto">
      {showBack && onBack && (
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Back</span>
        </button>
      )}

      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">{title}</h2>
        {subtitle && <p className="text-gray-600">{subtitle}</p>}
      </div>

      <div className="space-y-6">{children}</div>
    </div>
  );
}
