import { useState } from 'react';
import { Plus, Trash2, AlertCircle, Edit2 } from 'lucide-react';
import { BudgetProgress } from './BudgetProgress';
import { AlertModal } from '../Alert/AlertModal';
import { calculateCategoryTotal } from '../../utils/calculations';
import { PREDEFINED_CATEGORIES, getCategoryLabel } from '../../utils/constants';
import { saveToStorage, loadFromStorage } from '../../utils/localStorage';
import './budget.css';
import { ConfirmDialog } from '../Alert/ConfirmDialog';

export const BudgetTracker = ({ budgets, onSetBudget, transactions }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ 
    category: '', 
    dailyAmount: '',
    weeklyAmount: '',
    monthlyAmount: '',
    yearlyAmount: ''
  });
  const [alert, setAlert] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Load budget periods from localStorage
  const [budgetPeriods, setBudgetPeriodsState] = useState(() => {
    return loadFromStorage('expense_tracker_budget_periods', {});
  });

  const saveBudgetPeriod = (category, daily, weekly, monthly, yearly) => {
    const newPeriods = { 
      ...budgetPeriods, 
      [category]: { daily, weekly, monthly, yearly }
    };
    setBudgetPeriodsState(newPeriods);
    saveToStorage('expense_tracker_budget_periods', newPeriods);
  };

  const expenseTransactions = transactions.filter(t => t.type === 'expense');

  const handleAddBudget = (e) => {
    e.preventDefault();
    
    const category = formData.category;
    const daily = parseFloat(formData.dailyAmount) || 0;
    const weekly = parseFloat(formData.weeklyAmount) || 0;
    const monthly = parseFloat(formData.monthlyAmount) || 0;
    const yearly = parseFloat(formData.yearlyAmount) || 0;

    if (!category || (daily === 0 && weekly === 0 && monthly === 0 && yearly === 0)) {
      setAlert({
        type: 'error',
        title: 'Invalid Input',
        message: 'Please select a category and enter at least one budget amount.'
      });
      return;
    }

    // Save the monthly budget as primary (for compatibility)
    const primaryBudget = monthly || (weekly * 4) || (daily * 30) || (yearly / 12);
    onSetBudget(category, primaryBudget);
    saveBudgetPeriod(category, daily, weekly, monthly, yearly);
    
    setAlert({
      type: 'success',
      title: editingCategory ? 'Budget Updated' : 'Budget Set',
      message: `Budget for ${getCategoryLabel(category)} has been ${editingCategory ? 'updated' : 'created'} successfully!`
    });
    
    setFormData({ category: '', dailyAmount: '', weeklyAmount: '', monthlyAmount: '', yearlyAmount: '' });
    setEditingCategory(null);
    setShowForm(false);

    setTimeout(() => setAlert(null), 2000);
  };

  const handleEditBudget = (category) => {
    const periods = budgetPeriods[category] || { daily: 0, weekly: 0, monthly: 0, yearly: 0 };
    setEditingCategory(category);
    setFormData({
      category: category,
      dailyAmount: periods.daily ? periods.daily.toString() : '',
      weeklyAmount: periods.weekly ? periods.weekly.toString() : '',
      monthlyAmount: periods.monthly ? periods.monthly.toString() : '',
      yearlyAmount: periods.yearly ? periods.yearly.toString() : ''
    });
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setEditingCategory(null);
    setFormData({ category: '', dailyAmount: '', weeklyAmount: '', monthlyAmount: '', yearlyAmount: '' });
    setShowForm(false);
  };

  const handleDeleteBudget = (category) => {
    setDeleteConfirm({
      category,
      message: `Are you sure you want to remove the budget for ${getCategoryLabel(category)}?`
    });
  };

  const confirmDelete = () => {
    if (deleteConfirm?.category) {
      onSetBudget(deleteConfirm.category, 0);
      const newPeriods = { ...budgetPeriods };
      delete newPeriods[deleteConfirm.category];
      setBudgetPeriodsState(newPeriods);
      saveToStorage('expense_tracker_budget_periods', newPeriods);
      
      setAlert({
        type: 'success',
        title: 'Budget Removed',
        message: 'Budget deleted successfully!'
      });
    }
    setDeleteConfirm(null);
    setTimeout(() => setAlert(null), 2000);
  };

  const allExpenseCategories = PREDEFINED_CATEGORIES.expense.map(cat => cat.id);
  const budgetEntries = allExpenseCategories.filter(cat => budgets[cat] > 0);

  return (
    <div className="budget-tracker-container">
      <div className="container">
        <div className="budget-header">
          <div>
            <h2>Budget Management</h2>
            <p className="text-secondary">Set daily, weekly, monthly, or yearly budgets for each category</p>
          </div>
          <button 
            className="btn-primary" 
            onClick={() => {
              if (showForm && !editingCategory) {
                setShowForm(false);
              } else {
                setEditingCategory(null);
                setFormData({ category: '', dailyAmount: '', weeklyAmount: '', monthlyAmount: '', yearlyAmount: '' });
                setShowForm(!showForm);
              }
            }}
          >
            <Plus size={20} />
            {showForm ? 'Cancel' : 'Add Budget'}
          </button>
        </div>

        {showForm && (
          <div className="budget-form-card">
            <form onSubmit={handleAddBudget}>
              <h4 className="form-title">
                {editingCategory ? `Edit Budget for ${getCategoryLabel(editingCategory)}` : 'Create New Budget'}
              </h4>
              
              <div className="form-group">
                <label htmlFor="category">Category</label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  disabled={editingCategory !== null}
                >
                  <option value="">Select Category</option>
                  {PREDEFINED_CATEGORIES.expense.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="budget-inputs-grid">
                <div className="form-group">
                  <label htmlFor="daily">Daily Budget (₹)</label>
                  <input
                    id="daily"
                    type="number"
                    value={formData.dailyAmount}
                    onChange={(e) => setFormData({...formData, dailyAmount: e.target.value})}
                    placeholder="e.g., 500"
                    step="0.01"
                    min="0"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="weekly">Weekly Budget (₹)</label>
                  <input
                    id="weekly"
                    type="number"
                    value={formData.weeklyAmount}
                    onChange={(e) => setFormData({...formData, weeklyAmount: e.target.value})}
                    placeholder="e.g., 3500"
                    step="0.01"
                    min="0"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="monthly">Monthly Budget (₹)</label>
                  <input
                    id="monthly"
                    type="number"
                    value={formData.monthlyAmount}
                    onChange={(e) => setFormData({...formData, monthlyAmount: e.target.value})}
                    placeholder="e.g., 15000"
                    step="0.01"
                    min="0"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="yearly">Yearly Budget (₹)</label>
                  <input
                    id="yearly"
                    type="number"
                    value={formData.yearlyAmount}
                    onChange={(e) => setFormData({...formData, yearlyAmount: e.target.value})}
                    placeholder="e.g., 180000"
                    step="0.01"
                    min="0"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={handleCancelEdit}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingCategory ? 'Update' : 'Create'} Budget
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Budget Cards */}
        {budgetEntries.length > 0 ? (
          <div className="budget-details-section">
            <h3>Your Budgets</h3>
            <div className="budgets-grid">
              {budgetEntries.map(categoryId => {
                const spent = calculateCategoryTotal(expenseTransactions, categoryId, 'expense');
                const limit = budgets[categoryId];
                const periods = budgetPeriods[categoryId] || {};
                const percentage = limit > 0 ? (spent / limit) * 100 : 0;

                return (
                  <div key={categoryId} className="budget-card">
                    <div className="budget-header-row">
                      <div>
                        <h4>{getCategoryLabel(categoryId)}</h4>
                        <div className="budget-periods">
                          {periods.daily > 0 && <span className="period-badge">₹{periods.daily}/Day</span>}
                          {periods.weekly > 0 && <span className="period-badge">₹{periods.weekly}/Week</span>}
                          {periods.monthly > 0 && <span className="period-badge">₹{periods.monthly}/Month</span>}
                          {periods.yearly > 0 && <span className="period-badge">₹{periods.yearly}/Year</span>}
                        </div>
                      </div>
                      <div className="budget-actions">
                        <button
                          className="btn-icon edit-btn"
                          onClick={() => handleEditBudget(categoryId)}
                          title="Edit budget"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          className="btn-icon delete-btn"
                          onClick={() => handleDeleteBudget(categoryId)}
                          title="Delete budget"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <BudgetProgress
                      spent={spent}
                      limit={limit}
                      percentage={percentage}
                    />

                    <div className="budget-info">
                      <div className="info-row">
                        <span>Spent</span>
                        <span className="amount">₹{spent.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="info-row">
                        <span>Limit</span>
                        <span className="amount">₹{limit.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="info-row">
                        <span>Remaining</span>
                        <span className={`amount ${limit - spent >= 0 ? 'positive' : 'negative'}`}>
                          ₹{Math.max(0, limit - spent).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    {percentage >= 100 && (
                      <div className="alert-box exceeded">
                        <AlertCircle size={16} />
                        <span>Budget exceeded by ₹{(spent - limit).toLocaleString('en-IN')}!</span>
                      </div>
                    )}
                    {percentage >= 80 && percentage < 100 && (
                      <div className="alert-box warning">
                        <AlertCircle size={16} />
                        <span>Only ₹{(limit - spent).toLocaleString('en-IN')} remaining</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <EmptyBudgetState onAdd={() => {
            setEditingCategory(null);
            setFormData({ category: '', dailyAmount: '', weeklyAmount: '', monthlyAmount: '', yearlyAmount: '' });
            setShowForm(true);
          }} />
        )}
      </div>

      {alert && (
        <AlertModal
          type={alert.type}
          title={alert.title}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {deleteConfirm && (
        <ConfirmDialog
          title="Delete Budget"
          message={deleteConfirm.message}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteConfirm(null)}
          confirmText="Delete"
          type="warning"
        />
      )}
    </div>
  );
};

const EmptyBudgetState = ({ onAdd }) => (
  <div className="empty-budget-state">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="empty-icon">
      <rect x="3" y="11" width="18" height="8" rx="2"/>
      <path d="M7 11V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v4"/>
      <line x1="12" y1="16" x2="12" y2="19"/>
    </svg>
    <h4>No Budgets Set</h4>
    <p>Start by creating a budget to track your spending</p>
    <button className="btn-primary mt-2" onClick={onAdd}>
      <Plus size={20} />
      Create First Budget
    </button>
  </div>
);
