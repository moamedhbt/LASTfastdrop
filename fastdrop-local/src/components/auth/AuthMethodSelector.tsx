import { Mail, Phone } from 'lucide-react';
import { StepWrapper } from './ProgressStepper';

interface AuthMethodSelectorProps {
  onSelectMethod: (method: 'email' | 'phone') => void;
}

export function AuthMethodSelector({ onSelectMethod }: AuthMethodSelectorProps) {
  return (
    <StepWrapper
      title="Welcome to FastDrop!"
      subtitle="Choose how you'd like to sign in"
    >
      <div className="grid grid-cols-1 gap-4">
        <button
          onClick={() => onSelectMethod('phone')}
          className="group relative bg-white border-2 border-gray-200 hover:border-blue-500 rounded-2xl p-6 transition-all transform hover:scale-[1.02] hover:shadow-lg"
        >
          <div className="flex items-center gap-4">
            <div className="bg-blue-100 group-hover:bg-blue-500 text-blue-600 group-hover:text-white w-14 h-14 rounded-xl flex items-center justify-center transition-colors">
              <Phone className="w-7 h-7" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                Continue with Phone
              </h3>
              <p className="text-sm text-gray-600">
                Get a verification code via SMS
              </p>
            </div>
          </div>
          <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
          </div>
        </button>

        <button
          onClick={() => onSelectMethod('email')}
          className="group relative bg-white border-2 border-gray-200 hover:border-purple-500 rounded-2xl p-6 transition-all transform hover:scale-[1.02] hover:shadow-lg"
        >
          <div className="flex items-center gap-4">
            <div className="bg-purple-100 group-hover:bg-purple-500 text-purple-600 group-hover:text-white w-14 h-14 rounded-xl flex items-center justify-center transition-colors">
              <Mail className="w-7 h-7" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                Continue with Email
              </h3>
              <p className="text-sm text-gray-600">
                Get a magic link in your inbox
              </p>
            </div>
          </div>
          <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
          </div>
        </button>
      </div>

      <div className="mt-8 text-center">
        <p className="text-sm text-gray-500">
          By continuing, you agree to FastDrop's Terms of Service
        </p>
      </div>
    </StepWrapper>
  );
}
