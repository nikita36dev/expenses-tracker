import { useState, useMemo } from 'react';
import { Search, Filter, X } from 'lucide-react';
import { TransactionItem } from './TransactionItem';
import './transaction-list.css';

export const TransactionList = ({ transactions, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      if (filterType !== 'all' && t.type !== filterType) return false;
      if (searchTerm && !t.description.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    }).sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [transactions, searchTerm, filterType]);

  return (
    <div className="transaction-list-container">
      <div className="list-header">
        <h3>Transactions</h3>
        <div className="search-bar">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-btn" onClick={() => setSearchTerm('')}>
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="filters-toggle">
        <button
          className={`btn-filter ${showFilters ? 'active' : ''}`}
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter size={16} />
          Filters
        </button>
      </div>

      {showFilters && (
        <div className="filters-panel">
          <div className="filter-group">
            <label>Type</label>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          <button
            className="btn-secondary"
            onClick={() => {
              setFilterType('all');
              setSearchTerm('');
            }}
          >
            Reset Filters
          </button>
        </div>
      )}

      <div className="results-info">
        <p>{filteredTransactions.length} transaction(s) found</p>
      </div>

      {filteredTransactions.length > 0 ? (
        <div className="transactions-table">
          <div className="table-header">
            <div className="col-date">Date</div>
            <div className="col-description">Description</div>
            <div className="col-category">Category</div>
            <div className="col-amount">Amount</div>
            <div className="col-actions">Actions</div>
          </div>

          <div className="table-body">
            {filteredTransactions.map(transaction => (
              <TransactionItem
                key={transaction.id}
                transaction={transaction}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <p>No transactions found</p>
        </div>
      )}
    </div>
  );
};
