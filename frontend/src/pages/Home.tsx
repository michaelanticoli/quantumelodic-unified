import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import {
  Sparkles,
  Music,
  Star,
  Orbit,
  Download,
  Play,
  ChevronDown,
  User
} from 'lucide-react';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-deep-space text-white overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-deep-space/80 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="text-2xl font-display font-bold gradient-text">
            Quantumelodic
          </Link>
          <div className="flex items-center gap-4">
            {user ? (
              <Link to="/dashboard">
                <Button variant="outline" size="sm" className="gap-2">
                  <User className="w-4 h-4" />
                  Dashboard
                </Button>
              </Link>
            ) : (
              <Link to="/auth">
                <Button variant="outline" size="sm">Sign In</Button>
              </Link>
            )}
            <Link to="/create">
              <Button variant="gold" size="sm">Create Your Melody</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="min-h-screen flex flex-col items-center justify-center relative starfield px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-4xl"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="w-24 h-24 mx-auto mb-8 relative"
          >
            <div className="absolute inset-0 rounded-full border-2 border-neon-gold/30" />
            <div className="absolute inset-2 rounded-full border border-neon-gold/50" />
            <div className="absolute inset-4 rounded-full bg-neon-gold/20" />
            <Star className="w-8 h-8 text-neon-gold absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </motion.div>

          <h1 className="text-6xl md:text-8xl font-display font-bold mb-6">
            <span className="gradient-text">Your Stars.</span>
            <br />
            <span className="text-white">Your Sound.</span>
          </h1>

          <p className="text-xl md:text-2xl text-gray-400 mb-12 max-w-2xl mx-auto">
            Transform your natal chart into a unique musical composition.
            Discover the cosmic melody written in your stars.
          </p>

          <Link to="/create">
            <Button variant="gold" size="xl" className="group">
              <Sparkles className="w-5 h-5 mr-2 group-hover:animate-pulse" />
              Generate Your Cosmic Melody
            </Button>
          </Link>
        </motion.div>

        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-10"
        >
          <ChevronDown className="w-8 h-8 text-neon-gold/50" />
        </motion.div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-6 bg-nebula-blue">
        <div className="max-w-6xl mx-auto">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-display font-bold text-center mb-16"
          >
            How It <span className="gradient-text">Works</span>
          </motion.h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Orbit,
                title: "Enter Your Birth Data",
                description: "Provide your date, time, and location of birth to calculate your unique natal chart."
              },
              {
                icon: Music,
                title: "Harmonic Analysis",
                description: "Our 24-mode system maps your planetary positions to musical scales and harmonies."
              },
              {
                icon: Download,
                title: "Get Your Melody",
                description: "Download your personalized MIDI file or use it with AI music generators."
              }
            ].map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="glass-card p-8 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-neon-gold/20 flex items-center justify-center mx-auto mb-6">
                  <step.icon className="w-8 h-8 text-neon-gold" />
                </div>
                <h3 className="text-xl font-bold mb-4">{step.title}</h3>
                <p className="text-gray-400">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* The 24-Mode System */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">
              The <span className="gradient-text">24-Mode</span> System
            </h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Each zodiac sign maps to unique pentatonic and quadratonic modes,
              creating a rich palette of musical possibilities based on ancient wisdom.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { sign: "Aries", element: "Fire", mode: "Pyra-Crus" },
              { sign: "Taurus", element: "Earth", mode: "Terra-Gra" },
              { sign: "Gemini", element: "Air", mode: "Aero-Lume" },
              { sign: "Cancer", element: "Water", mode: "Hydra-Mare" },
              { sign: "Leo", element: "Fire", mode: "Pyra-Solis" },
              { sign: "Virgo", element: "Earth", mode: "Terra-Cura" },
              { sign: "Libra", element: "Air", mode: "Aero-Harmon" },
              { sign: "Scorpio", element: "Water", mode: "Hydra-Umbra" },
              { sign: "Sagittarius", element: "Fire", mode: "Pyra-Astra" },
              { sign: "Capricorn", element: "Earth", mode: "Terra-Monte" },
              { sign: "Aquarius", element: "Air", mode: "Aero-Flux" },
              { sign: "Pisces", element: "Water", mode: "Hydra-Vela" },
            ].map((item, index) => (
              <motion.div
                key={item.sign}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className={`glass-card p-4 text-center border-l-4 ${
                  item.element === 'Fire' ? 'border-l-orange-500' :
                  item.element === 'Earth' ? 'border-l-green-500' :
                  item.element === 'Air' ? 'border-l-blue-400' :
                  'border-l-cyan-400'
                }`}
              >
                <h4 className="font-bold text-sm text-gray-300">{item.sign}</h4>
                <p className="text-neon-gold text-xs mt-1">{item.mode}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 bg-gradient-to-b from-nebula-blue to-deep-space">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center"
        >
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">
            Ready to Hear Your <span className="gradient-text">Cosmic Melody</span>?
          </h2>
          <p className="text-xl text-gray-400 mb-12">
            Join thousands who have discovered the music written in their stars.
          </p>
          <Link to="/create">
            <Button variant="gold" size="xl" className="group">
              <Play className="w-5 h-5 mr-2" />
              Start Creating
            </Button>
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">
            &copy; 2024 Quantumelodic. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm text-gray-500">
            <a href="#" className="hover:text-white transition">Privacy</a>
            <a href="#" className="hover:text-white transition">Terms</a>
            <a href="#" className="hover:text-white transition">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
