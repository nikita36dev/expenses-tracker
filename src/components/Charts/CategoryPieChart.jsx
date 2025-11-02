import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { getCategoryLabel } from '../../utils/constants';

export const CategoryPieChart = ({ transactions, type = 'expense' }) => {
  // Step 1: Filter transactions by type
  const filteredTransactions = transactions.filter(t => t.type === type);

  console.log(`\n=== ${type.toUpperCase()} CHART DEBUG ===`);
  console.log('Filtered transactions:', filteredTransactions);

  // Step 2: Get breakdown with PROPER parseFloat
  const breakdown = {};
  filteredTransactions.forEach(t => {
    const category = t.category || 'other';
    const amount = parseFloat(t.amount) || 0; // THIS WAS MISSING!
    
    console.log(`Category: ${category}, Amount: ${t.amount} → Parsed: ${amount}`);
    
    breakdown[category] = (breakdown[category] || 0) + amount;
  });

  console.log('Breakdown:', breakdown);

  // Step 3: Convert to array and filter zeros
  const data = Object.entries(breakdown)
    .map(([catId, amount]) => {
      const parsed = parseFloat(amount) || 0; // ANOTHER parseFloat!
      return {
        name: getCategoryLabel(catId),
        value: Math.round(parsed * 100) / 100, // Proper rounding
        catId,
        rawValue: parsed
      };
    })
    .filter(item => item.value > 0)
    .sort((a, b) => b.value - a.value);

  console.log('Final Data for Chart:', data);
  console.log(`Total items: ${data.length}\n`);

  // Chart colors
  const chartColors = [
    '#C1563F', '#6B8E6F', '#B8860B', '#A0503F', '#E8B4B1',
    '#9BA897', '#B87333', '#556B2F', '#A68860', '#8B4513',
    '#4A7BA7', '#6DB88F', '#DAA520', '#D4734F', '#8FB3D9'
  ];

  const title = type === 'expense' ? 'Expense by Category' : 'Income by Category';

  return (
    <div className="chart-card">
      <h3>{title}</h3>
      {data && data.length > 0 ? (
        <>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={true}
                label={({ name, value }) => `${name}: ₹${value.toLocaleString('en-IN')}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value) => `₹${value.toLocaleString('en-IN')}`}
                contentStyle={{ 
                  backgroundColor: 'var(--bg-secondary)', 
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                  borderRadius: '4px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          {/* Category Breakdown Table */}
          <div style={{ marginTop: '1.5rem' }}>
            <table style={{ 
              width: '100%', 
              fontSize: '0.875rem', 
              color: 'var(--text-secondary)',
              borderCollapse: 'collapse'
            }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                  <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: 600 }}>Category</th>
                  <th style={{ textAlign: 'right', padding: '0.75rem', fontWeight: 600 }}>Amount</th>
                  <th style={{ textAlign: 'right', padding: '0.75rem', fontWeight: 600 }}>%</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item, idx) => {
                  const total = data.reduce((sum, d) => sum + d.value, 0);
                  const percentage = ((item.value / total) * 100).toFixed(1);
                  return (
                    <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '0.75rem' }}>{item.name}</td>
                      <td style={{ textAlign: 'right', padding: '0.75rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        ₹{item.value.toLocaleString('en-IN')}
                      </td>
                      <td style={{ textAlign: 'right', padding: '0.75rem', color: 'var(--text-tertiary)' }}>
                        {percentage}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div style={{ 
              marginTop: '0.75rem', 
              padding: '0.75rem',
              backgroundColor: 'var(--bg-tertiary)',
              borderRadius: '0.375rem',
              display: 'flex',
              justifyContent: 'space-between',
              fontWeight: 600
            }}>
              <span>Total {type}</span>
              <span style={{ color: type === 'expense' ? 'var(--color-danger)' : 'var(--color-success)' }}>
                ₹{data.reduce((sum, d) => sum + d.value, 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </>
      ) : (
        <div style={{ 
          height: '300px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          color: 'var(--text-tertiary)',
          fontSize: '0.9375rem',
          textAlign: 'center'
        }}>
          <p>No {type} data available.<br/>Add some transactions to see the chart.</p>
        </div>
      )}
    </div>
  );
};
