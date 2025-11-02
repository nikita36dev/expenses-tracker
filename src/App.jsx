import { useState, useEffect } from 'react';
import { Header } from './components/Header/Header';
import { Dashboard } from './components/Dashboard/Dashboard';
import { Analytics } from './components/Charts/Analytics';
import { BudgetTracker } from './components/BudgetTracker/BudgetTracker';
import { Settings } from './components/Settings/Settings';
import { useTheme } from './utils/hooks/useTheme';
import { useTransactions } from './utils/hooks/useTransactions';
import { useBudget } from './utils/hooks/useBudget';
import { loadFromStorage } from './utils/localStorage';
import './styles/global.css';
import './styles/themes.css';
import './styles/responsive.css';

function App() {
  // ========== HOOKS ==========
  const { theme, toggleTheme } = useTheme();
  const {
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction
  } = useTransactions();
  const { budgets, setBudgetLimit } = useBudget();

  // ========== STATE ==========
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Load display settings from localStorage
  const [displaySettings, setDisplaySettings] = useState(() => {
    return loadFromStorage('expense_tracker_display_settings') || {
      showBalance: true,
      showNotifications: true,
      compactView: false
    };
  });

  // ========== EFFECTS ==========

  // Update CSS variables based on display settings
  useEffect(() => {
    try {
      if (displaySettings.compactView) {
        document.documentElement.style.setProperty('--compact-padding', '0.5rem');
        document.documentElement.style.setProperty('--compact-gap', '0.5rem');
      } else {
        document.documentElement.style.setProperty('--compact-padding', '1rem');
        document.documentElement.style.setProperty('--compact-gap', '1rem');
      }
    } catch (error) {
      console.error('Error setting CSS variables:', error);
    }
  }, [displaySettings.compactView]);

  // ========== HANDLERS ==========

  const handleAddTransaction = (formData) => {
    try {
      // Ensure amount is a number
      const cleanData = {
        ...formData,
        amount: parseFloat(formData.amount) || 0
      };

      const newTx = addTransaction(cleanData);

      // Show browser notification if enabled
      if (displaySettings.showNotifications && 'Notification' in window) {
        try {
          if (Notification.permission === 'granted') {
            new Notification('Transaction Added', {
              body: `${cleanData.type === 'income' ? '+' : '-'}₹${parseFloat(cleanData.amount).toLocaleString('en-IN')} - ${cleanData.description}`,
              tag: 'transaction-notification',
              requireInteraction: false
            });
          } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then(permission => {
              if (permission === 'granted') {
                new Notification('Transaction Added', {
                  body: `${cleanData.type === 'income' ? '+' : '-'}₹${parseFloat(cleanData.amount).toLocaleString('en-IN')} - ${cleanData.description}`,
                  tag: 'transaction-notification'
                });
              }
            });
          }
        } catch (notificationError) {
          console.warn('Notification not supported:', notificationError);
        }
      }

      return newTx;
    } catch (error) {
      console.error('Error adding transaction:', error);
      return null;
    }
  };

  const handleNavigate = (page) => {
    try {
      setCurrentPage(page);
      setMobileMenuOpen(false);
    } catch (error) {
      console.error('Error navigating:', error);
    }
  };

  const getTotalBalance = () => {
    try {
      return transactions.reduce((sum, t) => {
        if (!t || typeof t.amount !== 'number') return sum;
        
        if (t.type === 'income') return sum + t.amount;
        if (t.type === 'expense') return sum - t.amount;
        return sum;
      }, 0);
    } catch (error) {
      console.error('Error calculating balance:', error);
      return 0;
    }
  };

  const renderPage = () => {
    try {
      switch (currentPage) {
        case 'dashboard':
          return (
            <Dashboard
              transactions={transactions}
              onAddTransaction={handleAddTransaction}
              onUpdateTransaction={updateTransaction}
              onDeleteTransaction={deleteTransaction}
              budgets={budgets}
              displaySettings={displaySettings}
            />
          );
        case 'analytics':
          return (
            <Analytics 
              transactions={transactions}
              budgets={budgets}
            />
          );
        case 'budgets':
          return (
            <BudgetTracker
              budgets={budgets}
              onSetBudget={setBudgetLimit}
              transactions={transactions}
            />
          );
        case 'settings':
          return <Settings theme={theme} onThemeChange={toggleTheme} />;
        default:
          return (
            <Dashboard
              transactions={transactions}
              onAddTransaction={handleAddTransaction}
              onUpdateTransaction={updateTransaction}
              onDeleteTransaction={deleteTransaction}
              budgets={budgets}
              displaySettings={displaySettings}
            />
          );
      }
    } catch (error) {
      console.error('Error rendering page:', error);
      return (
        <div style={{ 
          padding: '2rem', 
          textAlign: 'center', 
          color: 'var(--text-danger)' 
        }}>
          <h2>Something went wrong</h2>
          <p>{error.message}</p>
          <button onClick={() => setCurrentPage('dashboard')}>
            Go to Dashboard
          </button>
        </div>
      );
    }
  };

  // ========== RENDER ==========
  return (
    <div className={`app theme-${theme} ${displaySettings.compactView ? 'compact-mode' : ''}`}>
      <Header
        theme={theme}
        onThemeChange={toggleTheme}
        onNavigate={handleNavigate}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        displaySettings={displaySettings}
        totalBalance={displaySettings.showBalance ? getTotalBalance() : null}
      />
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
