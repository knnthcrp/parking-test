import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FiDollarSign, FiTruck, FiClock } from 'react-icons/fi';

export default function Dashboard() {
  const [data, setData] = useState({ revenue: 0, vehicles: 0, recent_logs: [] });

  useEffect(() => {
    fetch('http://localhost:3001/api/dashboard')
      .then(res => res.json())
      .then(data => setData(data))
      .catch(err => console.error(err));
  }, []);

  // Mock chart data for premium look
  const chartData = [
    { name: 'Mon', revenue: 400 },
    { name: 'Tue', revenue: 300 },
    { name: 'Wed', revenue: 550 },
    { name: 'Thu', revenue: 450 },
    { name: 'Fri', revenue: 700 },
    { name: 'Sat', revenue: 900 },
    { name: 'Sun', revenue: 850 },
  ];

  return (
    <div>
      <h1 className="text-gradient">Dashboard Overview</h1>
      <p className="text-sm mb-4">Daily revenue and parking statistics</p>

      <div className="flex gap-4 mb-4" style={{ flexWrap: 'wrap' }}>
        <div className="glass-card flex-col" style={{ flex: '1', minWidth: '200px' }}>
          <div className="flex items-center gap-2 mb-2 text-sm">
            <FiDollarSign style={{ color: 'var(--success-color)' }} />
            <span>Total Revenue (Today)</span>
          </div>
          <h2 style={{ margin: 0, fontSize: '2rem' }}>₱{data.revenue}</h2>
        </div>

        <div className="glass-card flex-col" style={{ flex: '1', minWidth: '200px' }}>
          <div className="flex items-center gap-2 mb-2 text-sm">
            <FiTruck style={{ color: 'var(--primary-color)' }} />
            <span>Vehicles Parked (Today)</span>
          </div>
          <h2 style={{ margin: 0, fontSize: '2rem' }}>{data.vehicles}</h2>
        </div>

        <div className="glass-card flex-col" style={{ flex: '1', minWidth: '200px' }}>
          <div className="flex items-center gap-2 mb-2 text-sm">
            <FiClock style={{ color: 'var(--warning-color)' }} />
            <span>Avg. Duration</span>
          </div>
          <h2 style={{ margin: 0, fontSize: '2rem' }}>2.5 hrs</h2>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '20px', height: '400px', marginBottom: '20px' }}>
        <h3 className="mb-4">Weekly Revenue Trend</h3>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="name" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} />
            <Area type="monotone" dataKey="revenue" stroke="#6366f1" fillOpacity={1} fill="url(#colorRevenue)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
