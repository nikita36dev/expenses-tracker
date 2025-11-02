import { Menu, X, Sun, Eye, Moon } from 'lucide-react';
import { useState } from 'react';
import './header.css';

export const Header = ({ 
  theme, 
  onThemeChange, 
  onNavigate, 
  mobileMenuOpen, 
  setMobileMenuOpen,
  displaySettings,
  totalBalance 
}) => {
  const handleNavClick = (page) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="header">
      <div className="header-content">
        <div className="header-brand">
          <h1>ExpenseTracker</h1>
        </div>

        {/* Show Balance if enabled */}
        {displaySettings?.showBalance && totalBalance !== null && (
          <div className="header-balance">
            <span className="balance-label">Balance</span>
            <span className={`balance-amount ${totalBalance >= 0 ? 'positive' : 'negative'}`}>
              ₹{Math.abs(totalBalance).toLocaleString('en-IN')}
            </span>
          </div>
        )}

        {/* Desktop Navigation */}
        <nav className="header-nav desktop-nav">
          <button className="nav-item" onClick={() => handleNavClick('dashboard')}>
            Dashboard
          </button>
          <button className="nav-item" onClick={() => handleNavClick('analytics')}>
            Analytics
          </button>
          <button className="nav-item" onClick={() => handleNavClick('budgets')}>
            Budgets
          </button>
          <button className="nav-item" onClick={() => handleNavClick('settings')}>
            Settings
          </button>
        </nav>

        <div className="header-actions">
          <ThemeSelector theme={theme} onThemeChange={onThemeChange} />

          {/* Hamburger Button - Mobile Only */}
          <button
            className="btn-hamburger"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            title="Menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation - Slide from side */}
      <nav className={`header-nav mobile-nav ${mobileMenuOpen ? 'active' : ''}`}>
        <button className="nav-item" onClick={() => handleNavClick('dashboard')}>
          Dashboard
        </button>
        <button className="nav-item" onClick={() => handleNavClick('analytics')}>
          Analytics
        </button>
        <button className="nav-item" onClick={() => handleNavClick('budgets')}>
          Budgets
        </button>
        <button className="nav-item" onClick={() => handleNavClick('settings')}>
          Settings
        </button>
      </nav>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="mobile-menu-overlay" onClick={() => setMobileMenuOpen(false)} />
      )}
    </header>
  );
};

const ThemeSelector = ({ theme, onThemeChange }) => {
  const [showOptions, setShowOptions] = useState(false);

  const themes = [
    { id: 'daylight', label: 'Daylight', icon: Sun },
    { id: 'eyecare', label: 'Eye Protection', icon: Eye },
    { id: 'dark', label: 'Dark Mode', icon: Moon }
  ];

  return (
    <div className="theme-selector">
      <button
        className="btn-icon"
        onClick={() => setShowOptions(!showOptions)}
        title={`Current: ${theme}`}
      >
        {themes.find(t => t.id === theme)?.icon &&
          (() => {
            const Icon = themes.find(t => t.id === theme).icon;
            return <Icon size={20} />;
          })()
        }
      </button>

      {showOptions && (
        <div className="theme-menu">
          {themes.map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                className={`theme-option ${theme === t.id ? 'active' : ''}`}
                onClick={() => {
                  onThemeChange(t.id);
                  setShowOptions(false);
                }}
              >
                <Icon size={16} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
