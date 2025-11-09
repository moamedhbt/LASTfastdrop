import { supabase, Profile } from './supabase';
import { User } from '@supabase/supabase-js';

export class SupabaseProfileService {
  
  // Get user profile by Firebase UID
  async getProfile(uid: string): Promise<Profile | null> {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', uid)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null; // No profile found
      }
      throw new Error(`Failed to fetch profile: ${error.message}`);
    }

    return profile;
  }

  // Create new user profile
  async createProfile(user: User, data: Partial<Profile>): Promise<Profile> {
    const profileData = {
      id: user.id,
      role: data.role || 'customer',
      display_name: data.display_name || user.email || user.phone || 'User',
      phone: data.phone || null,
      vehicle: data.vehicle || null,
    };

    const { data: profile, error } = await supabase
      .from('profiles')
      .insert([profileData])
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create profile: ${error.message}`);
    }

    return profile;
  }

  // Update user profile
  async updateProfile(uid: string, updates: Partial<Profile>): Promise<Profile> {
    const { data: profile, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', uid)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update profile: ${error.message}`);
    }

    return profile;
  }

  // Check if user profile exists
  async profileExists(uid: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', uid)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return false; // No profile found
      }
      throw new Error(`Failed to check profile existence: ${error.message}`);
    }

    return !!data;
  }

  // Get or create profile for authenticated user
  async getOrCreateProfile(user: User, data?: Partial<Profile>): Promise<Profile> {
    let profile = await this.getProfile(user.id);
    
    if (!profile) {
      profile = await this.createProfile(user, data);
    }
    
    return profile;
  }
}

// Create singleton instance
export const supabaseProfileService = new SupabaseProfileService();