import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User,
  signInWithEmailLink,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth';
import { supabaseProfileService } from '../lib/supabase-profile-service';
import { supabase, Profile } from '../lib/supabase';
import { auth, UserProfile } from '../lib/firebase';

type AuthContextType = {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  sendEmailOTP: (email: string) => Promise<void>;
  verifyEmailOTP: (email: string) => Promise<boolean>;
  sendPhoneOTP: (phoneNumber: string) => Promise<ConfirmationResult>;
  verifyPhoneOTP: (confirmationResult: ConfirmationResult, code: string) => Promise<void>;
  checkUserExists: (identifier: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  createProfile: (data: Partial<Profile>) => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  refreshProfile: () => Promise<void>;
  setupRecaptcha: (containerId: string) => RecaptchaVerifier;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  // Load user and profile on mount
  useEffect(() => {
    setLoading(true);

    // Check if user is signing in with email link
    if (isSignInWithEmailLink(auth, window.location.href)) {
      let email = window.localStorage.getItem('emailForSignIn');
      if (!email) {
        email = window.prompt('Please provide your email for confirmation');
      }
      
      if (email) {
        signInWithEmailLink(auth, email, window.location.href)
          .then(() => {
            window.localStorage.removeItem('emailForSignIn');
            // Clean up URL
            window.history.replaceState({}, document.title, window.location.pathname);
          })
          .catch((error) => {
            console.error('Error signing in with email link:', error);
          });
      }
    }

    // Set up auth state listener
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        await loadProfile(firebaseUser.uid);
      } else {
        setProfile(null);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  async function loadProfile(userId: string) {
    try {
      const profileData = await supabaseProfileService.getProfile(userId);
      setProfile(profileData);
    } catch (error) {
      console.error('Error loading profile:', error);
      setProfile(null);
    }
  }

  async function checkUserExists(identifier: string): Promise<boolean> {
    // For now, we'll check after authentication
    // In a real app, you'd use Firebase Cloud Functions or Admin SDK
    return false;
  }

  function setupRecaptcha(containerId: string): RecaptchaVerifier {
    const recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
      size: 'invisible',
      callback: () => {
        // reCAPTCHA solved
      },
      'expired-callback': () => {
        // Response expired
      }
    });
    
    return recaptchaVerifier;
  }

  async function sendEmailOTP(email: string): Promise<void> {
    const actionCodeSettings = {
      url: window.location.origin,
      handleCodeInApp: true,
    };

    await sendSignInLinkToEmail(auth, email, actionCodeSettings);
    window.localStorage.setItem('emailForSignIn', email);
  }

  async function verifyEmailOTP(email: string): Promise<boolean> {
    if (isSignInWithEmailLink(auth, window.location.href)) {
      try {
        await signInWithEmailLink(auth, email, window.location.href);
        window.localStorage.removeItem('emailForSignIn');
        return true;
      } catch (error) {
        console.error('Error verifying email link:', error);
        return false;
      }
    }
    return false;
  }

  async function sendPhoneOTP(phoneNumber: string): Promise<ConfirmationResult> {
    // Format phone number to E.164 format if not already
    const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+${phoneNumber}`;
    
    const recaptchaVerifier = setupRecaptcha('recaptcha-container');
    const confirmationResult = await signInWithPhoneNumber(auth, formattedPhone, recaptchaVerifier);
    
    return confirmationResult;
  }

  async function verifyPhoneOTP(confirmationResult: ConfirmationResult, code: string): Promise<void> {
    await confirmationResult.confirm(code);
  }

  async function signOut(): Promise<void> {
    await firebaseSignOut(auth);
    setProfile(null);
  }

  async function createProfile(data: Partial<Profile>): Promise<void> {
    if (!user) {
      throw new Error('No user logged in');
    }

    const profileData = await supabaseProfileService.createProfile(user, {
      display_name: data.display_name || user.email || user.phoneNumber || 'User',
      role: data.role || 'customer',
      phone: data.phone || null,
      vehicle: data.vehicle || null,
    });

    setProfile(profileData);
  }

  async function updateProfile(updates: Partial<Profile>): Promise<void> {
    if (!user) {
      throw new Error('No user logged in');
    }

    const updatedProfile = await supabaseProfileService.updateProfile(user.id, updates);
    setProfile(updatedProfile);
  }

  async function refreshProfile(): Promise<void> {
    if (user) {
      await loadProfile(user.uid);
    }
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      profile, 
      loading, 
      sendEmailOTP,
      verifyEmailOTP,
      sendPhoneOTP,
      verifyPhoneOTP,
      checkUserExists,
      signOut, 
      createProfile,
      updateProfile,
      refreshProfile,
      setupRecaptcha,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
