import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';
import '../styles/Auth.css';

const AuthLayout = ({ children, title, subtitle }) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="auth-page">
      <div className="auth-visual-panel">
        <div className="visual-content">
          <h1>HireSmart AI</h1>
          <p className="tagline">Smart Resume Screening Made Easy</p>
          <div className="abstract-shape shape-1"></div>
          <div className="abstract-shape shape-2"></div>
          <div className="motivational-text">
            "Streamline your recruitment process with AI-powered ranking."
          </div>
        </div>
      </div>
      <div className="auth-form-panel">
        <button onClick={toggleTheme} className="auth-theme-toggle" title="Toggle Theme">
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        <div className="form-container fade-in">
          <div className="auth-card">
            <div className="auth-header">
              <h2>{title}</h2>
              {subtitle && <p className="subtitle">{subtitle}</p>}
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
