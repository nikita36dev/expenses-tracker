import { useState, useEffect, useCallback } from 'react';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../localStorage';

export const useBudget = () => {
  const [budgets, setBudgetsState] = useState(() => {
    return loadFromStorage(STORAGE_KEYS.BUDGETS, {});
  });

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.BUDGETS, budgets);
  }, [budgets]);

  const setBudgetLimit = useCallback((category, amount) => {
    setBudgetsState(prev => ({
      ...prev,
      [category]: amount
    }));
  }, []);

  const getBudgetLimit = useCallback((category) => {
    return budgets[category] || 0;
  }, [budgets]);

  const getBudgetStatus = useCallback((category, spent) => {
    const limit = budgets[category] || 0;
    if (limit === 0) return 'noLimit';
    
    const percentage = (spent / limit) * 100;
    if (percentage >= 100) return 'exceeded';
    if (percentage >= 80) return 'warning';
    return 'safe';
  }, [budgets]);

  const removeBudget = useCallback((category) => {
    setBudgetsState(prev => {
      const newBudgets = { ...prev };
      delete newBudgets[category];
      return newBudgets;
    });
  }, []);

  return {
    budgets,
    setBudgetLimit,
    getBudgetLimit,
    getBudgetStatus,
    removeBudget
  };
};
