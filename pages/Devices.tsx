import React, { useState, useEffect, useRef } from 'react';
import { Smartphone, Plus, Trash2, QrCode, RefreshCw, AlertCircle, CheckCircle, Search } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { DeviceSession } from '../types';

const Devices = () => {
  const { config } = useSettings();
  const [sessions, setSessions] = useState<DeviceSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [newSessionId, setNewSessionId] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Polling interval ref
  const pollInterval = useRef<number | null>(null);

  // --- API Functions ---

  const fetchSessions = async () => {
    try {
      // Expecting GET /sessions to return array of sessions
      const response = await fetch(`${config.baseUrl}/sessions`);
      if (!response.ok) {
        // Fallback for single-session backends or errors: return empty array
        if(response.status === 404) return []; 
        throw new Error('Failed to fetch sessions');
      }
      const data = await response.json();
      // Ensure data is array
      setSessions(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      console.error("Fetch sessions error:", err);
      // Don't show error on every poll to avoid annoyance, only on initial load or manual action
      if (loading) setError("Could not connect to backend. Is it running?");
    } finally {
      setLoading(false);
    }
  };

  const createSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSessionId.trim()) return;

    setIsCreating(true);
    setError(null);

    try {
      // POST /sessions/add with body { sessionId: 'xyz' }
      const response = await fetch(`${config.baseUrl}/sessions/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: newSessionId })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Failed to create session');
      }

      // Success
      setNewSessionId('');
      fetchSessions(); // Refresh list immediately
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsCreating(false);
    }
  };

  const deleteSession = async (sessionId: string) => {
    if (!confirm(`Are you sure you want to delete session "${sessionId}"?`)) return;

    try {
      // DELETE /sessions/:id
      await fetch(`${config.baseUrl}/sessions/${sessionId}`, { method: 'DELETE' });
      // Optimistic update
      setSessions(prev => prev.filter(s => s.id !== sessionId));
    } catch (err) {
      alert("Failed to delete session");
    }
  };

  // --- Effects ---

  useEffect(() => {
    fetchSessions();
    // Poll every 5 seconds to update statuses/QRs
    pollInterval.current = window.setInterval(fetchSessions, 5000);
    return () => {
      if (pollInterval.current) clearInterval(pollInterval.current);
    };
  }, [config.baseUrl]);


  // --- Render Helpers ---

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONNECTED': return 'bg-green-100 text-green-700 border-green-200';
      case 'SCANNING': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'DISCONNECTED': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Device Manager</h1>
        <p className="text-gray-500 mt-1 text-sm lg:text-base">Manage multiple WhatsApp sessions. Each session corresponds to one phone number.</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl flex items-center gap-2">
            <AlertCircle size={20} />
            {error}
        </div>
      )}

      {/* Add Session Card */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Add New Device</h3>
        <form onSubmit={createSession} className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="w-full sm:flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">Session ID (Name)</label>
                <input 
                    type="text" 
                    value={newSessionId}
                    onChange={(e) => setNewSessionId(e.target.value)}
                    placeholder="e.g. marketing-1, support-team" 
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    disabled={isCreating}
                />
            </div>
            <button 
                type="submit" 
                disabled={isCreating || !newSessionId}
                className="w-full sm:w-auto px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-emerald-600 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
                {isCreating ? <RefreshCw className="animate-spin" size={20} /> : <Plus size={20} />}
                Create Session
            </button>
        </form>
      </div>

      {/* Sessions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading && sessions.length === 0 ? (
            // Loading Skeletons
            [1,2,3].map(i => (
                <div key={i} className="h-64 bg-gray-100 rounded-2xl animate-pulse"></div>
            ))
        ) : sessions.length === 0 ? (
            <div className="col-span-full py-12 text-center text-gray-400 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <Smartphone size={48} className="mx-auto mb-4 opacity-20" />
                <p>No active sessions found.</p>
                <p className="text-sm">Create a new session above to get started.</p>
            </div>
        ) : (
            sessions.map((session) => (
                <div key={session.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col relative group hover:shadow-md transition-shadow">
                    
                    {/* Header */}
                    <div className="p-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                        <div className="flex items-center gap-2 overflow-hidden">
                            <Smartphone size={18} className="text-gray-400 flex-shrink-0" />
                            <span className="font-bold text-gray-700 truncate" title={session.id}>{session.id}</span>
                        </div>
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase border ${getStatusColor(session.status)}`}>
                            {session.status}
                        </span>
                    </div>

                    {/* Body */}
                    <div className="p-6 flex-1 flex flex-col items-center justify-center min-h-[220px]">
                        {session.status === 'CONNECTED' ? (
                            <div className="text-center">
                                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <CheckCircle size={32} />
                                </div>
                                <p className="text-green-600 font-bold">Ready to use</p>
                                {session.user?.id && (
                                    <p className="text-xs text-gray-500 mt-1">{session.user.id.split('@')[0]}</p>
                                )}
                            </div>
                        ) : (session.status === 'SCANNING' || session.status === 'qr') && session.qr ? (
                             <div className="text-center w-full">
                                <div className="bg-white p-2 rounded-lg border border-gray-200 inline-block mb-2">
                                    {/* Handle both raw base64 and data URI */}
                                    <img 
                                        src={session.qr.startsWith('data:') ? session.qr : `data:image/png;base64,${session.qr}`} 
                                        alt="QR Code" 
                                        className="w-40 h-40 object-contain" 
                                    />
                                </div>
                                <p className="text-xs text-gray-500 animate-pulse">Scan with WhatsApp</p>
                            </div>
                        ) : (
                            <div className="text-center text-gray-400">
                                <QrCode size={40} className="mx-auto mb-2 opacity-50" />
                                <p className="text-sm">Waiting for QR Code...</p>
                            </div>
                        )}
                    </div>

                    {/* Footer / Actions */}
                    <div className="p-4 border-t border-gray-50 flex justify-end">
                        <button 
                            onClick={() => deleteSession(session.id)}
                            className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium"
                        >
                            <Trash2 size={16} />
                            Delete Session
                        </button>
                    </div>
                </div>
            ))
        )}
      </div>
    </div>
  );
};

export default Devices;