export const validateTransaction = (transaction) => {
  const errors = {};

  if (!transaction.amount || transaction.amount <= 0) {
    errors.amount = 'Amount must be greater than 0';
  }

  if (!transaction.category || transaction.category.trim() === '') {
    errors.category = 'Category is required';
  }

  if (!transaction.date) {
    errors.date = 'Date is required';
  }

  if (!transaction.description || transaction.description.trim() === '') {
    errors.description = 'Description is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validateBudget = (budget) => {
  const errors = {};

  if (!budget.amount || budget.amount <= 0) {
    errors.amount = 'Budget amount must be greater than 0';
  }

  if (!budget.category) {
    errors.category = 'Category is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const isValidAmount = (amount) => {
  return !isNaN(amount) && amount > 0;
};
    