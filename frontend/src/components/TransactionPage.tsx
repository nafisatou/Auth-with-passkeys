// src/components/TransactionPage.tsx
import React, { useState } from 'react';
import { User } from '../../types/user'; // make sure the path matches your structure

interface TransactionPageProps {
  user: User;
}

const TransactionPage: React.FC<TransactionPageProps> = ({ user }) => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleVerifyOtp = async () => {
    if (!otp) return;

    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch('http://localhost:3000/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otp, username: user.username }), // optionally send user info
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(' OTP verified successfully!');
      } else {
        setMessage(` Verification failed: ${data.message}`);
      }
    } catch (error) {
      console.error('Error verifying OTP:', error);
      setMessage(' Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h2>Transaction Verification</h2>
      <p>Welcome, {user.username}! Please verify your transaction with OTP.</p>
      <input
        type="text"
        className="form-control mt-3"
        placeholder="Enter OTP"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
      />
      <button
        className="btn btn-success mt-4"
        onClick={handleVerifyOtp}
        disabled={!otp || loading}
      >
        {loading ? 'Verifying...' : 'Verify OTP'}
      </button>
      {message && <div className="mt-3">{message}</div>}
    </div>
  );
};

export default TransactionPage;
