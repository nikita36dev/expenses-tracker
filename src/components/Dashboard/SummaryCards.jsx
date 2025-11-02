import { TrendingUp, TrendingDown, Wallet, DollarSign } from 'lucide-react';
import './summary-cards.css';

export const SummaryCards = ({ totalIncome, totalExpense, balance, monthIncome, monthExpense }) => {
  const cards = [
    {
      id: 'income',
      title: 'Total Income',
      amount: totalIncome,
      icon: TrendingUp,
      className: 'income',
      color: 'success'
    },
    {
      id: 'expense',
      title: 'Total Expense',
      amount: totalExpense,
      icon: TrendingDown,
      className: 'expense',
      color: 'danger'
    },
    {
      id: 'balance',
      title: 'Balance',
      amount: balance,
      icon: Wallet,
      className: balance >= 0 ? 'positive' : 'negative',
      color: balance >= 0 ? 'success' : 'danger'
    },
    {
      id: 'savings',
      title: 'This Month Savings',
      amount: monthIncome - monthExpense,
      icon: DollarSign,
      className: (monthIncome - monthExpense) >= 0 ? 'positive' : 'negative',
      color: (monthIncome - monthExpense) >= 0 ? 'success' : 'danger'
    }
  ];

  return (
    <div className="summary-cards-grid">
      {cards.map(card => {
        const Icon = card.icon;
        return (
          <div key={card.id} className={`summary-card ${card.className}`}>
            <div className="card-header">
              <h5 className="card-title">{card.title}</h5>
              <Icon className={`card-icon ${card.color}`} size={24} />
            </div>
            <div className="card-body">
              <p className={`amount ${card.color}`}>₹{card.amount.toLocaleString('en-IN')}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
