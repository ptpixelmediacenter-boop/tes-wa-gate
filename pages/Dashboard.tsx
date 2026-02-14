import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { ArrowUpRight, ArrowDownRight, MessageCircle, AlertCircle, CheckCircle, Clock, Webhook, Server } from 'lucide-react';
import { MOCK_STATS } from '../constants';
import { useSettings } from '../context/SettingsContext';

const StatCard = ({ title, value, change, icon: Icon, color }: any) => (
  <div className="bg-white p-5 lg:p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between h-full">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-gray-500 text-sm font-medium">{title}</p>
        <h3 className="text-2xl lg:text-3xl font-bold mt-2 text-gray-800">{value}</h3>
      </div>
      <div className={`p-3 rounded-lg ${color} bg-opacity-10`}>
        <Icon size={24} className={color.replace('bg-', 'text-')} />
      </div>
    </div>
    <div className="flex items-center mt-4 gap-2">
      <span className={`text-sm font-medium flex items-center ${change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
        {change >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
        {Math.abs(change)}%
      </span>
      <span className="text-gray-400 text-sm">vs last week</span>
    </div>
  </div>
);

const Dashboard = () => {
  const { config } = useSettings();
  const [serverStatus, setServerStatus] = useState<'online' | 'offline' | 'checking'>('checking');

  useEffect(() => {
    const checkServer = async () => {
        try {
            // A simple fetch to root or status to see if backend is up
            // Using a short timeout to fail fast
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 2000);
            
            await fetch(config.baseUrl, { signal: controller.signal, mode: 'no-cors' });
            clearTimeout(timeoutId);
            setServerStatus('online');
        } catch (e) {
            setServerStatus('offline');
        }
    };
    checkServer();
  }, [config.baseUrl]);

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-500 mt-1 text-sm lg:text-base">Overview of your gateway performance.</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
            {serverStatus === 'online' ? (
                <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full text-xs lg:text-sm font-medium border border-green-100 w-fit">
                    <Server size={16} />
                    Backend Online
                </div>
            ) : (
                <div className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-full text-xs lg:text-sm font-medium border border-red-100 w-fit">
                    <Server size={16} />
                    Backend Offline
                </div>
            )}

            {config.webhookUrl ? (
                <div className="flex items-center gap-2 px-4 py-2 bg-pink-50 text-pink-700 rounded-full text-xs lg:text-sm font-medium border border-pink-100 w-fit">
                    <Webhook size={16} />
                    Webhook Active
                </div>
            ) : (
                <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-500 rounded-full text-xs lg:text-sm font-medium border border-gray-200 w-fit">
                    <Webhook size={16} />
                    No Webhook
                </div>
            )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <StatCard title="Total Sent" value="24,532" change={12.5} icon={MessageCircle} color="bg-blue-500 text-blue-500" />
        <StatCard title="Delivered" value="24,100" change={8.2} icon={CheckCircle} color="bg-green-500 text-green-500" />
        <StatCard title="Failed" value="432" change={-2.4} icon={AlertCircle} color="bg-red-500 text-red-500" />
        <StatCard title="Pending" value="12" change={0.0} icon={Clock} color="bg-orange-500 text-orange-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2 bg-white p-4 lg:p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Message Traffic (Mock Data)</h3>
          <div className="h-64 lg:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_STATS}>
                <defs>
                  <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#10b981', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Area type="monotone" dataKey="sent" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorSent)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-4 lg:p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Delivery Status</h3>
          <div className="h-64 lg:h-80">
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_STATS}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <Tooltip 
                   contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="failed" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;