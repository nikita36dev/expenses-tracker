import { useState } from 'react';
import { Plus } from 'lucide-react';
import { TransactionForm } from '../TransactionForm/TransactionForm';
import { TransactionList } from '../TransactionList/TransactionList';
import { SummaryCards } from './SummaryCards';
import { AlertModal } from '../Alert/AlertModal';
import { ConfirmDialog } from '../Alert/ConfirmDialog';
import { calculateTotalIncome, calculateTotalExpense, calculateBalance } from '../../utils/calculations';
import './dashboard.css';

export const Dashboard = ({
  transactions,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  budgets
}) => {
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [showAlert, setShowAlert] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().split('T')[0].slice(0, 7));

  const totalIncome = calculateTotalIncome(transactions);
  const totalExpense = calculateTotalExpense(transactions);
  const balance = calculateBalance(transactions);

  const monthTransactions = transactions.filter(t => {
    const tMonth = t.date.slice(0, 7);
    return tMonth === selectedMonth;
  });

  const monthIncome = calculateTotalIncome(monthTransactions);
  const monthExpense = calculateTotalExpense(monthTransactions);

  const handleAddTransaction = () => {
    setEditingTransaction(null);
    setShowTransactionForm(true);
  };

  const handleEditTransaction = (transaction) => {
    setEditingTransaction(transaction);
    setShowTransactionForm(true);
  };

  const handleSubmitTransaction = (formData) => {
    if (editingTransaction) {
      onUpdateTransaction(editingTransaction.id, formData);
      setShowAlert({
        type: 'success',
        title: 'Success',
        message: 'Transaction updated successfully!'
      });
    } else {
      onAddTransaction(formData);
      setShowAlert({
        type: 'success',
        title: 'Success',
        message: 'Transaction added successfully!'
      });
    }
    setShowTransactionForm(false);
  };

  const handleDeleteTransaction = (id) => {
    setShowDeleteConfirm({
      id,
      title: 'Delete Transaction',
      message: 'Are you sure you want to delete this transaction? This action cannot be undone.'
    });
  };

  const confirmDelete = () => {
    if (showDeleteConfirm?.id) {
      onDeleteTransaction(showDeleteConfirm.id);
      setShowAlert({
        type: 'success',
        title: 'Deleted',
        message: 'Transaction deleted successfully!'
      });
    }
    setShowDeleteConfirm(null);
  };

  return (
    <div className="dashboard-container">
      <div className="container">
        {/* Header Section */}
        <div className="dashboard-header">
          <div>
            <h2>Dashboard</h2>
            <p className="text-secondary">Welcome back! Here's your financial overview</p>
          </div>
          <button
            className="btn-primary"
            onClick={handleAddTransaction}
          >
            <Plus size={20} />
            Add Transaction
          </button>
        </div>

        {/* Summary Cards */}
        <SummaryCards
          totalIncome={totalIncome}
          totalExpense={totalExpense}
          balance={balance}
          monthIncome={monthIncome}
          monthExpense={monthExpense}
        />

        {/* Month Selector */}
        <div className="month-selector">
          <label htmlFor="month-picker">View by Month:</label>
          <input
            id="month-picker"
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          />
        </div>

        {/* Main Content Grid */}
        <div className="dashboard-grid">
          {/* Transactions Section */}
          <div className="transactions-section">
            <TransactionList
              transactions={monthTransactions}
              onEdit={handleEditTransaction}
              onDelete={handleDeleteTransaction}
            />
          </div>

          {/* Quick Stats */}
          <div className="quick-stats">
            <div className="stat-card">
              <div className="stat-header">
                <h4>Monthly Summary</h4>
              </div>
              <div className="stat-content">
                <div className="stat-row">
                  <span>Income</span>
                  <span className="text-success">+₹{monthIncome.toLocaleString('en-IN')}</span>
                </div>
                <div className="stat-row">
                  <span>Expense</span>
                  <span className="text-danger">-₹{monthExpense.toLocaleString('en-IN')}</span>
                </div>
                <div className="stat-row divider">
                  <span>Saved</span>
                  <span className={monthIncome - monthExpense >= 0 ? 'text-success' : 'text-danger'}>
                    ₹{(monthIncome - monthExpense).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showTransactionForm && (
        <TransactionForm
          transaction={editingTransaction}
          onSubmit={handleSubmitTransaction}
          onClose={() => setShowTransactionForm(false)}
        />
      )}

      {showAlert && (
        <AlertModal
          type={showAlert.type}
          title={showAlert.title}
          message={showAlert.message}
          onClose={() => setShowAlert(null)}
        />
      )}

      {showDeleteConfirm && (
        <ConfirmDialog
          title={showDeleteConfirm.title}
          message={showDeleteConfirm.message}
          onConfirm={confirmDelete}
          onCancel={() => setShowDeleteConfirm(null)}
          confirmText="Delete"
          cancelText="Cancel"
          type="error"
        />
      )}
    </div>
  );
};
