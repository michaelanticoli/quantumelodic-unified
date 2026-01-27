import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { getSavedCharts, deleteChart, type SavedChart } from '@/lib/supabase';
import { downloadMidi } from '@/lib/api-client';
import {
  Plus,
  Settings,
  LogOut,
  Loader2,
  Trash2,
  Download,
  Music,
  Sun,
  Moon,
  Sparkles,
  Calendar
} from 'lucide-react';
import { format } from 'date-fns';

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [charts, setCharts] = useState<SavedChart[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadCharts();
    }
  }, [user]);

  const loadCharts = async () => {
    if (!user) return;
    setLoading(true);
    const data = await getSavedCharts(user.id);
    setCharts(data);
    setLoading(false);
  };

  const handleDelete = async (chartId: string) => {
    if (!confirm('Are you sure you want to delete this chart?')) return;

    setDeleting(chartId);
    const success = await deleteChart(chartId);
    if (success) {
      setCharts(charts.filter((c) => c.id !== chartId));
    }
    setDeleting(null);
  };

  const handleDownload = (chart: SavedChart) => {
    if (chart.midi_data) {
      downloadMidi(chart.midi_data, `${chart.chart_name}.mid`);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const ELEMENT_COLORS: Record<string, string> = {
    Fire: 'border-l-orange-500',
    Earth: 'border-l-green-500',
    Air: 'border-l-blue-400',
    Water: 'border-l-cyan-400',
  };

  return (
    <div className="min-h-screen bg-deep-space text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-deep-space/80 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="font-display font-bold gradient-text text-xl">
            Quantumelodic
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/settings">
              <Button variant="ghost" size="sm">
                <Settings className="w-4 h-4" />
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl font-display font-bold mb-2">
            Welcome back{user?.email ? `, ${user.email.split('@')[0]}` : ''}
          </h1>
          <p className="text-gray-400">
            Manage your cosmic melodies and create new ones.
          </p>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          <Link to="/create">
            <Button variant="gold" size="lg" className="gap-2">
              <Plus className="w-5 h-5" />
              Create New Chart
            </Button>
          </Link>
        </motion.div>

        {/* Saved Charts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-2xl font-display font-bold mb-6">
            Your <span className="gradient-text">Saved Charts</span>
          </h2>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-neon-gold" />
            </div>
          ) : charts.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <Music className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">No saved charts yet</h3>
              <p className="text-gray-400 mb-6">
                Create your first cosmic melody to see it here.
              </p>
              <Link to="/create">
                <Button variant="gold">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Chart
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {charts.map((chart, index) => (
                <motion.div
                  key={chart.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                  className={`glass-card p-6 border-l-4 ${ELEMENT_COLORS[chart.dominant_element] || 'border-l-neon-gold'}`}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-lg">{chart.chart_name}</h3>
                      <p className="text-sm text-gray-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {format(new Date(chart.created_at), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>

                  {/* Signs */}
                  <div className="flex gap-4 mb-4">
                    <div className="flex items-center gap-1 text-sm">
                      <Sun className="w-4 h-4 text-neon-gold" />
                      <span>{chart.sun_sign}</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm">
                      <Moon className="w-4 h-4 text-gray-300" />
                      <span>{chart.moon_sign}</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm">
                      <Sparkles className="w-4 h-4 text-cosmic-purple" />
                      <span>{chart.rising_sign}</span>
                    </div>
                  </div>

                  {/* Mode & Tension */}
                  <div className="mb-4">
                    <p className="text-sm text-gray-400 mb-1">Primary Mode</p>
                    <p className="text-neon-gold font-medium">{chart.primary_mode}</p>
                  </div>

                  <div className="mb-4">
                    <p className="text-sm text-gray-400 mb-1">Harmonic Tension</p>
                    <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-neon-gold"
                        style={{ width: `${chart.tension_index}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{chart.tension_index}/100</p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {chart.midi_data && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(chart)}
                        className="flex-1"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        MIDI
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(chart.id)}
                      disabled={deleting === chart.id}
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/20"
                    >
                      {deleting === chart.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
