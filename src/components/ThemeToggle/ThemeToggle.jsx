import './theme-toggle.css';

export const ThemeToggle = ({ theme, onThemeChange }) => {
  const themes = [
    { id: 'daylight', label: 'Daylight' },
    { id: 'eyecare', label: 'Eye Protection' },
    { id: 'dark', label: 'Dark' }
  ];

  return (
    <div className="theme-toggle">
      {themes.map(t => (
        <button
          key={t.id}
          className={`toggle-btn ${theme === t.id ? 'active' : ''}`}
          onClick={() => onThemeChange(t.id)}
          title={t.label}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
};
