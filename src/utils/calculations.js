export const calculateTotalIncome = (transactions) => {
  return transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
};

export const calculateTotalExpense = (transactions) => {
  return transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
};

export const calculateBalance = (transactions) => {
  const income = calculateTotalIncome(transactions);
  const expense = calculateTotalExpense(transactions);
  return income - expense;
};

// MAIN FIX - Category Total
export const calculateCategoryTotal = (transactions, categoryId, type) => {
  // Filter by type AND category
  const filtered = transactions.filter(
    t => t.category === categoryId && t.type === type
  );

  // Simple sum calculation
  let total = 0;
  filtered.forEach(t => {
    total += parseFloat(t.amount) || 0;
  });

  return total;
};

export const getCategoryBreakdown = (transactions, type = 'expense') => {
  const breakdown = {};
  
  transactions
    .filter(t => t.type === type)
    .forEach(t => {
      const category = t.category || 'other';
      const amount = parseFloat(t.amount) || 0;
      breakdown[category] = (breakdown[category] || 0) + amount;
    });
  
  return breakdown;
};

export const getMonthlyData = (transactions, year) => {
  const months = Array(12).fill(0).map((_, i) => ({
    month: new Date(year, i).toLocaleString('default', { month: 'short' }),
    income: 0,
    expense: 0
  }));

  transactions.forEach(t => {
    const date = new Date(t.date);
    if (date.getFullYear() === year) {
      const monthIndex = date.getMonth();
      const amount = parseFloat(t.amount) || 0;
      
      if (t.type === 'income') {
        months[monthIndex].income += amount;
      } else if (t.type === 'expense') {
        months[monthIndex].expense += amount;
      }
    }
  });

  return months;
};

export const getDailyData = (transactions, startDate, endDate) => {
  const dailyData = {};
  const start = new Date(startDate);
  const end = new Date(endDate);

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateKey = d.toISOString().split('T')[0];
    dailyData[dateKey] = { income: 0, expense: 0, date: new Date(d) };
  }

  transactions
    .filter(t => {
      const tDate = new Date(t.date);
      return tDate >= start && tDate <= end;
    })
    .forEach(t => {
      const dateKey = new Date(t.date).toISOString().split('T')[0];
      if (dateKey in dailyData) {
        const amount = parseFloat(t.amount) || 0;
        if (t.type === 'income') {
          dailyData[dateKey].income += amount;
        } else if (t.type === 'expense') {
          dailyData[dateKey].expense += amount;
        }
      }
    });

  return Object.values(dailyData);
};

export const formatCurrency = (amount) => {
  const num = parseFloat(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(num);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatDateTime = (date) => {
  return new Date(date).toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};
