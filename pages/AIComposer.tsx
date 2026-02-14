import React, { useState } from 'react';
import { Sparkles, Copy, RefreshCw } from 'lucide-react';
import { generateDraftMessage } from '../services/geminiService';
import { MessageTone } from '../types';
import { TONE_OPTIONS } from '../constants';

const AIComposer = () => {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState<MessageTone>(MessageTone.FRIENDLY);
  const [generatedMessage, setGeneratedMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!topic) return;
    setLoading(true);
    setError('');
    try {
      const result = await generateDraftMessage(topic, tone);
      setGeneratedMessage(result);
    } catch (err: any) {
        setError('Failed to generate. Please try again.');
        console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedMessage);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Sparkles className="text-purple-500" />
            AI Composer
        </h1>
        <p className="text-gray-500 mt-1">Draft the perfect WhatsApp message using Google Gemini.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-2">What is this message about?</label>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Asking a customer for feedback on their recent purchase..."
              className="w-full h-32 px-4 py-3 rounded-xl border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all resize-none"
            />
            
            <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Tone</label>
                <div className="flex flex-wrap gap-2">
                    {TONE_OPTIONS.map((opt) => (
                        <button
                            key={opt.value}
                            onClick={() => setTone(opt.value)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                                tone === opt.value
                                ? 'bg-purple-100 text-purple-700 border border-purple-200'
                                : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-transparent'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            {error && (
                <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">
                    {error}
                </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={loading || !topic}
              className="mt-6 w-full py-3 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/30 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? <RefreshCw className="animate-spin" /> : <Sparkles size={20} />}
              Generate Draft
            </button>
          </div>
        </div>

        {/* Output Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full min-h-[400px]">
          <div className="p-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50 rounded-t-2xl">
            <span className="text-sm font-bold text-gray-600">Generated Preview</span>
            {generatedMessage && (
                <button 
                    onClick={copyToClipboard}
                    className="text-xs flex items-center gap-1 text-purple-600 font-medium hover:text-purple-700"
                >
                    <Copy size={14} /> Copy
                </button>
            )}
          </div>
          <div className="flex-1 p-6 bg-gray-50/30">
            {generatedMessage ? (
                <div className="bg-white p-4 rounded-tl-xl rounded-tr-xl rounded-br-xl shadow-sm border border-gray-100 inline-block max-w-[90%] relative">
                   <p className="whitespace-pre-wrap text-gray-800 leading-relaxed">{generatedMessage}</p> 
                   <span className="text-[10px] text-gray-400 absolute bottom-2 right-4">Just now</span>
                </div>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400">
                    <Sparkles size={48} className="mb-4 opacity-20" />
                    <p>AI result will appear here...</p>
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIComposer;