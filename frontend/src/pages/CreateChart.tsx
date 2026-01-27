import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getFullAnalysis, type FullAnalysisResult } from '@/lib/api-client';
import {
  ArrowLeft,
  Loader2,
  MapPin,
  Calendar,
  Clock,
  Sparkles,
  AlertCircle
} from 'lucide-react';

interface LocationResult {
  display_name: string;
  lat: string;
  lon: string;
}

export default function CreateChart() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locationSearch, setLocationSearch] = useState('');
  const [locationResults, setLocationResults] = useState<LocationResult[]>([]);
  const [searchingLocation, setSearchingLocation] = useState(false);

  const [formData, setFormData] = useState({
    date: '',
    time: '',
    location: '',
    latitude: 0,
    longitude: 0,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    chart_name: '',
  });

  const searchLocation = async (query: string) => {
    if (query.length < 3) {
      setLocationResults([]);
      return;
    }

    setSearchingLocation(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`
      );
      const data = await response.json();
      setLocationResults(data);
    } catch {
      console.error('Location search failed');
    } finally {
      setSearchingLocation(false);
    }
  };

  const selectLocation = (result: LocationResult) => {
    setFormData({
      ...formData,
      location: result.display_name,
      latitude: parseFloat(result.lat),
      longitude: parseFloat(result.lon),
    });
    setLocationSearch(result.display_name.split(',')[0]);
    setLocationResults([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result: FullAnalysisResult = await getFullAnalysis({
        date: formData.date,
        time: formData.time,
        latitude: formData.latitude,
        longitude: formData.longitude,
        timezone: formData.timezone,
        chart_name: formData.chart_name || 'my_chart',
      });

      navigate('/results', { state: { result, formData } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate your cosmic melody. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = formData.date && formData.time && formData.latitude !== 0;

  return (
    <div className="min-h-screen bg-deep-space text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-deep-space/80 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-gray-400 hover:text-white transition">
            <ArrowLeft className="w-5 h-5" />
            Back
          </Link>
          <h1 className="font-display font-bold gradient-text">Create Your Melody</h1>
          <div className="w-20" /> {/* Spacer */}
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-center mb-12">
            <h2 className="text-4xl font-display font-bold mb-4">
              Enter Your <span className="gradient-text">Birth Data</span>
            </h2>
            <p className="text-gray-400">
              Your natal chart will be calculated and transformed into a unique musical composition.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Chart Name */}
            <div className="glass-card p-6">
              <Label htmlFor="chart_name" className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-neon-gold" />
                Chart Name (Optional)
              </Label>
              <Input
                id="chart_name"
                type="text"
                placeholder="My Cosmic Melody"
                value={formData.chart_name}
                onChange={(e) => setFormData({ ...formData, chart_name: e.target.value })}
              />
            </div>

            {/* Birth Date */}
            <div className="glass-card p-6">
              <Label htmlFor="date" className="flex items-center gap-2 mb-3">
                <Calendar className="w-4 h-4 text-neon-gold" />
                Birth Date
              </Label>
              <Input
                id="date"
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>

            {/* Birth Time */}
            <div className="glass-card p-6">
              <Label htmlFor="time" className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-neon-gold" />
                Birth Time
              </Label>
              <Input
                id="time"
                type="time"
                required
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
              />
              <p className="text-xs text-gray-500 mt-2">
                Use 24-hour format. If unknown, use 12:00.
              </p>
            </div>

            {/* Birth Location */}
            <div className="glass-card p-6">
              <Label htmlFor="location" className="flex items-center gap-2 mb-3">
                <MapPin className="w-4 h-4 text-neon-gold" />
                Birth Location
              </Label>
              <div className="relative">
                <Input
                  id="location"
                  type="text"
                  placeholder="Search for a city..."
                  value={locationSearch}
                  onChange={(e) => {
                    setLocationSearch(e.target.value);
                    searchLocation(e.target.value);
                  }}
                />
                {searchingLocation && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-gray-400" />
                )}
              </div>

              {/* Location Results */}
              {locationResults.length > 0 && (
                <div className="mt-2 bg-nebula-blue rounded-lg border border-white/10 overflow-hidden">
                  {locationResults.map((result, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => selectLocation(result)}
                      className="w-full text-left px-4 py-3 hover:bg-white/10 transition text-sm border-b border-white/5 last:border-0"
                    >
                      {result.display_name}
                    </button>
                  ))}
                </div>
              )}

              {formData.latitude !== 0 && (
                <p className="text-xs text-neon-gold mt-2">
                  Selected: {formData.location.split(',').slice(0, 2).join(',')}
                </p>
              )}
            </div>

            {/* Timezone */}
            <div className="glass-card p-6">
              <Label htmlFor="timezone" className="flex items-center gap-2 mb-3">
                Timezone
              </Label>
              <Input
                id="timezone"
                type="text"
                value={formData.timezone}
                onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
              />
              <p className="text-xs text-gray-500 mt-2">
                Auto-detected from your browser. Change if birth location was in a different timezone.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-red-200 text-sm">{error}</p>
              </motion.div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              variant="gold"
              size="xl"
              className="w-full"
              disabled={loading || !isFormValid}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Calculating Your Cosmic Melody...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Generate My Melody
                </>
              )}
            </Button>
          </form>
        </motion.div>
      </main>
    </div>
  );
}
