import React, { useState } from 'react';
import { Save, Webhook, Activity } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

const Settings = () => {
  const { config, updateConfig } = useSettings();
  const [localUrl, setLocalUrl] = useState(config.baseUrl);
  const [localWebhookUrl, setLocalWebhookUrl] = useState(config.webhookUrl || '');
  const [saved, setSaved] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateConfig({ 
        baseUrl: localUrl,
        webhookUrl: localWebhookUrl
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleTestWebhook = async () => {
    if (!localWebhookUrl) return;
    setTestingWebhook(true);
    try {
        // Simulating a webhook trigger
        const response = await fetch(localWebhookUrl, {
            method: 'POST',
            mode: 'no-cors', // Often needed for simple tests if CORS is not set up on n8n webhook
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                event: 'TEST_CONNECTION',
                platform: 'Ayasya WAGW',
                timestamp: new Date().toISOString(),
                data: {
                    message: "This is a test event from your WhatsApp Gateway UI"
                }
            })
        });
        alert('Test payload sent to Webhook!');
    } catch (error) {
        console.error(error);
        alert('Failed to trigger webhook. Check console for details.');
    } finally {
        setTestingWebhook(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
       <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Configure your gateway connection and integrations.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <form onSubmit={handleSave} className="p-8 space-y-8">
            
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800 pb-2 border-b border-gray-100">Connection Settings</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Backend Base URL</label>
              <input
                type="text"
                value={localUrl}
                onChange={(e) => setLocalUrl(e.target.value)}
                placeholder="http://localhost:3000"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all font-mono text-sm"
              />
              <p className="text-xs text-gray-400 mt-2">
                Point this to your running Ayasya Gateway instance.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800 pb-2 border-b border-gray-100 flex items-center gap-2">
                <Webhook className="text-pink-600" size={20} />
                <span className="text-gray-900">Webhook Integration (n8n)</span>
            </h3>
            <div className="bg-pink-50 p-4 rounded-xl border border-pink-100 mb-4">
                <p className="text-sm text-pink-800">
                    Configure a webhook URL to forward incoming WhatsApp messages. Great for connecting with <strong>n8n</strong>, Zapier, or custom backends.
                </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Webhook URL</label>
              <div className="flex gap-2">
                <input
                    type="url"
                    value={localWebhookUrl}
                    onChange={(e) => setLocalWebhookUrl(e.target.value)}
                    placeholder="https://your-n8n-instance.com/webhook/..."
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 outline-none transition-all font-mono text-sm"
                />
                <button
                    type="button"
                    onClick={handleTestWebhook}
                    disabled={!localWebhookUrl || testingWebhook}
                    className="px-4 py-2 bg-white border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                    {testingWebhook ? <Activity className="animate-spin" size={18} /> : <Activity size={18} />}
                    Test
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 flex items-center gap-4">
            <button
              type="submit"
              className="px-8 py-3 bg-dark text-white font-bold rounded-xl hover:bg-slate-800 transition-all flex items-center gap-2"
            >
              <Save size={18} />
              Save Configuration
            </button>
            {saved && <span className="text-green-600 font-medium animate-fade-in">Settings saved!</span>}
          </div>

        </form>
      </div>
    </div>
  );
};

export default Settings;