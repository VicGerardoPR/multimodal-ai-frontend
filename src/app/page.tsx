"use client";

import React, { useState } from 'react';
import { Upload, FileText, Image as ImageIcon, Mic, BarChart3, Info, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import axios from 'axios';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function Dashboard() {
    const [text, setText] = useState('');
    const [image, setImage] = useState<File | null>(null);
    const [audio, setAudio] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<any>(null);

    const handleUpload = async () => {
        setLoading(true);
        const formData = new FormData();
        if (text) formData.append('text', text);
        if (image) formData.append('image', image);
        if (audio) formData.append('audio', audio);

        try {
            const response = await axios.post(`${API_URL}/analyze/multimodal`, formData);
            setResults(response.data);
        } catch (error) {
            console.error("Error analyzing:", error);
            alert("Error en el análisis. Revisa la conexión con el backend.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen p-8 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-12 text-center">
                <h1 className="text-5xl font-bold gradient-text mb-4">Multimodal AI Platform</h1>
                <p className="text-gray-400 text-lg">Analiza texto, imágenes y audio con modelos de IA de última generación.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Input Panel */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="glass-morphism p-6 space-y-4">
                        <h2 className="text-xl font-semibold flex items-center gap-2">
                            <Upload className="text-primary" /> Subida de Datos
                        </h2>

                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Texto</label>
                            <textarea
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-primary outline-none transition-all"
                                rows={4}
                                placeholder="Escribe el texto a analizar..."
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                            />
                        </div>

                        <div className="space-y-4">
                            <div className="relative group">
                                <label className="block text-sm text-gray-400 mb-2">Imagen</label>
                                <div className="border-2 border-dashed border-slate-700 rounded-lg p-4 text-center group-hover:border-primary transition-colors cursor-pointer">
                                    <input
                                        type="file"
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                        onChange={(e) => setImage(e.target.files?.[0] || null)}
                                        accept="image/*"
                                    />
                                    <ImageIcon className="mx-auto text-slate-500 mb-2" />
                                    <span className="text-sm text-slate-400">{image ? image.name : 'Subir imagen (JPG/PNG)'}</span>
                                </div>
                            </div>

                            <div className="relative group">
                                <label className="block text-sm text-gray-400 mb-2">Audio</label>
                                <div className="border-2 border-dashed border-slate-700 rounded-lg p-4 text-center group-hover:border-primary transition-colors cursor-pointer">
                                    <input
                                        type="file"
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                        onChange={(e) => setAudio(e.target.files?.[0] || null)}
                                        accept="audio/*"
                                    />
                                    <Mic className="mx-auto text-slate-500 mb-2" />
                                    <span className="text-sm text-slate-400">{audio ? audio.name : 'Subir audio (MP3/WAV)'}</span>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleUpload}
                            disabled={loading || (!text && !image && !audio)}
                            className="w-full bg-primary hover:bg-indigo-600 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : 'Iniciar Análisis'}
                        </button>
                    </div>
                </div>

                {/* Results Panel */}
                <div className="lg:col-span-2 space-y-8">
                    {!results && !loading && (
                        <div className="h-full flex flex-col items-center justify-center glass-morphism p-12 text-slate-500">
                            <BarChart3 size={64} className="mb-4 opacity-20" />
                            <p>Esperando datos para iniciar el análisis multimodal...</p>
                        </div>
                    )}

                    {loading && (
                        <div className="h-full flex flex-col items-center justify-center glass-morphism p-12">
                            <Loader2 size={48} className="animate-spin text-primary mb-4" />
                            <p className="animate-pulse">Procesando modelos de IA (Transformer & Whisper)...</p>
                        </div>
                    )}

                    {results && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                            {/* Multimodal Score Card */}
                            <div className="glass-morphism p-6 border-l-4 border-primary">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-2xl font-bold">Resumen Multimodal</h3>
                                        <p className="text-slate-400">{results.multimodal_insights?.summary}</p>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-4xl font-bold text-primary">
                                            {Math.round(results.multimodal_insights?.coherence_score * 100)}%
                                        </div>
                                        <div className="text-xs text-slate-500 uppercase">Coherencia Global</div>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    {results.multimodal_insights?.insights.map((insight: string, i: number) => (
                                        <div key={i} className="flex items-center gap-2 text-sm bg-slate-800/50 p-2 rounded">
                                            <CheckCircle2 size={16} className="text-green-500" />
                                            {insight}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Text Result */}
                            {results.text_analysis && (
                                <div className="glass-morphism p-6">
                                    <div className="flex items-center gap-2 mb-4">
                                        <FileText className="text-blue-400" />
                                        <h4 className="text-xl font-semibold">Análisis de Texto</h4>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <p className="text-sm text-slate-400 mb-1">Sentimiento Detectado</p>
                                            <div className="text-lg capitalize font-medium">{results.text_analysis.sentiment.label}</div>
                                            <div className="w-full bg-slate-800 h-2 rounded-full mt-2">
                                                <div
                                                    className="bg-blue-400 h-2 rounded-full"
                                                    style={{ width: `${results.text_analysis.sentiment.score * 100}%` }}
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm text-slate-400 mb-1">Keywords</p>
                                            <div className="flex flex-wrap gap-2">
                                                {results.text_analysis.keywords.map((kw: string) => (
                                                    <span key={kw} className="bg-slate-800 text-xs px-2 py-1 rounded-md text-blue-300">
                                                        {kw}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-4 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                                        <div className="flex items-center gap-2 text-xs font-semibold uppercase text-blue-400 mb-1">
                                            <Info size={12} /> Explicabilidad
                                        </div>
                                        <p className="text-sm text-slate-300">{results.text_analysis.explicability.reasoning}</p>
                                    </div>
                                </div>
                            )}

                            {/* Image Result */}
                            {results.image_analysis && (
                                <div className="glass-morphism p-6">
                                    <div className="flex items-center gap-2 mb-4">
                                        <ImageIcon className="text-purple-400" />
                                        <h4 className="text-xl font-semibold">Visión por Computadora</h4>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="h-48">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={Object.entries(results.image_analysis.classification).map(([name, value]) => ({ name, value }))}>
                                                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                                                    <Tooltip contentStyle={{ background: '#1e293b', border: 'none' }} />
                                                    <Bar dataKey="value" fill="#a855f7" radius={[4, 4, 0, 0]} />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                        <div className="space-y-4">
                                            <div className="p-3 bg-purple-500/10 rounded-lg border border-purple-500/20">
                                                <div className="flex items-center gap-2 text-xs font-semibold uppercase text-purple-400 mb-1">
                                                    <Info size={12} /> Explicabilidad Visual
                                                </div>
                                                <p className="text-sm text-slate-300">{results.image_analysis.explicability.reasoning}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Audio Result */}
                            {results.audio_analysis && (
                                <div className="glass-morphism p-6">
                                    <div className="flex items-center gap-2 mb-4">
                                        <Mic className="text-orange-400" />
                                        <h4 className="text-xl font-semibold">Análisis de Audio (Whisper)</h4>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="bg-slate-900/50 p-4 rounded-lg italic text-slate-300 border border-slate-700">
                                            "{results.audio_analysis.transcript}"
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="bg-orange-500/20 px-3 py-1 rounded-full text-orange-400 text-sm font-semibold">
                                                Emoción: {results.audio_analysis.emotion.label}
                                            </div>
                                            <div className="text-xs text-slate-500">
                                                Confianza: {Math.round(results.audio_analysis.emotion.score * 100)}%
                                            </div>
                                        </div>
                                        <div className="p-3 bg-orange-500/10 rounded-lg border border-orange-500/20">
                                            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-orange-400 mb-1">
                                                <Info size={12} /> Explicabilidad Acústica
                                            </div>
                                            <p className="text-sm text-slate-300">{results.audio_analysis.explicability.reasoning}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
