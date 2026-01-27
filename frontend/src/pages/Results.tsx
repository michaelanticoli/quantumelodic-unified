import { useLocation, Link, Navigate } from 'react-router-dom';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { downloadMidi, type FullAnalysisResult } from '@/lib/api-client';
import { useCosmicAudio } from '@/hooks/useCosmicAudio';
import { useAuth } from '@/contexts/AuthContext';
import { saveChart } from '@/lib/supabase';
import {
  ArrowLeft,
  Play,
  Pause,
  Download,
  Share2,
  Copy,
  Check,
  Sun,
  Moon,
  Sparkles,
  Music,
  Volume2,
  Save,
  Loader2
} from 'lucide-react';

const ELEMENT_COLORS: Record<string, string> = {
  Fire: 'text-orange-400',
  Earth: 'text-green-400',
  Air: 'text-blue-400',
  Water: 'text-cyan-400',
};

const WAVEFORM_LABELS: Record<string, string> = {
  sine: 'Smooth & Flowing',
  sawtooth: 'Bright & Bold',
  square: 'Solid & Grounded',
  triangle: 'Light & Airy',
};

export default function Results() {
  const location = useLocation();
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Redirect if no result data
  if (!location.state?.result) {
    return <Navigate to="/create" replace />;
  }

  const { result, formData } = location.state as {
    result: FullAnalysisResult;
    formData: {
      date: string;
      time: string;
      latitude: number;
      longitude: number;
      timezone: string;
      chart_name: string;
    };
  };

  const { chart, harmonic_analysis: analysis, midi, ai_prompts: prompts } = result;

  const {
    isPlaying,
    volume,
    toggle,
    setVolume,
  } = useCosmicAudio({
    waveform: analysis.waveform as OscillatorType,
    tempo: analysis.recommended_tempo,
    element: analysis.dominant_element,
  });

  const handleDownloadMidi = () => {
    downloadMidi(midi.data, midi.filename);
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(prompts.suno);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveChart = async () => {
    if (!user) return;

    setSaving(true);
    try {
      await saveChart({
        user_id: user.id,
        chart_name: formData.chart_name || 'My Chart',
        birth_date: formData.date,
        birth_time: formData.time,
        latitude: formData.latitude,
        longitude: formData.longitude,
        timezone: formData.timezone,
        sun_sign: chart.sun_sign,
        moon_sign: chart.moon_sign,
        rising_sign: chart.rising_sign,
        primary_mode: analysis.primary_mode,
        tension_index: analysis.tension_index,
        dominant_element: analysis.dominant_element,
        midi_data: midi.data,
      });
      setSaved(true);
    } catch (error) {
      console.error('Failed to save chart:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-deep-space text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-deep-space/80 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/create" className="flex items-center gap-2 text-gray-400 hover:text-white transition">
            <ArrowLeft className="w-5 h-5" />
            New Chart
          </Link>
          <h1 className="font-display font-bold gradient-text">Your Cosmic Melody</h1>
          <div className="flex gap-2">
            {user && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleSaveChart}
                disabled={saving || saved}
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : saved ? (
                  <>
                    <Check className="w-4 h-4 mr-1" />
                    Saved
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-1" />
                    Save
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Left Column - Chart Info */}
          <div className="space-y-8">
            {/* Big Signs Display */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-8"
            >
              <h2 className="text-2xl font-display font-bold mb-6 gradient-text">
                Your Natal Chart
              </h2>

              <div className="grid grid-cols-3 gap-6">
                <div className="text-center">
                  <Sun className="w-8 h-8 text-neon-gold mx-auto mb-2" />
                  <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Sun</p>
                  <p className="text-xl font-bold">{chart.sun_sign}</p>
                </div>
                <div className="text-center">
                  <Moon className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Moon</p>
                  <p className="text-xl font-bold">{chart.moon_sign}</p>
                </div>
                <div className="text-center">
                  <Sparkles className="w-8 h-8 text-cosmic-purple mx-auto mb-2" />
                  <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Rising</p>
                  <p className="text-xl font-bold">{chart.rising_sign}</p>
                </div>
              </div>
            </motion.div>

            {/* Harmonic Analysis */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-8"
            >
              <h2 className="text-2xl font-display font-bold mb-6">
                <span className="gradient-text">Harmonic</span> Analysis
              </h2>

              <div className="space-y-6">
                {/* Primary Mode */}
                <div>
                  <p className="text-sm text-gray-400 mb-1">Primary Mode</p>
                  <p className="text-2xl font-bold text-neon-gold">{analysis.primary_mode}</p>
                </div>

                {/* Dominant Element */}
                <div>
                  <p className="text-sm text-gray-400 mb-1">Dominant Element</p>
                  <p className={`text-xl font-bold ${ELEMENT_COLORS[analysis.dominant_element]}`}>
                    {analysis.dominant_element}
                  </p>
                </div>

                {/* Tension Index */}
                <div>
                  <p className="text-sm text-gray-400 mb-2">Harmonic Tension</p>
                  <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${analysis.tension_index}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className="h-full bg-gradient-to-r from-neon-gold to-orange-500"
                    />
                  </div>
                  <p className="text-sm text-gray-400 mt-1">{analysis.tension_index}/100</p>
                </div>

                {/* Sound Characteristics */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-400 mb-1">Tempo</p>
                    <p className="font-bold">{analysis.recommended_tempo} BPM</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400 mb-1">Character</p>
                    <p className="font-bold">{WAVEFORM_LABELS[analysis.waveform] || analysis.waveform}</p>
                  </div>
                </div>

                {/* Timbres */}
                <div>
                  <p className="text-sm text-gray-400 mb-2">Recommended Timbres</p>
                  <div className="flex flex-wrap gap-2">
                    {analysis.timbres.map((timbre, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 rounded-full bg-white/10 text-sm"
                      >
                        {timbre}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column - Audio & Downloads */}
          <div className="space-y-8">
            {/* Audio Player */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-8"
            >
              <h2 className="text-2xl font-display font-bold mb-6">
                <span className="gradient-text">Play</span> Your Melody
              </h2>

              {/* Play Button */}
              <div className="flex flex-col items-center">
                <button
                  onClick={toggle}
                  className={`w-32 h-32 rounded-full flex items-center justify-center transition-all ${
                    isPlaying
                      ? 'bg-neon-gold text-black glow-gold'
                      : 'bg-white/10 hover:bg-white/20'
                  }`}
                >
                  {isPlaying ? (
                    <Pause className="w-12 h-12" />
                  ) : (
                    <Play className="w-12 h-12 ml-2" />
                  )}
                </button>

                <p className="text-gray-400 mt-4 text-sm">
                  {isPlaying ? 'Playing cosmic ambient drone...' : 'Click to hear your cosmic sound'}
                </p>

                {/* Volume Control */}
                <div className="flex items-center gap-3 mt-6 w-full max-w-xs">
                  <Volume2 className="w-5 h-5 text-gray-400" />
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    className="flex-1 h-2 bg-white/10 rounded-full appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </motion.div>

            {/* Download Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-8"
            >
              <h2 className="text-2xl font-display font-bold mb-6">
                <span className="gradient-text">Download</span> & Share
              </h2>

              <div className="space-y-4">
                {/* MIDI Download */}
                <Button
                  variant="gold"
                  className="w-full justify-start"
                  onClick={handleDownloadMidi}
                >
                  <Download className="w-5 h-5 mr-3" />
                  Download MIDI File
                </Button>

                {/* AI Prompt */}
                <div className="relative">
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={handleCopyPrompt}
                  >
                    {copied ? (
                      <>
                        <Check className="w-5 h-5 mr-3 text-green-400" />
                        Copied to Clipboard!
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5 mr-3" />
                        Copy Suno AI Prompt
                      </>
                    )}
                  </Button>
                </div>

                {/* Share */}
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => {
                    // TODO: Implement sharing
                    alert('Share feature coming soon!');
                  }}
                >
                  <Share2 className="w-5 h-5 mr-3" />
                  Share Your Results
                </Button>
              </div>
            </motion.div>

            {/* AI Prompt Preview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-card p-8"
            >
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Music className="w-5 h-5 text-neon-gold" />
                Suno AI Prompt
              </h3>
              <pre className="text-sm text-gray-400 whitespace-pre-wrap bg-black/30 rounded-lg p-4 max-h-48 overflow-y-auto">
                {prompts.suno}
              </pre>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
