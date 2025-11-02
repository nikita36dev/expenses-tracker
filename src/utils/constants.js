export const TRANSACTION_TYPES = {
  INCOME: 'income',
  EXPENSE: 'expense'
};

export const PREDEFINED_CATEGORIES = {
  income: [
    { id: 'salary', name: 'Salary', icon: 'Briefcase' },
    { id: 'investment', name: 'Investment', icon: 'TrendingUp' },
    { id: 'bonus', name: 'Bonus', icon: 'Gift' },
    { id: 'freelance', name: 'Freelance', icon: 'Code' },
    { id: 'other-income', name: 'Other Income', icon: 'DollarSign' }
  ],
  expense: [
    { id: 'food', name: 'Food & Dining', icon: 'UtensilsCrossed' },
    { id: 'transport', name: 'Transport', icon: 'Navigation' },
    { id: 'entertainment', name: 'Entertainment', icon: 'Music' },
    { id: 'bills', name: 'Bills & Utilities', icon: 'Zap' },
    { id: 'shopping', name: 'Shopping', icon: 'ShoppingBag' },
    { id: 'health', name: 'Health & Fitness', icon: 'Heart' },
    { id: 'education', name: 'Education', icon: 'Book' },
    { id: 'subscription', name: 'Subscriptions', icon: 'Repeat' },
    { id: 'other-expense', name: 'Other', icon: 'MoreHorizontal' }
  ]
};

export const CHART_COLORS = {
  daylight: ['#C1563F', '#6B8E6F', '#B8860B', '#A0503F', '#E8B4B1', '#9BA897'],
  eyecare: ['#B87333', '#556B2F', '#A68860', '#8B4513', '#D9B4A1', '#A89570'],
  dark: ['#4A7BA7', '#6DB88F', '#DAA520', '#D4734F', '#8FB3D9', '#9FD356']
};

export const VIEW_TYPES = {
  DAILY: 'daily',
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  YEARLY: 'yearly'
};

export const THEMES = {
  DAYLIGHT: 'daylight',
  EYECARE: 'eyecare',
  DARK: 'dark'
};

export const getCategoryLabel = (categoryId) => {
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
