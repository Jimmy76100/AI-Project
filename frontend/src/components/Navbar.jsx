import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Activity, Database, BarChart3, LogOut, ShieldAlert, Sun, Moon } from 'lucide-react';

const Navbar = ({ toggleTheme, theme }) => {
  const { logout } = useContext(AuthContext);
  const location = useLocation();

  const getLinkClass = (path) => {
    return location.pathname === path 
      ? "nav-link active" 
      : "nav-link";
  };

  return (
    <nav style={{
      display: 'flex',
      alignItems: 'center',
      padding: '16px 40px',
      background: 'var(--nav-bg)',
      backdropFilter: 'blur(10px)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginRight: '40px' }}>
        <div style={{ background: 'var(--accent)', padding: '8px', borderRadius: '8px', display: 'flex' }}>
          <ShieldAlert size={24} color="var(--btn-text)" />
        </div>
        <div>
          <h2 style={{ fontSize: '18px', margin: 0 }}>AI Fraud Detector</h2>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Decision Tree Model</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '20px', flex: 1 }}>
        <Link to="/dashboard" className={getLinkClass('/dashboard')} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: location.pathname === '/dashboard' ? 'var(--accent)' : 'var(--text-main)', fontWeight: 600 }}>
          <Activity size={18} /> Predictor
        </Link>
        <Link to="/data" className={getLinkClass('/data')} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: location.pathname === '/data' ? 'var(--accent)' : 'var(--text-main)', fontWeight: 600 }}>
          <Database size={18} /> Training Data
        </Link>
        <Link to="/insights" className={getLinkClass('/insights')} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: location.pathname === '/insights' ? 'var(--accent)' : 'var(--text-main)', fontWeight: 600 }}>
          <BarChart3 size={18} /> Model Insights
        </Link>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button onClick={toggleTheme} style={{
          background: 'transparent',
          border: '1px solid var(--border)',
          color: 'var(--text-main)',
          padding: '8px 12px',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer',
          transition: '0.2s',
        }} onMouseOver={(e) => e.target.style.background = 'var(--glass-overlay-hover)'} onMouseOut={(e) => e.target.style.background = 'transparent'}>
          {theme === 'dark' ? <><Sun size={16} /> Light</> : <><Moon size={16} /> Dark</>}
        </button>

        <button onClick={logout} style={{
          background: 'var(--danger)',
          border: '1px solid var(--danger)',
          color: 'var(--btn-text)',
          padding: '8px 16px',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer',
          transition: '0.2s',
        }} onMouseOver={(e) => e.target.style.opacity = '0.8'} onMouseOut={(e) => e.target.style.opacity = '1'}>
          <LogOut size={16} /> Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
