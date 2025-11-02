import { X } from 'lucide-react';
import { TransactionForm } from './TransactionForm';

export const TransactionModal = ({ 
  isOpen, 
  transaction = null, 
  onSubmit, 
  onClose 
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-wrapper">
      <TransactionForm 
        transaction={transaction}
        onSubmit={onSubmit}
        onClose={onClose}
      />
    </div>
  );
};
