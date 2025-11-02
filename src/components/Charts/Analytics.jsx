import { useState } from 'react';
import { IncomeVsExpenseChart } from './IncomeVsExpenseChart';
import { MonthlySpendingChart } from './MonthlySpendingChart';
import { CategoryPieChart } from './CategoryPieChart';
import { YearlyComparisonChart } from './YearlyComparisonChart';
import { CumulativeExpenseChart } from './CumulativeExpenseChart';
import { loadFromStorage } from '../../utils/localStorage';
import './charts.css';

export const Analytics = ({ transactions, budgets = {} }) => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  
  // Load budget periods
  const budgetPeriods = loadFromStorage('expense_tracker_budget_periods', {});

  const expenseCount = transactions.filter(t => t.type === 'expense').length;
  const incomeCount = transactions.filter(t => t.type === 'income').length;

  return (
    <div className="analytics-container">
      <div className="container">
        <div className="analytics-header">
          <h2>Analytics & Reports</h2>
          <div className="analytics-controls">
            <div className="year-selector">
              <label htmlFor="year">Year:</label>
              <select
                id="year"
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              >
                {[...Array(5)].map((_, i) => {
                  const year = new Date().getFullYear() - i;
                  return <option key={year} value={year}>{year}</option>;
                })}
              </select>
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
              Total Transactions: {transactions.length} (Expenses: {expenseCount}, Income: {incomeCount})
            </div>
          </div>
        </div>

        {/* Cumulative Expense Chart - Full Width */}
        <div className="chart-card full-width">
          <h3>Daily Expense Tracking with Budget</h3>
          <CumulativeExpenseChart 
            transactions={transactions} 
            budgets={budgets}
            budgetPeriods={budgetPeriods}
          />
        </div>

        <div className="charts-grid">
          <IncomeVsExpenseChart transactions={transactions} selectedYear={selectedYear} />
          <MonthlySpendingChart transactions={transactions} selectedYear={selectedYear} />
          <CategoryPieChart transactions={transactions} type="expense" />
          <CategoryPieChart transactions={transactions} type="income" />
          <YearlyComparisonChart transactions={transactions} selectedYear={selectedYear} />
        </div>
      </div>
    </div>
  );
};
