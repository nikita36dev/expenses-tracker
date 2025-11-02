import './budget-progress.css';

export const BudgetProgress = ({ spent, limit, percentage }) => {
  const getStatusClass = () => {
    if (percentage >= 100) return 'exceeded';
    if (percentage >= 80) return 'warning';
    return 'safe';
  };

  return (
    <div className={`budget-progress ${getStatusClass()}`}>
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
      <p className="progress-text">{Math.round(percentage)}% used</p>
    </div>
  );
};
