// src/App.tsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import TransactionPage from './components/TransactionPage';
import AnalyticsPage from './components/AnalyticsPage';
import { User } from '../types/user';

const user: User = {
  username: 'Nafi',
  email: 'nafi@example.com'
};

const App: React.FC = () => {
  return (
    <div className="container" style={{ paddingTop: '24px', paddingBottom: '24px' }}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard user={user} />} />
        <Route path="/transactions" element={<TransactionPage user={user} />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/" element={<Dashboard user={user} />} />
      </Routes>
    </div>
  );
};

export default App;
