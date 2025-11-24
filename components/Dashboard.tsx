import React from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend 
} from 'recharts';
import { ArrowUpRight, ArrowDownRight, DollarSign, Receipt, PieChart as PieChartIcon } from 'lucide-react';
import { Expense, Budget } from '../types';

interface DashboardProps {
  expenses: Expense[];
  budgets: Budget[];
  currency: string;
  formatCurrency: (amount: number) => string;
}

const COLORS = ['#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#8b5cf6', '#64748b'];

export const Dashboard: React.FC<DashboardProps> = ({ expenses, budgets, currency, formatCurrency }) => {
  const totalSpent = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const totalBudget = budgets.reduce((acc, curr) => acc + curr.limit, 0);
  const budgetUsage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  // Data for Pie Chart (Spending by Category)
  const categoryData = React.useMemo(() => {
    const map = new Map<string, number>();
    expenses.forEach(e => {
      map.set(e.category, (map.get(e.category) || 0) + e.amount);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  // Data for Line Chart (Spending Over Time)
  const timeData = React.useMemo(() => {
    const sorted = [...expenses].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    // Group by date (simple version)
    const map = new Map<string, number>();
    sorted.forEach(e => {
      // Format: MMM DD
      const d = new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      map.set(d, (map.get(d) || 0) + e.amount);
    });
    return Array.from(map.entries()).map(([date, amount]) => ({ date, amount }));
  }, [expenses]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-500">Your financial overview at a glance.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Spent</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">{formatCurrency(totalSpent)}</h3>
            </div>
            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
              <DollarSign size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-gray-500">
            <span className="text-green-600 flex items-center gap-1 font-medium bg-green-50 px-2 py-0.5 rounded-full">
              <ArrowUpRight size={14} /> +12.5%
            </span>
            <span className="ml-2">vs last month</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Budget Status</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">{budgetUsage.toFixed(1)}%</h3>
            </div>
            <div className={`p-2 rounded-lg ${budgetUsage > 90 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
              <PieChartIcon size={24} />
            </div>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2 mt-4">
            <div 
              className={`h-2 rounded-full ${budgetUsage > 100 ? 'bg-red-500' : 'bg-indigo-500'}`} 
              style={{ width: `${Math.min(budgetUsage, 100)}%` }} 
            />
          </div>
          <p className="text-xs text-gray-400 mt-2">Of {formatCurrency(totalBudget)} monthly limit</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
           <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Recent Transactions</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">{expenses.length}</h3>
            </div>
            <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
              <Receipt size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-gray-500">
            <span className="text-indigo-600 flex items-center gap-1 font-medium">
              Latest:
            </span>
            <span className="ml-2 truncate max-w-[120px]">
              {expenses.length > 0 ? expenses[expenses.length - 1].merchant : 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Line Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Spending Trends</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} dy={10} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8'}} 
                  tickFormatter={(value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: currency, minimumFractionDigits: 0 }).format(value)} 
                />
                <RechartsTooltip 
                  formatter={(value: number) => [formatCurrency(value), 'Amount']}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#6366f1" 
                  strokeWidth={3} 
                  dot={{ fill: '#6366f1', strokeWidth: 2 }} 
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Category Breakdown</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};