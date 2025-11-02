import { Edit2, Trash2 } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/calculations';
import { getCategoryLabel } from '../../utils/constants';
import './transaction-list.css';

export const TransactionItem = ({ transaction, onEdit, onDelete }) => {
  return (
    <div className={`table-row ${transaction.type}`}>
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
  );
};
