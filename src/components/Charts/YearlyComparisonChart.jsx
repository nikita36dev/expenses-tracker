import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getMonthlyData } from '../../utils/calculations';

export const YearlyComparisonChart = ({ transactions, selectedYear }) => {
  const data = getMonthlyData(transactions, selectedYear);

  return (
    <div className="chart-card">
      <h3>Year Overview - {selectedYear}</h3>
      {data.some(d => d.income > 0 || d.expense > 0) ? (
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="month" stroke="var(--text-tertiary)" />
            <YAxis stroke="var(--text-tertiary)" />
            <Tooltip 
              contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
              formatter={(value) => `₹${value.toLocaleString('en-IN')}`}
            />
            <Legend />
            <Bar dataKey="income" fill="var(--color-success)" radius={[8, 8, 0, 0]} />
            <Bar dataKey="expense" fill="var(--color-danger)" radius={[8, 8, 0, 0]} />
            <Line type="monotone" dataKey="income" stroke="var(--color-primary)" strokeWidth={2} />
          </ComposedChart>
        </ResponsiveContainer>
      ) : (
        <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' }}>
          <p>No data available for {selectedYear}</p>
        </div>
      )}
    </div>
  );
};
