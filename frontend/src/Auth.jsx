import React, { useState } from 'react';
import './Auth.css';

const Auth = ({ setToken }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [signupStep, setSignupStep] = useState(1); // 1: Email, 2: OTP & Password
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/v1/auth/request-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        setSignupStep(2);
      } else {
        setError(data.detail || 'Failed to send code');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const url = isLogin ? '/api/v1/auth/login' : '/api/v1/auth/signup';
    
    try {
      let body;
      let headers = {};

      if (isLogin) {
        body = new URLSearchParams();
        body.append('username', email);
        body.append('password', password);
        headers['Content-Type'] = 'application/x-www-form-urlencoded';
      } else {
        body = JSON.stringify({ email, password, code });
        headers['Content-Type'] = 'application/json';
      }

      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: body,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || 'Authentication failed');
      }

      const data = await res.json();
      
      if (isLogin) {
        localStorage.setItem('token', data.access_token);
        setToken(data.access_token);
      } else {
        setIsLogin(true);
        setSignupStep(1);
        setCode('');
        setPassword('');
        alert("Account created! Please log in.");
      }
    } catch (err) {
      setError(err.message || 'Connection error');
    } finally {
      setLoading(false);
    }
  };

  const renderLoginForm = () => (
    <form className="auth-form" onSubmit={handleSubmit}>
      {error && <div className="auth-error">⚠️ {error}</div>}
      
      <div className="input-group">
        <label>Email Address</label>
        <input 
          type="email" 
          placeholder="name@company.com" 
          required 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="input-group">
        <label>Password</label>
        <input 
          type="password" 
          placeholder="••••••••" 
          required 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <button type="submit" className="auth-submit" disabled={loading}>
        {loading ? 'Processing...' : 'Sign In'}
      </button>
    </form>
  );

  const renderSignupStep1 = () => (
    <form className="auth-form" onSubmit={handleRequestCode}>
      {error && <div className="auth-error">⚠️ {error}</div>}
      
      <div className="input-group">
        <label>Email Address</label>
        <input 
          type="email" 
          placeholder="name@company.com" 
          required 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <button type="submit" className="auth-submit" disabled={loading}>
        {loading ? 'Sending...' : 'Send Verification Code'}
      </button>
    </form>
  );

  const renderSignupStep2 = () => (
    <form className="auth-form" onSubmit={handleSubmit}>
      {error && <div className="auth-error">⚠️ {error}</div>}
      
      <div className="input-group">
        <label>Verification Code (Sent to {email})</label>
        <input 
          type="text" 
          placeholder="6-digit code" 
          required 
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
      </div>

      <div className="input-group">
        <label>Create Password</label>
        <input 
          type="password" 
          placeholder="••••••••" 
          required 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <button type="submit" className="auth-submit" disabled={loading}>
        {loading ? 'Processing...' : 'Create Account'}
      </button>
      
      <button type="button" className="auth-back" onClick={() => setSignupStep(1)}>
        Change Email
      </button>
    </form>
  );

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 4V2"/><path d="M15 16v-2"/><path d="M8 9h2"/><path d="M20 9h2"/><path d="M17.8 11.8 19 13"/><path d="M15 9h0"/><path d="M17.8 6.2 19 5"/><path d="m3 21 9-9"/><path d="M12.2 6.2 11 5"/></svg>
            <span>Lumina AI</span>
          </div>
          <h1>{isLogin ? 'Welcome Back' : (signupStep === 1 ? 'Create Account' : 'Verify Email')}</h1>
          <p>
            {isLogin 
              ? 'Sign in to access your translations' 
              : (signupStep === 1 
                  ? 'Start translating your images instantly' 
                  : 'Enter the code printed in the server console')}
          </p>
        </div>

        {isLogin 
          ? renderLoginForm() 
          : (signupStep === 1 ? renderSignupStep1() : renderSignupStep2())
        }

        <div className="auth-footer">
          {isLogin ? (
            <p>Don't have an account? <span onClick={() => {
              setIsLogin(false);
              setSignupStep(1);
              setError(null);
            }}>Sign Up</span></p>
          ) : (
            <p>Already have an account? <span onClick={() => {
              setIsLogin(true);
              setError(null);
            }}>Log In</span></p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
