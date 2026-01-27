import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import {
  getProfile,
  updateProfile,
  getPreferences,
  updatePreferences,
  type Profile,
  type UserPreferences
} from '@/lib/supabase';
import {
  ArrowLeft,
  User,
  Volume2,
  Bell,
  Save,
  Loader2,
  CheckCircle
} from 'lucide-react';

export default function Settings() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [profile, setProfile] = useState<Partial<Profile>>({
    display_name: '',
    birth_date: '',
    birth_time: '',
    birth_location: '',
  });

  const [preferences, setPreferences] = useState<Partial<UserPreferences>>({
    audio_enabled: true,
    default_volume: 0.5,
    email_notifications: true,
  });

  useEffect(() => {
    if (user) {
      loadUserData();
    }
  }, [user]);

  const loadUserData = async () => {
    if (!user) return;
    setLoading(true);

    const [profileData, prefsData] = await Promise.all([
      getProfile(user.id),
      getPreferences(user.id),
    ]);

    if (profileData) {
      setProfile({
        display_name: profileData.display_name || '',
        birth_date: profileData.birth_date || '',
        birth_time: profileData.birth_time || '',
        birth_location: profileData.birth_location || '',
      });
    }

    if (prefsData) {
      setPreferences({
        audio_enabled: prefsData.audio_enabled ?? true,
        default_volume: prefsData.default_volume ?? 0.5,
        email_notifications: prefsData.email_notifications ?? true,
      });
    }

    setLoading(false);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);

    await Promise.all([
      updateProfile(user.id, profile),
      updatePreferences(user.id, preferences),
    ]);

    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-deep-space flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-neon-gold animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-deep-space text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-deep-space/80 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-gray-400 hover:text-white transition">
            <ArrowLeft className="w-5 h-5" />
            Dashboard
          </Link>
          <h1 className="font-display font-bold gradient-text">Settings</h1>
          <div className="w-20" />
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Profile Section */}
          <div className="glass-card p-8">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <User className="w-5 h-5 text-neon-gold" />
              Profile
            </h2>

            <div className="space-y-6">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="mt-2 opacity-60"
                />
              </div>

              <div>
                <Label htmlFor="display_name">Display Name</Label>
                <Input
                  id="display_name"
                  type="text"
                  value={profile.display_name || ''}
                  onChange={(e) => setProfile({ ...profile, display_name: e.target.value })}
                  placeholder="Your name"
                  className="mt-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="birth_date">Birth Date</Label>
                  <Input
                    id="birth_date"
                    type="date"
                    value={profile.birth_date || ''}
                    onChange={(e) => setProfile({ ...profile, birth_date: e.target.value })}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="birth_time">Birth Time</Label>
                  <Input
                    id="birth_time"
                    type="time"
                    value={profile.birth_time || ''}
                    onChange={(e) => setProfile({ ...profile, birth_time: e.target.value })}
                    className="mt-2"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="birth_location">Birth Location</Label>
                <Input
                  id="birth_location"
                  type="text"
                  value={profile.birth_location || ''}
                  onChange={(e) => setProfile({ ...profile, birth_location: e.target.value })}
                  placeholder="City, Country"
                  className="mt-2"
                />
              </div>
            </div>
          </div>

          {/* Audio Section */}
          <div className="glass-card p-8">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-neon-gold" />
              Audio
            </h2>

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Enable Audio</p>
                  <p className="text-sm text-gray-400">Play cosmic sounds in the app</p>
                </div>
                <button
                  onClick={() => setPreferences({ ...preferences, audio_enabled: !preferences.audio_enabled })}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    preferences.audio_enabled ? 'bg-neon-gold' : 'bg-white/20'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      preferences.audio_enabled ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              <div>
                <Label>Default Volume</Label>
                <div className="flex items-center gap-4 mt-2">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={preferences.default_volume || 0.5}
                    onChange={(e) => setPreferences({ ...preferences, default_volume: parseFloat(e.target.value) })}
                    className="flex-1 h-2 bg-white/10 rounded-full appearance-none cursor-pointer"
                  />
                  <span className="text-sm text-gray-400 w-12">
                    {Math.round((preferences.default_volume || 0.5) * 100)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Notifications Section */}
          <div className="glass-card p-8">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Bell className="w-5 h-5 text-neon-gold" />
              Notifications
            </h2>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Email Notifications</p>
                <p className="text-sm text-gray-400">Receive updates and news</p>
              </div>
              <button
                onClick={() => setPreferences({ ...preferences, email_notifications: !preferences.email_notifications })}
                className={`w-12 h-6 rounded-full transition-colors ${
                  preferences.email_notifications ? 'bg-neon-gold' : 'bg-white/20'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    preferences.email_notifications ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex gap-4">
            <Button
              variant="gold"
              onClick={handleSave}
              disabled={saving}
              className="flex-1"
            >
              {saving ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : saved ? (
                <>
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Saved!
                </>
              ) : (
                <>
                  <Save className="w-5 h-5 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </div>

          {/* Sign Out */}
          <div className="pt-8 border-t border-white/10">
            <Button
              variant="destructive"
              onClick={handleSignOut}
              className="w-full"
            >
              Sign Out
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
