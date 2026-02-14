import React, { useState, useEffect } from 'react';
import { Send, Image as ImageIcon, X, AlertTriangle, Smartphone } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { DeviceSession } from '../types';

const SendMessage = () => {
  const { config } = useSettings();
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sessions, setSessions] = useState<DeviceSession[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{type: 'success' | 'error', msg: string} | null>(null);

  // Fetch available sessions on mount
  useEffect(() => {
    const fetchSessions = async () => {
        try {
            const res = await fetch(`${config.baseUrl}/sessions`);
            if(res.ok) {
                const data = await res.json();
                if(Array.isArray(data) && data.length > 0) {
                    setSessions(data);
                    // Select the first connected session by default, or just the first one
                    const connected = data.find((s: any) => s.status === 'CONNECTED');
                    setSelectedSessionId(connected ? connected.id : data[0].id);
                }
            }
        } catch(e) {
            console.error("Failed to fetch sessions for dropdown");
        }
    };
    fetchSessions();
  }, [config.baseUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSessionId) {
        setFeedback({ type: 'error', msg: 'Please select a sender session first.' });
        return;
    }

    setSending(true);
    setFeedback(null);

    // Format phone number: Remove non-numeric characters
    const formattedPhone = phone.replace(/\D/g, '');

    try {
      const response = await fetch(`${config.baseUrl}/chats/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: selectedSessionId, // Send selected session ID
          receiver: formattedPhone, 
          message: { text: message }
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || `Server returned ${response.status}`);
      }
      
      const data = await response.json();

      setFeedback({ type: 'success', msg: 'Message sent successfully!' });
      setMessage('');
      setPhone('');
    } catch (error: any) {
      console.error(error);
      setFeedback({ type: 'error', msg: `Failed: ${error.message || 'Cannot connect to backend'}` });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Send Message</h1>
        <p className="text-gray-500 mt-1">Send individual messages manually via the API.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-8">
            {feedback && (
                <div className={`mb-6 p-4 rounded-xl flex items-center justify-between ${feedback.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                    <span>{feedback.msg}</span>
                    <button onClick={() => setFeedback(null)}><X size={16} /></button>
                </div>
            )}

            <div className="mb-6 p-4 bg-blue-50 text-blue-800 text-sm rounded-xl border border-blue-100 flex items-start gap-3">
                <AlertTriangle className="shrink-0 mt-0.5" size={16} />
                <p>Messages are sent via the <code>/chats/send</code> endpoint.</p>
            </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Session Selector */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sender (Session ID)</label>
                <div className="relative">
                    <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <select
                        value={selectedSessionId}
                        onChange={(e) => setSelectedSessionId(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none bg-white"
                        required
                    >
                        <option value="" disabled>Select a session...</option>
                        {sessions.map(s => (
                            <option key={s.id} value={s.id}>
                                {s.id} {s.status === 'CONNECTED' ? '(Online)' : '(Offline)'}
                            </option>
                        ))}
                    </select>
                </div>
                {sessions.length === 0 && (
                    <p className="text-xs text-red-500 mt-2">No active sessions found. Please create one in "Devices" page.</p>
                )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
              <input
                type="text"
                placeholder="e.g., 628123456789"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                required
              />
              <p className="text-xs text-gray-400 mt-2">Include country code without + (e.g., 62 for Indonesia).</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
              <textarea
                rows={6}
                placeholder="Type your message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
                required
              />
            </div>

            <div className="flex items-center gap-4 pt-4">
              <button
                type="button"
                className="p-3 text-gray-500 hover:text-primary hover:bg-green-50 rounded-xl transition-colors"
                title="Attach Image (Backend implementation required)"
              >
                <ImageIcon size={24} />
              </button>
              
              <div className="flex-1"></div>

              <button
                type="submit"
                disabled={sending || !selectedSessionId}
                className="px-8 py-3 bg-primary text-white font-bold rounded-xl hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/30 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {sending ? 'Sending...' : (
                    <>
                        <Send size={20} />
                        Send Now
                    </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SendMessage;