import { Edit2, Trash2 } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/calculations';
import { getCategoryIcon } from '../../utils/constants';
import './recent-transactions.css';

export const RecentTransactions = ({ transactions, onEdit, onDelete }) => {
  const sortedTransactions = [...transactions].sort((a, b) => 
    new Date(b.date) - new Date(a.date)
  ).slice(0, 10);

  return (
    <div className="recent-transactions">
      <div className="transactions-table">
        <div className="table-header">
          <div className="col-date">Date</div>
          <div className="col-description">Description</div>
          <div className="col-category">Category</div>
          <div className="col-amount">Amount</div>
          <div className="col-actions">Actions</div>
        </div>

        <div className="table-body">
          {sortedTransactions.map(transaction => (
            <div key={transaction.id} className={`table-row ${transaction.type}`}>
              <div className="col-date">
                <span className="date-badge">{formatDate(transaction.date)}</span>
              </div>
              <div className="col-description">
                <p className="description-text">{transaction.description}</p>
                {transaction.receiptNote && (
                  <p className="receipt-note">{transaction.receiptNote}</p>
                )}
              </div>
              <div className="col-category">
                <span className="category-badge">{getCategoryLabel(transaction.category)}</span>
              </div>
              <div className="col-amount">
                <span className={`amount-text ${transaction.type}`}>
                  {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                </span>
              </div>
              <div className="col-actions">
                <button 
                  className="btn-action edit"
                  onClick={() => onEdit(transaction)}
                  title="Edit"
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  className="btn-action delete"
                  onClick={() => onDelete(transaction.id)}
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const getCategoryLabel = (categoryId) => {
  const categoryMap = {
    'food': 'Food & Dining',
    'transport': 'Transport',
    'entertainment': 'Entertainment',
    'bills': 'Bills & Utilities',
    'shopping': 'Shopping',
    'health': 'Health & Fitness',
    'education': 'Education',
    'subscription': 'Subscriptions',
    'salary': 'Salary',
    'investment': 'Investment',
    'bonus': 'Bonus',
    'freelance': 'Freelance',
    'other-income': 'Other Income',
    'other-expense': 'Other'
  };
  return categoryMap[categoryId] || categoryId;
};
