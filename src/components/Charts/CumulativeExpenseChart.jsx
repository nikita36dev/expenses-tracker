import { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PREDEFINED_CATEGORIES, getCategoryLabel } from '../../utils/constants';
import { loadFromStorage } from '../../utils/localStorage';
import './cumulative-chart.css';

export const CumulativeExpenseChart = ({ transactions, budgets = {}, budgetPeriods = {} }) => {
  // Load budget periods from localStorage
  const currentBudgetPeriods = useMemo(() => {
    const stored = loadFromStorage('expense_tracker_budget_periods', {});
    return Object.keys(stored).length > 0 ? stored : budgetPeriods;
  }, [budgetPeriods]);

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedWeekStart, setSelectedWeekStart] = useState(() => {
    const date = new Date();
    const dayOfWeek = date.getDay();
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - dayOfWeek);
    return weekStart.toISOString().split('T')[0];
  });
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewPeriod, setViewPeriod] = useState('day');

  // Get transactions for current view
  const viewTransactions = useMemo(() => {
    let filtered = transactions.filter(t => t.type === 'expense');

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(t => t.category === selectedCategory);
    }

    if (viewPeriod === 'day') {
      filtered = filtered.filter(t => t.date === selectedDate);
    } else if (viewPeriod === 'week') {
      const weekEnd = new Date(selectedWeekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      filtered = filtered.filter(t => {
        const tDate = new Date(t.date);
        return tDate >= new Date(selectedWeekStart) && tDate <= weekEnd;
      });
    } else if (viewPeriod === 'month') {
      filtered = filtered.filter(t => t.date.slice(0, 7) === selectedMonth);
    } else if (viewPeriod === 'year') {
      filtered = filtered.filter(t => t.date.slice(0, 4) === selectedYear);
    }

    // Sort by date (chronologically)
    return filtered.sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return dateA - dateB;
    });
  }, [transactions, selectedCategory, viewPeriod, selectedDate, selectedWeekStart, selectedMonth, selectedYear]);

  // Build chart data
  const chartData = useMemo(() => {
    if (viewTransactions.length === 0) return [];

    const data = [];
    let cumulative = 0;

    if (viewPeriod === 'day') {
      // Sort by index (order of transactions throughout the day)
      viewTransactions.forEach((t, index) => {
        cumulative += parseFloat(t.amount || 0);
        
        // Create time display based on transaction number
        // 0-9 = 00:00-00:54, 10-19 = 01:00-01:54, etc
        const hours = Math.floor(index / 6);
        const minutes = (index % 6) * 10;
        const time = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

        data.push({
          time,
          value: cumulative,
          description: t.description,
          amount: parseFloat(t.amount || 0),
          index
        });
      });
    } else if (viewPeriod === 'week') {
      const dayMap = {};
      const dayOrder = [];

      viewTransactions.forEach(t => {
        const date = t.date;
        if (!dayMap[date]) {
          dayMap[date] = 0;
          dayOrder.push(date);
        }
        dayMap[date] += parseFloat(t.amount || 0);
      });

      dayOrder.sort().forEach(date => {
        cumulative += dayMap[date];
        const dateObj = new Date(date);

        data.push({
          label: dateObj.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
          value: cumulative,
          date
        });
      });
    } else if (viewPeriod === 'month') {
      const dayMap = {};
      const dayOrder = [];

      viewTransactions.forEach(t => {
        const date = t.date;
        if (!dayMap[date]) {
          dayMap[date] = 0;
          dayOrder.push(date);
        }
        dayMap[date] += parseFloat(t.amount || 0);
      });

      dayOrder.sort().forEach(date => {
        cumulative += dayMap[date];
        const dateObj = new Date(date);

        data.push({
          label: dateObj.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
          value: cumulative,
          date
        });
      });
    } else if (viewPeriod === 'year') {
      const monthMap = {};
      const monthOrder = [];

      viewTransactions.forEach(t => {
        const month = t.date.slice(0, 7);
        if (!monthMap[month]) {
          monthMap[month] = 0;
          monthOrder.push(month);
        }
        monthMap[month] += parseFloat(t.amount || 0);
      });

      monthOrder.sort().forEach(month => {
        cumulative += monthMap[month];
        const monthDate = new Date(month + '-01');

        data.push({
          label: monthDate.toLocaleDateString('en-IN', { month: 'short' }),
          value: cumulative,
          month
        });
      });
    }

    return data;
  }, [viewTransactions, viewPeriod]);

  // Calculate budget - Show all categories budget when "all" is selected
  const getBudgetValue = useMemo(() => {
    let totalBudget = 0;

    if (selectedCategory === 'all') {
      // Sum all budgets for all categories for current view period
      Object.keys(currentBudgetPeriods).forEach(catId => {
        const periods = currentBudgetPeriods[catId];
        if (periods && typeof periods === 'object') {
          if (viewPeriod === 'day') {
            totalBudget += parseFloat(periods.daily) || 0;
          } else if (viewPeriod === 'week') {
            totalBudget += parseFloat(periods.weekly) || 0;
          } else if (viewPeriod === 'month') {
            totalBudget += parseFloat(periods.monthly) || 0;
          } else if (viewPeriod === 'year') {
            totalBudget += parseFloat(periods.yearly) || 0;
          }
        }
      });
      return totalBudget;
    } else {
      // Get specific category budget
      const periods = currentBudgetPeriods[selectedCategory];
      if (!periods || typeof periods !== 'object') {
        return 0;
      }

      if (viewPeriod === 'day') {
        return parseFloat(periods.daily) || 0;
      } else if (viewPeriod === 'week') {
        return parseFloat(periods.weekly) || 0;
      } else if (viewPeriod === 'month') {
        return parseFloat(periods.monthly) || 0;
      } else if (viewPeriod === 'year') {
        return parseFloat(periods.yearly) || 0;
      }
    }

    return 0;
  }, [selectedCategory, currentBudgetPeriods, viewPeriod]);

  // Navigation handlers
  const handlePrevDay = () => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() - 1);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + 1);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  const handlePrevWeek = () => {
    const date = new Date(selectedWeekStart);
    date.setDate(date.getDate() - 7);
    setSelectedWeekStart(date.toISOString().split('T')[0]);
  };

  const handleNextWeek = () => {
    const date = new Date(selectedWeekStart);
    date.setDate(date.getDate() + 7);
    setSelectedWeekStart(date.toISOString().split('T')[0]);
  };

  const handlePrevMonth = () => {
    const date = new Date(selectedMonth + '-01');
    date.setMonth(date.getMonth() - 1);
    setSelectedMonth(date.toISOString().slice(0, 7));
  };

  const handleNextMonth = () => {
    const date = new Date(selectedMonth + '-01');
    date.setMonth(date.getMonth() + 1);
    setSelectedMonth(date.toISOString().slice(0, 7));
  };

  const handlePrevYear = () => {
    setSelectedYear((parseInt(selectedYear) - 1).toString());
  };

  const handleNextYear = () => {
    setSelectedYear((parseInt(selectedYear) + 1).toString());
  };

  // Get display labels
  const getDisplayLabel = () => {
    if (viewPeriod === 'day') {
      return new Date(selectedDate).toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } else if (viewPeriod === 'week') {
      const weekEnd = new Date(selectedWeekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      return `${new Date(selectedWeekStart).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}`;
    } else if (viewPeriod === 'month') {
      return new Date(selectedMonth + '-01').toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric'
      });
    } else {
      return `Year ${selectedYear}`;
    }
  };

  // Get navigation functions
  const getPrevFunc = () => {
    if (viewPeriod === 'day') return handlePrevDay;
    if (viewPeriod === 'week') return handlePrevWeek;
    if (viewPeriod === 'month') return handlePrevMonth;
    if (viewPeriod === 'year') return handlePrevYear;
  };

  const getNextFunc = () => {
    if (viewPeriod === 'day') return handleNextDay;
    if (viewPeriod === 'week') return handleNextWeek;
    if (viewPeriod === 'month') return handleNextMonth;
    if (viewPeriod === 'year') return handleNextYear;
  };

  const totalSpent = viewTransactions.reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
  
  const budgetPercentage = getBudgetValue > 0 
    ? parseFloat(((totalSpent / getBudgetValue) * 100).toFixed(1))
    : 0;

  const budgetStatus = getBudgetValue > 0 
    ? budgetPercentage
    : 'N/A';

  const remaining = getBudgetValue > 0 
    ? Math.max(0, getBudgetValue - totalSpent)
    : 0;

  return (
    <div className="cumulative-chart-container">
      <div className="chart-controls">
        <div className="month-nav">
          <button className="btn-nav" onClick={getPrevFunc()} title="Previous">
            <ChevronLeft size={20} />
          </button>
          <span className="month-display">{getDisplayLabel()}</span>
          <button className="btn-nav" onClick={getNextFunc()} title="Next">
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="view-selector">
          <label>View:</label>
          <div className="button-group">
            {['day', 'week', 'month', 'year'].map(period => (
              <button
                key={period}
                className={`view-btn ${viewPeriod === period ? 'active' : ''}`}
                onClick={() => setViewPeriod(period)}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="category-filter">
          <label htmlFor="category-select">Category:</label>
          <select 
            id="category-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="all">All Categories</option>
            {PREDEFINED_CATEGORIES.expense.map(cat => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="chart-stats">
        <div className="stat">
          <span className="stat-label">Total Spent</span>
          <span className="stat-value">₹{totalSpent.toLocaleString('en-IN')}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Budget {selectedCategory === 'all' ? '(Total)' : `(${getCategoryLabel(selectedCategory)})`}</span>
          <span className="stat-value">₹{getBudgetValue.toLocaleString('en-IN')}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Usage</span>
          <span className={`stat-value ${budgetStatus !== 'N/A' && budgetPercentage >= 100 ? 'exceeded' : ''}`}>
            {budgetStatus !== 'N/A' ? `${budgetStatus}%` : 'No Budget'}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Remaining</span>
          <span className={`stat-value ${getBudgetValue > 0 && remaining < 0 ? 'exceeded' : ''}`}>
            ₹{remaining.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <div className="chart-wrapper">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 0, bottom: viewPeriod === 'day' ? 60 : 40 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis 
                dataKey={viewPeriod === 'day' ? 'time' : 'label'} 
                stroke="var(--text-tertiary)"
                angle={viewPeriod === 'day' ? -45 : -30}
                textAnchor="end"
                height={viewPeriod === 'day' ? 80 : 60}
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                stroke="var(--text-tertiary)"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                  borderRadius: '4px'
                }}
                formatter={(value, name) => {
                  if (name === 'value') return `₹${value.toLocaleString('en-IN')}`;
                  if (name === 'Budget') return `₹${value.toLocaleString('en-IN')}`;
                  return value;
                }}
              />
              <Legend wrapperStyle={{ paddingTop: '1rem' }} />
              
              {/* Cumulative Line */}
              <Line
                type="monotone"
                dataKey="value"
                stroke="var(--color-success)"
                strokeWidth={3}
                name="Cumulative Expense"
                dot={{ fill: 'var(--color-success)', r: 5 }}
                activeDot={{ r: 7 }}
                isAnimationActive={true}
              />

              {/* Budget Line - Shows for all and specific categories */}
              {getBudgetValue > 0 && (
                <Line
                  type="linear"
                  dataKey={() => getBudgetValue}
                  stroke="var(--color-primary)"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  name={selectedCategory === 'all' ? 'Total Budget' : `${getCategoryLabel(selectedCategory)} Budget`}
                  dot={false}
                  isAnimationActive={false}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="empty-chart">
            <p>No expense data for selected {viewPeriod}</p>
          </div>
        )}
      </div>

      <div className="chart-info">
        <p className="info-text">
          <strong>📈 Chart Information:</strong>
        </p>
        <ul className="info-list">
          <li><span className="line-legend">━</span> <strong>Cumulative Line</strong> - Running total of expenses</li>
          {getBudgetValue > 0 && (
            <li><span className="budget-legend">┈</span> <strong>Budget Line</strong> - {selectedCategory === 'all' ? 'Total budget across all categories' : `${getCategoryLabel(selectedCategory)} budget`}</li>
          )}
          {getBudgetValue === 0 && (
            <li>No budgets set for {selectedCategory === 'all' ? 'this period' : `${getCategoryLabel(selectedCategory)}`}</li>
          )}
          <li><strong>Day View:</strong> Shows each transaction in chronological order</li>
          <li><strong>Week/Month/Year:</strong> Aggregated by date</li>
        </ul>
      </div>
    </div>
  );
};
