import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { Shield, Key, Fingerprint, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { startRegistration, startAuthentication } from '@simplewebauthn/browser';

// Define User interface
export interface User {
  id: string;
  username: string;
  email: string;
}

interface AuthPageProps {
  onLogin: (user: User) => void;
}

interface FormData {
  username: string;
  email: string;
  password: string;
}

const AuthPage: React.FC<AuthPageProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [authType, setAuthType] = useState<'password' | 'passkey'>('password');
  const [formData, setFormData] = useState<FormData>({ username: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [webauthnSupported, setWebauthnSupported] = useState<boolean>(false);
  const [webauthnError, setWebauthnError] = useState<string | null>(null);

  useEffect(() => {
    checkWebAuthnSupport();
  }, []);

  const checkWebAuthnSupport = () => {
    try {
      if (!window.PublicKeyCredential) throw new Error('WebAuthn not supported');
      PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
        .then((available) => {
          setWebauthnSupported(available);
          setWebauthnError(available ? null : 'Platform authenticator not available on this device');
        })
        .catch(() => {
          setWebauthnSupported(false);
          setWebauthnError('Unable to check platform authenticator availability');
        });
    } catch (err: any) {
      setWebauthnSupported(false);
      setWebauthnError(err.message);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePasswordAuth = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    toast.error('Password authentication not implemented. Please use passkeys or demo mode.');
    setLoading(false);
  };

  const handlePasskeyAuth = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isLogin ? '/api/auth/login/options' : '/api/auth/register/options';
      const verifyEndpoint = isLogin ? '/api/auth/login/verify' : '/api/auth/register/verify';

      const optionsResponse = await axios.post(endpoint, {
        email: formData.email,
        username: !isLogin ? formData.username : undefined,
      });

      const credential = isLogin
        ? await startAuthentication(optionsResponse.data)
        : await startRegistration(optionsResponse.data);

      const verificationResponse = await axios.post(verifyEndpoint, {
        credential,
        expectedChallenge: optionsResponse.data.challenge,
      });

      if (verificationResponse.data.success) {
        const loggedInUser: User = verificationResponse.data.user;
        localStorage.setItem('token', verificationResponse.data.token);
        localStorage.setItem('user', JSON.stringify(loggedInUser));
        onLogin(loggedInUser);

        // ✅ Fetch proof from backend
        try {
          const sessionInfo = await axios.get('/api/session-info');
          if (sessionInfo.data.authenticated) {
            toast.success(
              `Login successful via ${sessionInfo.data.method} at ${sessionInfo.data.lastLogin}`
            );
          } else {
            toast.error('Could not verify session info');
          }
        } catch (err) {
          console.error('Session info fetch failed:', err);
          toast.success(isLogin ? 'Login successful!' : 'Registration successful!');
        }
      }
    } catch (error: any) {
      console.error('Passkey auth error:', error);
      handlePasskeyError(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePasskeyError = (error: any) => {
    if (error.name === 'InvalidStateError') toast.error('This passkey is already registered.');
    else if (error.name === 'NotAllowedError') toast.error('Authentication cancelled.');
    else if (error.name === 'NotSupportedError') promptDemoMode();
    else if (error.name === 'SecurityError') toast.error('Use HTTPS or localhost.');
    else promptDemoMode(error.response?.data?.error);
  };

  const promptDemoMode = (msg?: string) => {
    if (confirm(`${msg || 'WebAuthn failed.'} Try demo mode for testing?`)) handleDemoAuth();
    else toast.error('Authentication failed.');
  };

  const handleDemoAuth = () => {
    const demoUser: User = {
      id: 'demo-user-' + Date.now(),
      username: formData.username || 'Demo User',
      email: formData.email,
    };
    const demoToken = 'demo-token-' + Date.now();
    localStorage.setItem('token', demoToken);
    localStorage.setItem('user', JSON.stringify(demoUser));
    onLogin(demoUser);
    toast.success('Demo authentication successful!');
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    authType === 'passkey' ? handlePasskeyAuth(e) : handlePasswordAuth(e);
  };

  return (
    <div className="container">
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="card" style={{ maxWidth: '400px', width: '100%' }}>
          <div className="text-center mb-4">
            <Shield size={48} style={{ margin: '0 auto 16px', color: '#007bff' }} />
            <h1 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '8px' }}>
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </h1>
            <p className="text-muted">{isLogin ? 'Sign in to your account' : 'Set up your secure account'}</p>
          </div>

          {!webauthnSupported && authType === 'passkey' && (
            <div className="card" style={{ background: '#fff3cd', border: '1px solid #ffeaa7', marginBottom: '16px' }}>
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle size={16} color="#856404" />
                <span style={{ fontWeight: 600, color: '#856404' }}>Passkey Support</span>
              </div>
              <p style={{ fontSize: '14px', color: '#856404', marginBottom: '8px' }}>
                {webauthnError || 'Passkeys are not supported on this device'}
              </p>
              <button onClick={checkWebAuthnSupport} className="btn btn-secondary" style={{ fontSize: '12px', padding: '4px 8px' }}>
                Retry Check
              </button>
            </div>
          )}

          <div className="flex gap-2 mb-4" style={{ background: '#2a2a2a', padding: '4px', borderRadius: '8px' }}>
            <button
              type="button"
              onClick={() => setAuthType('password')}
              className={`btn ${authType === 'password' ? 'btn-success' : 'btn-secondary'}`}
              style={{ flex: 1, padding: '8px 16px', fontSize: '14px' }}
            >
              <Key size={16} /> Password
            </button>
            <button
              type="button"
              onClick={() => setAuthType('passkey')}
              className={`btn ${authType === 'passkey' ? 'btn-success' : 'btn-secondary'}`}
              style={{ flex: 1, padding: '8px 16px', fontSize: '14px' }}
              disabled={!webauthnSupported}
            >
              <Fingerprint size={16} /> Passkey
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="form-group">
                <label className="form-label">Username</label>
                <input type="text" name="username" value={formData.username} onChange={handleInputChange} className="form-input" placeholder="Enter your username" required />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="form-input" placeholder="Enter your email" required />
            </div>

            {authType === 'password' && (
              <div className="form-group">
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleInputChange} className="form-input" placeholder="Enter your password" required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#888', cursor: 'pointer' }}>
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
            )}

            <button type="submit" className="btn" style={{ width: '100%', marginTop: '16px' }} disabled={loading}>
              {loading ? (isLogin ? 'Signing in...' : 'Creating account...') : <>{authType === 'passkey' ? <Fingerprint size={16} /> : <Key size={16} />}{isLogin ? ' Sign In' : ' Create Account'}</>}
            </button>
          </form>

          <div className="text-center mt-4">
            <button type="button" onClick={() => setIsLogin(!isLogin)} style={{ background: 'none', border: 'none', color: '#007bff', cursor: 'pointer', textDecoration: 'underline' }}>
              {isLogin ? 'Create a new account' : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
