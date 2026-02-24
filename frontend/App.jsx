/**
 * App.jsx — RelayPoint root application shell
 *
 * Handles top-level routing between LoginForm and the authenticated
 * dashboard layout (Sidebar + TopBar + content area).
 */
import React, { useState } from 'react';
import useAuth from './src/hooks/useAuth';
import LoginForm from './src/components/LoginForm';
import Sidebar from './src/components/Sidebar';
import Dashboard from './src/components/Dashboard';

// ─── Top Bar ────────────────────────────────────────────────────────────────
function TopBar({ onMenuToggle, sidebarCollapsed }) {
  return (
    <header className="topbar">
        <button
          className="topbar__menu-btn icon-btn"
          onClick={onMenuToggle}
          aria-label="Toggle sidebar"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {sidebarCollapsed
              ? <path d="M3 12h18M3 6h18M3 18h18" />
              : <path d="M3 6h18M3 12h18M3 18h18" />}
          </svg>
        </button>

        <div className="topbar__brand">
          <span className="topbar__logo-mark" aria-hidden="true">RP</span>
          <span className="topbar__title">RelayPoint</span>
          <span className="topbar__badge badge badge--teal">OPS</span>
        </div>

        <nav className="topbar__actions">
          <button className="icon-btn topbar__notif" aria-label="Notifications">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <span className="topbar__notif-dot" />
          </button>
          <div className="topbar__avatar" aria-label="Profile">GM</div>
        </nav>
      </header>
  );
}

// ─── Authenticated Shell ─────────────────────────────────────────────────────
function AuthenticatedShell({ logout }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeSection, setActiveSection] = useState('dashboard');

  return (
      <div className={`app-shell ${sidebarCollapsed ? 'app-shell--collapsed' : ''}`}>
        <Sidebar
          collapsed={sidebarCollapsed}
          active={activeSection}
          onNavigate={setActiveSection}
          onLogout={logout}
        />
        <div className="app-main">
          <TopBar
            onMenuToggle={() => setSidebarCollapsed(prev => !prev)}
            sidebarCollapsed={sidebarCollapsed}
          />
          <main className="app-content" role="main">
            {activeSection === 'dashboard' && <Dashboard />}
            {activeSection !== 'dashboard' && (
              <div className="placeholder-panel">
                <div className="placeholder-panel__icon" aria-hidden="true">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="3" y="3" width="18" height="18" rx="3" />
                    <path d="M9 9h6M9 12h4" />
                  </svg>
                </div>
                <h2 className="placeholder-panel__title">
                  {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}
                </h2>
                <p className="placeholder-panel__sub">This module is coming soon.</p>
              </div>
            )}
          </main>
        </div>
      </div>
  );
}

// ─── Root App ────────────────────────────────────────────────────────────────
export default function App() {
  const { isAuthenticated, logout } = useAuth();

  return isAuthenticated ? (
    <AuthenticatedShell logout={logout} />
  ) : (
    <LoginForm />
  );
}
