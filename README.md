# Quantumelodic

Transform your natal chart into a unique musical composition. Discover the cosmic melody written in your stars.

## Overview

Quantumelodic uses astrological data to generate personalized music through a proprietary 24-mode harmonic system. Each zodiac sign maps to unique pentatonic and quadratonic modes, creating rich musical expressions based on ancient wisdom and modern sound design.

## Features

- **Natal Chart Calculation**: Accurate ephemeris calculations using Swiss Ephemeris
- **24-Mode Harmonic System**: 12 pentatonic + 12 quadratonic modes mapped to zodiac signs
- **MIDI Generation**: Download your cosmic melody as a MIDI file
- **Web Audio Playback**: Listen to your personalized cosmic drone in the browser
- **AI Music Prompts**: Generate prompts for Suno AI and Stable Audio
- **Save & Share**: Store your charts and share results

## Project Structure

```
quantumelodic-unified/
├── backend/
│   ├── api/
│   │   └── main.py              # Flask API
│   ├── engines/
│   │   ├── ephemeris_engine/    # Natal chart calculations
│   │   ├── harmonic_engine/     # 24-mode system
│   │   ├── midi_engine/         # MIDI generation
│   │   └── ai_music_engine/     # AI prompt builder
│   ├── data/
│   │   └── mappings/            # CSV data files
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/               # React pages
│   │   ├── components/          # UI components
│   │   ├── hooks/               # Custom hooks
│   │   ├── contexts/            # React contexts
│   │   └── lib/                 # Utilities
│   └── package.json
├── supabase/
│   └── schema.sql               # Database schema
├── docker-compose.yml           # Full stack orchestration
├── k8s-deployment.yaml          # Kubernetes manifests
├── render.yaml                  # Render.com deployment
└── README.md
```

## Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# Copy environment template and configure
cp .env.example .env
# Edit .env with your Supabase credentials

# Start all services
docker-compose up -d

# Access the application
# Frontend: http://localhost:8080
# Backend API: http://localhost:5000/api/health
```

### Option 2: Local Development

#### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # or `venv\Scripts\activate` on Windows
pip install -r requirements.txt

# Create .env from example
cp .env.example .env
# Edit .env with your Supabase credentials

# Run the API
python api/main.py
```

#### Frontend

```bash
cd frontend
npm install

# Create .env from example
cp .env.example .env
# Edit .env with your API URL and Supabase credentials

# Run development server
npm run dev
```

### Database Setup

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Run the SQL in `supabase/schema.sql` in the SQL Editor
3. Update your `.env` files with Supabase credentials

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/natal-chart` | POST | Calculate natal chart |
| `/api/harmonic-analysis` | POST | Analyze chart harmonics |
| `/api/generate-midi` | POST | Generate MIDI file |
| `/api/ai-prompt` | POST | Generate AI music prompts |
| `/api/full-analysis` | POST | Complete pipeline |

## Deployment

### Docker Compose (Self-hosted)

```bash
docker-compose up -d --build
```

The frontend is served at port 8080 with nginx, which also reverse-proxies `/api/` requests to the Flask backend on port 5000.

### Kubernetes

Apply the manifests in `k8s-deployment.yaml`:

```bash
kubectl apply -f k8s-deployment.yaml
```

This creates backend (3 replicas) and frontend (2 replicas) deployments with health checks and resource limits.

### Backend (Render.com)

1. Connect your GitHub repository to Render
2. Create a new Web Service using `render.yaml`
3. Add environment variables in Render dashboard

### Frontend (Vercel)

```bash
cd frontend
vercel --prod
```

Add environment variables in Vercel dashboard:
- `VITE_API_URL`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## The 24-Mode System

| Element | Signs | Pentatonic Mode | Character |
|---------|-------|-----------------|-----------|
| Fire | Aries, Leo, Sagittarius | Pyra-Crus, Pyra-Solis, Pyra-Astra | Bold, energetic |
| Earth | Taurus, Virgo, Capricorn | Terra-Gra, Terra-Cura, Terra-Monte | Grounded, stable |
| Air | Gemini, Libra, Aquarius | Aero-Lume, Aero-Harmon, Aero-Flux | Light, intellectual |
| Water | Cancer, Scorpio, Pisces | Hydra-Mare, Hydra-Umbra, Hydra-Vela | Flowing, emotional |

## Tech Stack

- **Backend**: Python, Flask, Swiss Ephemeris, mido
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Framer Motion
- **Database**: Supabase (PostgreSQL)
- **Audio**: Web Audio API
- **Deployment**: Docker Compose, Kubernetes, Render (backend), Vercel (frontend)

## Contributing

Contributions welcome! Please read our contributing guidelines first.

## License

MIT License - see LICENSE file for details.
