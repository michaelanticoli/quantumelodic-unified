"""Quantumelodic API - Flask backend for natal chart music generation."""

from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os
import sys
import base64
import io

# Add backend to path for engine imports
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from engines.ephemeris_engine.chart_builder import build_chart_from_birth_data, Chart
from engines.harmonic_engine.engine import run_harmonic_engine
from engines.harmonic_engine.models import HarmonicResult
from engines.midi_engine.composition_builder import Composition, build_arpeggio_track, build_bass_track
from engines.midi_engine.scale_generator import generate_scale_notes
from engines.midi_engine.exporter import export_composition
from engines.ai_music_engine.prompt_builder import MusicPromptBuilder
from engines.harmonic_engine.data_loader import load_pentatonic_modes


def get_scale_for_mode(mode_id: str, root_midi: int = 60) -> list:
    """Get scale notes for a given mode ID."""
    modes = load_pentatonic_modes()

    # Try to find the mode by ID or by sign name
    mode_data = modes.get(mode_id)
    if not mode_data:
        # Try to find by sign name (e.g., "Aries" -> "PENT-ARIES-1")
        for mid, data in modes.items():
            if data.get('sign', '').lower() == mode_id.lower():
                mode_data = data
                break

    if mode_data and mode_data.get('semitone_pattern'):
        pattern = mode_data['semitone_pattern']
        return generate_scale_notes(root_midi, pattern, octaves=2)

    # Fallback: C major pentatonic
    return [60, 62, 64, 67, 69, 72, 74, 76, 79, 81]

load_dotenv()

app = Flask(__name__)
CORS(app)


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({"status": "healthy", "version": "1.0.0"})


@app.route('/api/natal-chart', methods=['POST'])
def calculate_natal_chart():
    """Calculate a natal chart from birth data.

    Expected JSON body:
    {
        "date": "1990-01-15",      # YYYY-MM-DD
        "time": "14:30",           # HH:MM (24h)
        "latitude": 40.7128,       # degrees
        "longitude": -74.0060,     # degrees (negative for west)
        "timezone": "America/New_York"
    }
    """
    data = request.json

    try:
        chart = build_chart_from_birth_data(
            date=data['date'],
            time=data['time'],
            location_lat=data['latitude'],
            location_lon=data['longitude'],
            timezone=data['timezone']
        )

        # Convert chart to dict
        chart_dict = {
            'sun_sign': chart.sun_sign,
            'moon_sign': chart.moon_sign,
            'rising_sign': chart.rising_sign,
            'positions': {},
            'aspects': chart.aspects
        }

        # Convert positions to serializable format
        for planet, pos in chart.positions.items():
            chart_dict['positions'][planet] = {
                'lon': pos.lon if hasattr(pos, 'lon') else pos.get('lon', 0),
                'lat': pos.lat if hasattr(pos, 'lat') else pos.get('lat', 0),
                'speed': pos.speed if hasattr(pos, 'speed') else pos.get('speed', 0)
            }

        return jsonify(chart_dict)

    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route('/api/harmonic-analysis', methods=['POST'])
def harmonic_analysis():
    """Analyze chart data using the 24-mode harmonic system.

    Expected JSON body:
    {
        "chart": { ... }  # Chart data from /api/natal-chart
    }
    """
    data = request.json
    chart_data = data['chart']

    try:
        # Create a simple object that the harmonic engine can work with
        class ChartWrapper:
            def __init__(self, data):
                self.sun_sign = data['sun_sign']
                self.moon_sign = data['moon_sign']
                self.rising_sign = data['rising_sign']
                self.positions = data.get('positions', {})
                self.aspects = data.get('aspects', [])

        chart = ChartWrapper(chart_data)
        result = run_harmonic_engine(chart)

        return jsonify({
            "primary_mode": result.primary_pentatonic_mode,
            "behavioral_mode": result.primary_quadratonic_mode,
            "tension_index": result.harmonic_tension_index,
            "dominant_element": result.dominant_element,
            "recommended_tempo": result.sonic_payload.recommended_tempo_bpm,
            "waveform": result.sonic_payload.waveform,
            "timbres": result.sonic_payload.timbres
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route('/api/generate-midi', methods=['POST'])
def generate_midi():
    """Generate MIDI file from harmonic analysis.

    Expected JSON body:
    {
        "harmonic_analysis": { ... },  # From /api/harmonic-analysis
        "chart_name": "my_chart"       # Optional filename
    }
    """
    data = request.json
    harmonic = data['harmonic_analysis']
    chart_name = data.get('chart_name', 'composition')

    try:
        # Generate scale notes based on mode
        mode_id = harmonic.get('primary_mode', 'Aries')
        tempo = harmonic.get('recommended_tempo', 90)

        # Generate scale notes based on mode
        scale_notes = get_scale_for_mode(mode_id, root_midi=60)

        # Build composition
        arp_track = build_arpeggio_track("Arpeggio", scale_notes, repeats=8)
        bass_track = build_bass_track("Bass", scale_notes, repeats=4)

        composition = Composition(
            tracks=[arp_track, bass_track],
            tempo_bpm=tempo
        )

        # Export to bytes via temp file
        import tempfile
        with tempfile.NamedTemporaryFile(suffix='.mid', delete=False) as tmp:
            export_composition(composition, tmp.name)
            tmp.flush()
            with open(tmp.name, 'rb') as f:
                midi_bytes = f.read()
            os.unlink(tmp.name)

        midi_base64 = base64.b64encode(midi_bytes).decode('utf-8')

        return jsonify({
            "midi_data": midi_base64,
            "filename": f"natal_chart_{chart_name}.mid"
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route('/api/ai-prompt', methods=['POST'])
def generate_ai_prompt():
    """Generate AI music prompts (Suno, Stable Audio).

    Expected JSON body:
    {
        "harmonic_analysis": { ... }  # From /api/harmonic-analysis
    }
    """
    data = request.json
    harmonic = data['harmonic_analysis']

    try:
        # Create a mock HarmonicResult for the prompt builder
        from engines.harmonic_engine.models import SonicPayload

        sonic = SonicPayload(
            waveform=harmonic.get('waveform', 'sine'),
            recommended_tempo_bpm=harmonic.get('recommended_tempo', 90),
            timbres=harmonic.get('timbres', ['piano', 'strings'])
        )

        result = HarmonicResult(
            primary_pentatonic_mode=harmonic.get('primary_mode', 'Unknown'),
            primary_quadratonic_mode=harmonic.get('behavioral_mode', 'Unknown'),
            harmonic_tension_index=harmonic.get('tension_index', 50),
            dominant_element=harmonic.get('dominant_element', 'Water'),
            sonic_payload=sonic
        )

        prompt_builder = MusicPromptBuilder(result)

        return jsonify({
            "suno_prompt": prompt_builder.build_suno_prompt(),
            "stable_audio_prompt": prompt_builder.build_stable_audio_prompt()
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route('/api/full-analysis', methods=['POST'])
def full_analysis():
    """Complete analysis pipeline: chart -> harmonic -> MIDI + prompts.

    Expected JSON body:
    {
        "date": "1990-01-15",
        "time": "14:30",
        "latitude": 40.7128,
        "longitude": -74.0060,
        "timezone": "America/New_York",
        "chart_name": "my_chart"
    }
    """
    data = request.json

    try:
        # Step 1: Calculate chart
        chart = build_chart_from_birth_data(
            date=data['date'],
            time=data['time'],
            location_lat=data['latitude'],
            location_lon=data['longitude'],
            timezone=data['timezone']
        )

        # Step 2: Harmonic analysis
        result = run_harmonic_engine(chart)

        # Step 3: Generate MIDI
        scale_notes = get_scale_for_mode(result.primary_pentatonic_mode, root_midi=60)

        arp_track = build_arpeggio_track("Arpeggio", scale_notes, repeats=8)
        bass_track = build_bass_track("Bass", scale_notes, repeats=4)
        composition = Composition(
            tracks=[arp_track, bass_track],
            tempo_bpm=result.sonic_payload.recommended_tempo_bpm
        )

        import tempfile
        with tempfile.NamedTemporaryFile(suffix='.mid', delete=False) as tmp:
            export_composition(composition, tmp.name)
            with open(tmp.name, 'rb') as f:
                midi_bytes = f.read()
            os.unlink(tmp.name)

        midi_base64 = base64.b64encode(midi_bytes).decode('utf-8')

        # Step 4: Generate prompts
        prompt_builder = MusicPromptBuilder(result)

        return jsonify({
            "chart": {
                "sun_sign": chart.sun_sign,
                "moon_sign": chart.moon_sign,
                "rising_sign": chart.rising_sign
            },
            "harmonic_analysis": {
                "primary_mode": result.primary_pentatonic_mode,
                "behavioral_mode": result.primary_quadratonic_mode,
                "tension_index": result.harmonic_tension_index,
                "dominant_element": result.dominant_element,
                "recommended_tempo": result.sonic_payload.recommended_tempo_bpm,
                "waveform": result.sonic_payload.waveform,
                "timbres": result.sonic_payload.timbres
            },
            "midi": {
                "data": midi_base64,
                "filename": f"natal_chart_{data.get('chart_name', 'composition')}.mid"
            },
            "ai_prompts": {
                "suno": prompt_builder.build_suno_prompt(),
                "stable_audio": prompt_builder.build_stable_audio_prompt()
            }
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 400


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_ENV') != 'production'
    app.run(debug=debug, host='0.0.0.0', port=port)
