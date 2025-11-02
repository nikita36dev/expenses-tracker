import { useState } from 'react';
import { Download, Upload, Trash2, Info } from 'lucide-react';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle';
import { AlertModal } from '../Alert/AlertModal';
import { clearAllStorage, loadFromStorage, saveToStorage, STORAGE_KEYS } from '../../utils/localStorage';
import './settings.css';
import { ConfirmDialog } from '../Alert/ConfirmDialog';

export const Settings = ({ theme, onThemeChange }) => {
  const [showClearAlert, setShowClearAlert] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSuccessAlert, setShowSuccessAlert] = useState(null);

  // Display Settings State
  const [displaySettings, setDisplaySettings] = useState(() => {
    const saved = loadFromStorage('expense_tracker_display_settings');
    return saved || {
      showBalance: true,
      showNotifications: true,
      compactView: false
    };
  });

  const transactionCount = loadFromStorage(STORAGE_KEYS.TRANSACTIONS, []).length;
  const budgetCount = Object.keys(loadFromStorage(STORAGE_KEYS.BUDGETS, {})).length;

  // Save display settings with actual functionality
  const handleDisplaySettingChange = (setting, value) => {
    const newSettings = {
      ...displaySettings,
      [setting]: value
    };
    setDisplaySettings(newSettings);
    saveToStorage('expense_tracker_display_settings', newSettings);

    // Show feedback
    setShowSuccessAlert({
      type: 'success',
      title: 'Setting Updated',
      message: `${setting === 'showBalance' ? 'Balance visibility' : setting === 'showNotifications' ? 'Notifications' : 'Compact view'} has been ${value ? 'enabled' : 'disabled'}.`
    });

    // Close alert after 2 seconds
    setTimeout(() => setShowSuccessAlert(null), 2000);
  };

  const handleExportData = () => {
    const transactions = loadFromStorage(STORAGE_KEYS.TRANSACTIONS, []);
    const budgets = loadFromStorage(STORAGE_KEYS.BUDGETS, {});

    const dataToExport = {
      transactions,
      budgets,
      exportDate: new Date().toISOString()
    };

    const dataStr = JSON.stringify(dataToExport, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `expense-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setShowSuccessAlert({
      type: 'success',
      title: 'Export Successful',
      message: 'Your data has been exported successfully!'
    });

    setTimeout(() => setShowSuccessAlert(null), 2000);
  };

  const handleImportData = (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const content = e.target?.result;
      const importedData = JSON.parse(content);

      if (importedData.transactions && importedData.budgets) {
        // GET EXISTING DATA
        const existingTransactions = loadFromStorage(STORAGE_KEYS.TRANSACTIONS, []);
        const existingBudgets = loadFromStorage(STORAGE_KEYS.BUDGETS, {});

        // MERGE TRANSACTIONS
        const mergedTransactions = [
          ...existingTransactions,
          ...importedData.transactions.map(t => ({
            ...t,
            id: Date.now() + Math.random() // Ensure unique IDs
          }))
        ];

        // MERGE BUDGETS (New ones override old ones)
        const mergedBudgets = {
          ...existingBudgets,
          ...importedData.budgets
        };

        // SAVE MERGED DATA
        localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(mergedTransactions));
        localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(mergedBudgets));

        setShowSuccessAlert({
          type: 'success',
          title: 'Import Successful',
          message: `${importedData.transactions.length} transactions imported and merged successfully! Please refresh the page.`
        });

        setTimeout(() => window.location.reload(), 2000);
      } else {
        setShowSuccessAlert({
          type: 'error',
          title: 'Import Failed',
          message: 'Invalid file format. Please export from ExpenseTracker.'
        });
      }
    } catch (error) {
      setShowSuccessAlert({
        type: 'error',
        title: 'Import Error',
        message: 'Error reading file. Please try again.'
      });
    }
  };
  reader.readAsText(file);
};


  const handleClearData = () => {
    setShowDeleteConfirm(false);
    clearAllStorage();
    setShowClearAlert(true);
    setTimeout(() => {
      window.location.reload();
    }, 2000);
  };

  return (
    <div className="settings-container">
      <div className="container">
        <h2>Settings</h2>

        <div className="settings-grid">
          {/* Theme Settings */}
          <div className="settings-card">
            <div className="settings-header">
              <h3>Appearance</h3>
              <p className="text-secondary">Choose your preferred color theme</p>
            </div>
            <ThemeToggle theme={theme} onThemeChange={onThemeChange} />
          </div>

          {/* Display Settings */}
          <div className="settings-card">
            <div className="settings-header">
              <h3>Display Options</h3>
              <p className="text-secondary">Customize your viewing preferences</p>
            </div>
            <div className="settings-option-group">
              <div className="settings-option">
                <div className="option-label">
                  <span className="label-text">Show balance in header</span>
                  <p className="label-description">Display total balance at the top</p>
                </div>
                <Toggle
                  checked={displaySettings.showBalance}
                  onChange={(value) => handleDisplaySettingChange('showBalance', value)}
                />
              </div>

              <div className="settings-option">
                <div className="option-label">
                  <span className="label-text">Show transaction notifications</span>
                  <p className="label-description">Get alerts when adding transactions</p>
                </div>
                <Toggle
                  checked={displaySettings.showNotifications}
                  onChange={(value) => handleDisplaySettingChange('showNotifications', value)}
                />
              </div>

              <div className="settings-option">
                <div className="option-label">
                  <span className="label-text">Use compact view</span>
                  <p className="label-description">Reduce spacing for more information</p>
                </div>
                <Toggle
                  checked={displaySettings.compactView}
                  onChange={(value) => handleDisplaySettingChange('compactView', value)}
                />
              </div>
            </div>
          </div>

          {/* Data & Backup */}
          <div className="settings-card">
            <div className="settings-header">
              <h3>Backup & Import</h3>
              <p className="text-secondary">Export or import your data</p>
            </div>
            <div className="settings-actions">
              <button className="btn-secondary" onClick={handleExportData}>
                <Download size={16} />
                Export Data
              </button>
              <label className="btn-secondary file-input-label">
                <Upload size={16} />
                Import Data
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportData}
                  style={{ display: 'none' }}
                />
              </label>
              <button
                className="btn-danger"
                onClick={() => setShowDeleteConfirm(true)}
              >
                <Trash2 size={16} />
                Clear All Data
              </button>
            </div>
          </div>

          {/* Statistics */}
          <div className="settings-card">
            <div className="settings-header">
              <h3>Statistics</h3>
              <p className="text-secondary">Your data overview</p>
            </div>
            <div className="stats-list">
              <div className="stat-item">
                <span>Total Transactions</span>
                <strong>{transactionCount}</strong>
              </div>
              <div className="stat-item">
                <span>Active Budgets</span>
                <strong>{budgetCount}</strong>
              </div>
              <div className="stat-item">
                <span>Storage Used</span>
                <strong>Local Storage</strong>
              </div>
            </div>
          </div>

          {/* About */}
          <div className="settings-card">
            <div className="settings-header">
              <h3>About</h3>
              <p className="text-secondary">App information</p>
            </div>
            <div className="about-info">
              <div className="info-row">
                <span>App Name</span>
                <strong>ExpenseTracker</strong>
              </div>
              <div className="info-row">
                <span>Version</span>
                <strong>1.0.0</strong>
              </div>
              <div className="info-row">
                <span>Built with</span>
                <strong>React + Vite</strong>
              </div>
              <div className="info-row">
                <span>Icons</span>
                <strong>Lucide React (SVG)</strong>
              </div>
            </div>
          </div>

          {/* Help & Support */}
          <div className="settings-card">
            <div className="settings-header">
              <h3>Help & Support</h3>
              <p className="text-secondary">Quick tips and guides</p>
            </div>
            <div className="help-list">
              <div className="help-item">
                <Info size={16} />
                <div>
                  <strong>Add Transactions</strong>
                  <p>Use Dashboard to add income or expense transactions with categories</p>
                </div>
              </div>
              <div className="help-item">
                <Info size={16} />
                <div>
                  <strong>Set Budgets</strong>
                  <p>Go to Budgets section to set spending limits for each category</p>
                </div>
              </div>
              <div className="help-item">
                <Info size={16} />
                <div>
                  <strong>View Analytics</strong>
                  <p>Check Analytics for charts, trends, and detailed spending reports</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showClearAlert && (
        <AlertModal
          type="success"
          title="Data Cleared"
          message="All data has been cleared successfully. Redirecting..."
          onClose={() => setShowClearAlert(false)}
        />
      )}

      {showDeleteConfirm && (
        <ConfirmDialog
          title="Clear All Data"
          message="Are you sure you want to clear all data? This action cannot be undone."
          onConfirm={handleClearData}
          onCancel={() => setShowDeleteConfirm(false)}
          confirmText="Clear All"
          type="warning"
        />
      )}

      {showSuccessAlert && (
        <AlertModal
          type={showSuccessAlert.type}
          title={showSuccessAlert.title}
          message={showSuccessAlert.message}
          onClose={() => setShowSuccessAlert(null)}
        />
      )}
    </div>
  );
};

// iPhone Style Toggle Component
const Toggle = ({ checked, onChange }) => {
  return (
    <button
      className={`toggle-switch ${checked ? 'active' : ''}`}
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
      title={checked ? 'On' : 'Off'}
    >
      <span className="toggle-circle" />
    </button>
  );
};
