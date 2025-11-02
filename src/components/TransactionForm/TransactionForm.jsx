import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { PREDEFINED_CATEGORIES } from '../../utils/constants';
import { validateTransaction } from '../../utils/validators';
import './forms.css';

export const TransactionForm = ({
  transaction = null,
  onSubmit,
  onClose
}) => {
  const [formData, setFormData] = useState(() =>
    transaction || {
      type: 'expense',
      amount: '',
      category: '',
      description: '',
      receiptNote: '',
      date: new Date().toISOString().split('T')[0]
    }
  );

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const categoryList = formData.type === 'income'
    ? PREDEFINED_CATEGORIES.income
    : PREDEFINED_CATEGORIES.expense;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  // Convert amount to number
  const formDataWithNumber = {
    ...formData,
    amount: parseFloat(formData.amount)
  };

  const validation = validateTransaction(formDataWithNumber);
  if (!validation.isValid) {
    setErrors(validation.errors);
    return;
  }

  setLoading(true);
  try {
    await new Promise(resolve => setTimeout(resolve, 300));
    onSubmit(formDataWithNumber);
    onClose();
  } catch (error) {
    console.error('Error submitting form:', error);
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="form-overlay" onClick={onClose}>
      <div className="form-modal" onClick={e => e.stopPropagation()}>
        <div className="form-header flex-between">
          <h2>{transaction ? 'Edit Transaction' : 'Add New Transaction'}</h2>
          <button className="btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="transaction-form">
          <div className="form-group">
            <label htmlFor="type">Type</label>
            <select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleChange}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="amount">Amount (₹)</label>
            <input
              id="amount"
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              min="0"
              className={errors.amount ? 'error' : ''}
            />
            {errors.amount && <span className="error-text">{errors.amount}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={errors.category ? 'error' : ''}
            >
              <option value="">Select Category</option>
              {categoryList.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            {errors.category && <span className="error-text">{errors.category}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className={errors.date ? 'error' : ''}
            />
            {errors.date && <span className="error-text">{errors.date}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <input
              id="description"
              type="text"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="What did you spend on?"
              className={errors.description ? 'error' : ''}
            />
            {errors.description && <span className="error-text">{errors.description}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="receiptNote">Receipt Note (Optional)</label>
            <textarea
              id="receiptNote"
              name="receiptNote"
              value={formData.receiptNote}
              onChange={handleChange}
              placeholder="Add receipt details, invoice number, etc."
            />
          </div>

          <div className="form-actions flex gap-2">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <span className="loading"></span> : null}
              {transaction ? 'Update' : 'Add'} Transaction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
