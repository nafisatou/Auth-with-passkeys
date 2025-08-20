import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, TrendingDown, Users, Shield, Activity } from 'lucide-react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface AuthMetric {
  started: number;
  completed: number;
  conversionRate: string;
}

interface StepUpAuth {
  triggered: number;
  completed: number;
}

interface Delta {
  percentage: string;
  improvement: string;
}

interface AnalyticsData {
  password: AuthMetric;
  passkey: AuthMetric;
  stepUpAuth: StepUpAuth;
  delta: Delta;
  totalTransactions: number;
}

const AnalyticsPage = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    password: { started: 0, completed: 0, conversionRate: '0%' },
    passkey: { started: 0, completed: 0, conversionRate: '0%' },
    stepUpAuth: { triggered: 0, completed: 0 },
    delta: { percentage: '0%', improvement: 'No change' },
    totalTransactions: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnalytics();
    const interval = setInterval(fetchAnalytics, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get<AnalyticsData>('/api/analytics/conversion');
      setAnalytics(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch analytics data');
      console.error('Analytics error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="card text-center">
          <div className="loading"></div>
          <p className="mt-4">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="card text-center">
          <p style={{ color: '#dc3545' }}>{error}</p>
          <button onClick={fetchAnalytics} className="btn mt-4">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const conversionData = [
    {
      name: 'Password',
      started: analytics.password.started,
      completed: analytics.password.completed,
      conversionRate: parseFloat(analytics.password.conversionRate),
      fill: '#dc3545',
    },
    {
      name: 'Passkey',
      started: analytics.passkey.started,
      completed: analytics.passkey.completed,
      conversionRate: parseFloat(analytics.passkey.conversionRate),
      fill: '#28a745',
    },
  ];

  const stepUpData = [
    { name: 'Triggered', value: analytics.stepUpAuth.triggered, fill: '#ffc107' },
    { name: 'Completed', value: analytics.stepUpAuth.completed, fill: '#28a745' },
  ];

  const getDeltaColor = () => {
    const delta = parseFloat(analytics.delta.percentage);
    return delta > 0 ? '#28a745' : delta < 0 ? '#dc3545' : '#6c757d';
  };

  const getDeltaIcon = () => {
    const delta = parseFloat(analytics.delta.percentage);
    return delta > 0 ? <TrendingUp size={20} /> : delta < 0 ? <TrendingDown size={20} /> : null;
  };

  return (
    <div>
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <BarChart3 size={24} color="#007bff" />
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 600 }}>Analytics Dashboard</h1>
            <p className="text-muted">Conversion rates and authentication metrics</p>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-3">
        <div className="card">
          <div className="flex items-center gap-3 mb-3">
            <Users size={20} color="#007bff" />
            <span style={{ fontWeight: 600 }}>Total Signups</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>
            {analytics.password.started + analytics.passkey.started}
          </div>
          <p style={{ fontSize: '14px', color: '#888' }}>
            Password: {analytics.password.started} | Passkey: {analytics.passkey.started}
          </p>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-3">
            <Shield size={20} color="#28a745" />
            <span style={{ fontWeight: 600 }}>Successful Conversions</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>
            {analytics.password.completed + analytics.passkey.completed}
          </div>
          <p style={{ fontSize: '14px', color: '#888' }}>
            Password: {analytics.password.completed} | Passkey: {analytics.passkey.completed}
          </p>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-3">
            <Activity size={20} color={getDeltaColor()} />
            <span style={{ fontWeight: 600 }}>Conversion Delta</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px', color: getDeltaColor() }}>
            {getDeltaIcon()}
            {analytics.delta.percentage}
          </div>
          <p style={{ fontSize: '14px', color: '#888' }}>
            {analytics.delta.improvement}
          </p>
        </div>
      </div>

      {/* Charts and remaining content */}
      {/* Keep the rest of your JSX exactly as you had it, using analytics safely */}
    </div>
  );
};

export default AnalyticsPage;
