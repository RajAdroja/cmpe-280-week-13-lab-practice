/**
 * App.tsx — CMPE 280 Week 13, Copilot Demo Starter
 *
 * Wraps the LoginForm with a branded page layout.
 * Demonstrates how Copilot accelerates UI scaffolding
 * while humans own accessibility and design decisions.
 */

import { useState } from 'react';
import { LoginForm } from './components/Form';

function App() {
  const [darkMode, setDarkMode] = useState(true);

  return (
    <div
      className="app-wrapper"
      data-theme={darkMode ? 'dark' : 'light'}
      style={
        !darkMode
          ? {
              '--color-bg': 'hsl(220, 20%, 96%)',
              '--color-surface': 'hsl(0, 0%, 100%)',
              '--color-surface2': 'hsl(220, 15%, 94%)',
              '--color-border': 'hsl(220, 15%, 85%)',
              '--color-text': 'hsl(220, 20%, 12%)',
              '--color-text-muted': 'hsl(220, 10%, 44%)',
              '--color-text-dim': 'hsl(220, 10%, 60%)',
              '--gradient-hero': 'linear-gradient(135deg, hsl(250, 30%, 94%) 0%, hsl(285, 30%, 96%) 100%)',
            } as React.CSSProperties
          : undefined
      }
    >
      {/* Skip navigation link for screen readers */}
      <a href="#login-form" className="skip-link">Skip to login form</a>

      {/* Dark mode toggle */}
      <button
        id="theme-toggle-btn"
        onClick={() => setDarkMode(d => !d)}
        aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        aria-pressed={!darkMode}
        style={{
          position: 'fixed',
          top: '1rem',
          right: '1rem',
          background: 'var(--color-surface)',
          border: '1.5px solid var(--color-border)',
          borderRadius: '50%',
          width: '42px',
          height: '42px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.1rem',
          color: 'var(--color-text)',
          boxShadow: 'var(--shadow-md)',
          transition: 'all 250ms ease',
          zIndex: 100,
        }}
      >
        {darkMode ? '☀️' : '🌙'}
      </button>

      <main id="main-content" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div className="page-card">
          {/* Brand header */}
          <header className="brand-header">
            <div className="brand-icon" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <h1 className="brand-title" id="form-title">SecureLogin</h1>
            <p className="brand-subtitle">Sign in to your account</p>
          </header>

          {/* Login Form — Part 1 Deliverable */}
          <LoginForm />
        </div>
      </main>

      {/* Copilot watermark badge */}
      <div className="copilot-badge" role="note" aria-label="Built with GitHub Copilot assistance">
        <span className="copilot-dot" aria-hidden="true" />
        Built with GitHub Copilot — CMPE 280 Week 13
      </div>
    </div>
  );
}

export default App;
