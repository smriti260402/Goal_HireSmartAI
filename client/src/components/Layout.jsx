import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Upload, LogOut, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import '../styles/Layout.css';

const Layout = ({ children }) => {
  const { logout, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="logo">HireSmart AI</div>
        <nav>
          <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>
            <LayoutDashboard size={20} /> <span>Dashboard</span>
          </NavLink>
          <NavLink to="/create-job" className={({ isActive }) => isActive ? 'active' : ''}>
            <PlusCircle size={20} /> <span>Create Job</span>
          </NavLink>
          <NavLink to="/upload" className={({ isActive }) => isActive ? 'active' : ''}>
            <Upload size={20} /> <span>Upload</span>
          </NavLink>
        </nav>
        <button onClick={handleLogout} className="logout-btn">
          <LogOut size={20} /> <span>Logout</span>
        </button>
      </aside>
      <main className="main-content">
        <header className="header">
          <h1>Welcome, {user?.name || 'Recruiter'}</h1>
          <div className="header-actions">
            <button onClick={toggleTheme} className="theme-toggle" title="Toggle Theme">
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
          </div>
        </header>
        <div className="content">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
