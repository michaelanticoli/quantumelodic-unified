import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  birth_date: string | null;
  birth_time: string | null;
  birth_location: string | null;
  created_at: string;
  updated_at: string;
}

export interface SavedChart {
  id: string;
  user_id: string;
  chart_name: string;
  birth_date: string;
  birth_time: string;
  latitude: number;
  longitude: number;
  timezone: string;
  sun_sign: string;
  moon_sign: string;
  rising_sign: string;
  primary_mode: string;
  tension_index: number;
  dominant_element: string;
  midi_data: string | null;
  created_at: string;
}

export interface UserPreferences {
  id: string;
  user_id: string;
  audio_enabled: boolean;
  default_volume: number;
  email_notifications: boolean;
  created_at: string;
  updated_at: string;
}

// Database helper functions
export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    console.error('Error fetching profile:', error);
    return null;
  }
  return data;
}

export async function updateProfile(
  userId: string,
  updates: Partial<Profile>
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();

  if (error) {
    console.error('Error updating profile:', error);
    return null;
  }
  return data;
}

export async function getSavedCharts(userId: string): Promise<SavedChart[]> {
  const { data, error } = await supabase
    .from('saved_charts')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching saved charts:', error);
    return [];
  }
  return data || [];
}

export async function saveChart(chart: Omit<SavedChart, 'id' | 'created_at'>): Promise<SavedChart | null> {
  const { data, error } = await supabase
    .from('saved_charts')
    .insert(chart)
    .select()
    .single();

  if (error) {
    console.error('Error saving chart:', error);
    return null;
  }
  return data;
}

export async function deleteChart(chartId: string): Promise<boolean> {
  const { error } = await supabase
    .from('saved_charts')
    .delete()
    .eq('id', chartId);

  if (error) {
    console.error('Error deleting chart:', error);
    return false;
  }
  return true;
}

export async function getPreferences(userId: string): Promise<UserPreferences | null> {
  const { data, error } = await supabase
    .from('user_preferences')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching preferences:', error);
    return null;
  }
  return data;
}

export async function updatePreferences(
  userId: string,
  updates: Partial<UserPreferences>
): Promise<UserPreferences | null> {
  const { data, error } = await supabase
    .from('user_preferences')
    .upsert({
      user_id: userId,
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    console.error('Error updating preferences:', error);
    return null;
  }
  return data;
}
