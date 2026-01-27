import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface BirthData {
  date: string;
  time: string;
  latitude: number;
  longitude: number;
  timezone: string;
  chart_name?: string;
}

export interface ChartData {
  sun_sign: string;
  moon_sign: string;
  rising_sign: string;
  positions: Record<string, { lon: number; lat: number; speed: number }>;
  aspects: Array<{ aspect: string; planet1: string; planet2: string; orb: number }>;
}

export interface HarmonicAnalysis {
  primary_mode: string;
  behavioral_mode: string;
  tension_index: number;
  dominant_element: string;
  recommended_tempo: number;
  waveform: string;
  timbres: string[];
}

export interface MidiData {
  data: string;
  filename: string;
}

export interface AIPrompts {
  suno: string;
  stable_audio: Record<string, unknown>;
}

export interface FullAnalysisResult {
  chart: {
    sun_sign: string;
    moon_sign: string;
    rising_sign: string;
  };
  harmonic_analysis: HarmonicAnalysis;
  midi: MidiData;
  ai_prompts: AIPrompts;
}

// API functions
export async function checkHealth(): Promise<{ status: string; version: string }> {
  const response = await api.get('/api/health');
  return response.data;
}

export async function calculateNatalChart(birthData: BirthData): Promise<ChartData> {
  const response = await api.post('/api/natal-chart', birthData);
  return response.data;
}

export async function getHarmonicAnalysis(chart: ChartData): Promise<HarmonicAnalysis> {
  const response = await api.post('/api/harmonic-analysis', { chart });
  return response.data;
}

export async function generateMidi(
  harmonicAnalysis: HarmonicAnalysis,
  chartName?: string
): Promise<{ midi_data: string; filename: string }> {
  const response = await api.post('/api/generate-midi', {
    harmonic_analysis: harmonicAnalysis,
    chart_name: chartName,
  });
  return response.data;
}

export async function generateAIPrompt(harmonicAnalysis: HarmonicAnalysis): Promise<{
  suno_prompt: string;
  stable_audio_prompt: Record<string, unknown>;
}> {
  const response = await api.post('/api/ai-prompt', {
    harmonic_analysis: harmonicAnalysis,
  });
  return response.data;
}

export async function getFullAnalysis(birthData: BirthData): Promise<FullAnalysisResult> {
  const response = await api.post('/api/full-analysis', birthData);
  return response.data;
}

// Helper to download MIDI file
export function downloadMidi(base64Data: string, filename: string): void {
  const byteCharacters = atob(base64Data);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: 'audio/midi' });

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
