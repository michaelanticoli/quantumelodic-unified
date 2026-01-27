```python
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os

# Import your engines
from engines.ephemeris.chart_builder import ChartBuilder
from engines.harmonic.engine import HarmonicEngine
from engines.midi.exporter import MIDIExporter
from engines.ai_music.prompt_builder import PromptBuilder

load_dotenv()

app = Flask(__name__)
CORS(app)

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "version": "1.0.0"})

@app.route('/api/natal-chart', methods=['POST'])
def calculate_natal_chart():
    data = request.json
    # Birth data: date, time, lat, lon, timezone

    # Use your existing ChartBuilder
    chart_builder = ChartBuilder()
    chart = chart_builder.build_chart(
        date=data['date'],
        time=data['time'],
        latitude=data['latitude'],
        longitude=data['longitude'],
        timezone=data['timezone']
    )

    return jsonify(chart.to_dict())

@app.route('/api/harmonic-analysis', methods=['POST'])
def harmonic_analysis():
    data = request.json
    chart_data = data['chart']

    # Use your 24-mode harmonic engine
    harmonic_engine = HarmonicEngine()
    result = harmonic_engine.analyze(chart_data)

    return jsonify({
        "primary_mode": result.primary_pentatonic_mode,
        "behavioral_mode": result.primary_quadratonic_mode,
        "tension_index": result.harmonic_tension_index,
        "dominant_element": result.dominant_element,
        "recommended_tempo": result.tempo_bpm,
        "key_signature": result.key_signature
    })

@app.route('/api/generate-midi', methods=['POST'])
def generate_midi():
    data = request.json
    harmonic_result = data['harmonic_analysis']

    # Generate MIDI
    midi_exporter = MIDIExporter()
    midi_bytes = midi_exporter.generate(harmonic_result)

    # Return as base64 for download
    import base64
    midi_base64 = base64.b64encode(midi_bytes).decode('utf-8')

    return jsonify({
        "midi_data": midi_base64,
        "filename": f"natal_chart_{data.get('chart_name', 'composition')}.mid"
    })

@app.route('/api/ai-prompt', methods=['POST'])
def generate_ai_prompt():
    data = request.json
    harmonic_result = data['harmonic_analysis']

    # Generate Suno AI prompt
    prompt_builder = PromptBuilder()
    suno_prompt = prompt_builder.build_suno_prompt(harmonic_result)

    return jsonify({
        "suno_prompt": suno_prompt,
        "stable_audio_prompt": prompt_builder.build_stable_audio_prompt(harmonic_result)
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
```