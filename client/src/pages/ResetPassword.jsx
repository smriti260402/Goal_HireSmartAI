import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Key } from 'lucide-react';
import api from '../utils/api';
import AuthLayout from '../components/AuthLayout';
import '../styles/Auth.css';

const ResetPassword = () => {
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/reset-password', { token, newPassword });
      setMessage('Password reset successful! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Reset Password" subtitle="Choose a strong new password for your account">
      {message && <div className="success-msg fade-in">{message}</div>}
      {error && <div className="error-msg fade-in">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Reset Token</label>
          <div className="password-input-wrapper">
            <input 
              type="text" 
              placeholder="Enter your token" 
              value={token} 
              onChange={(e) => setToken(e.target.value)} 
              required 
            />
            <div className="toggle-password" style={{ opacity: 0.3 }}>
              <Key size={18} />
            </div>
          </div>
        </div>
        <div className="form-group">
          <label>New Password</label>
          <div className="password-input-wrapper">
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder="••••••••" 
              value={newPassword} 
              onChange={(e) => setNewPassword(e.target.value)} 
              required 
            />
            <button 
              type="button" 
              className="toggle-password" 
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        <button type="submit" className="btn-primary auth-btn" disabled={loading}>
          {loading ? <Loader2 className="spinner" size={18} /> : 'Reset Password'}
        </button>
      </form>
    </AuthLayout>
  );
};

export default ResetPassword;
