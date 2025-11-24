import React, { useState } from 'react';
import { User, Expense } from '../types';
import { Save, User as UserIcon, ArrowRightLeft } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

interface ProfileProps {
  user: User;
  expenses: Expense[];
  onUpdateUser: (updates: Partial<User>) => void;
  formatCurrency: (amount: number, currency?: string) => string;
}

const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'INR', 'AUD', 'CNY'];

// Mock exchange rates relative to USD (Base)
// In a real app, fetch this from an API
const EXCHANGE_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 150.5,
  CAD: 1.36,
  INR: 83.5,
  AUD: 1.52,
  CNY: 7.19
};

export const Profile: React.FC<ProfileProps> = ({ user, expenses, onUpdateUser, formatCurrency }) => {
  const [income, setIncome] = useState(user.monthlyIncome.toString());
  const [selectedCurrency, setSelectedCurrency] = useState(user.currency);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // Savings Converter State
  const [targetCurrency, setTargetCurrency] = useState<string>(user.currency === 'USD' ? 'EUR' : 'USD');

  const totalSpent = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const monthlyIncome = user.monthlyIncome || 0;
  const savings = Math.max(0, monthlyIncome - totalSpent);

  const handleSaveSettings = () => {
    onUpdateUser({
      currency: selectedCurrency,
      monthlyIncome: parseFloat(income) || 0
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Chart Data
  const chartData = [
    {
      name: 'Overview',
      Funding: monthlyIncome,
      Spent: totalSpent,
      Saving: savings,
    },
  ];

  // Conversion Logic
  const convertCurrency = (amount: number, from: string, to: string) => {
    const rateFrom = EXCHANGE_RATES[from] || 1;
    const rateTo = EXCHANGE_RATES[to] || 1;
    // Convert to base (USD) then to target
    const inUSD = amount / rateFrom;
    return inUSD * rateTo;
  };

  const convertedSavings = convertCurrency(savings, user.currency, targetCurrency);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Profile & Settings</h2>
        <p className="text-gray-500">Manage your preferences and view financial health.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Settings */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700">
                <UserIcon size={24} />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">{user.username}</h3>
                <p className="text-sm text-gray-500">Pro Member</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Currency</label>
                <select
                  value={selectedCurrency}
                  onChange={(e) => setSelectedCurrency(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  {CURRENCIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Income</label>
                <div className="relative">
                  <input
                    type="number"
                    value={income}
                    onChange={(e) => setIncome(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                onClick={handleSaveSettings}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
              >
                <Save size={18} />
                Save Changes
              </button>

              {saveSuccess && (
                <p className="text-center text-sm text-green-600 bg-green-50 py-2 rounded-lg">
                  Settings saved successfully!
                </p>
              )}
            </div>
          </div>

           {/* Savings Converter Widget */}
           <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <ArrowRightLeft size={20} className="text-indigo-500" />
              Savings Converter
            </h3>
            <div className="bg-indigo-50 p-4 rounded-lg mb-4">
               <p className="text-sm text-indigo-700 font-medium mb-1">Current Savings</p>
               <p className="text-2xl font-bold text-indigo-900">{formatCurrency(savings)}</p>
            </div>
            
            <div className="flex items-center gap-2 mb-2">
              <p className="text-sm text-gray-600 flex-1">Convert to:</p>
              <select 
                value={targetCurrency}
                onChange={(e) => setTargetCurrency(e.target.value)}
                className="p-1 border border-gray-300 rounded text-sm"
              >
                {CURRENCIES.filter(c => c !== user.currency).map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            
            <div className="border-t pt-3 mt-3">
              <p className="text-xs text-gray-500 mb-1">Approximate Value</p>
              <p className="text-xl font-bold text-gray-800">
                 {new Intl.NumberFormat('en-US', { style: 'currency', currency: targetCurrency }).format(convertedSavings)}
              </p>
              <p className="text-xs text-gray-400 mt-1">*Based on mock exchange rates</p>
            </div>
          </div>
        </div>

        {/* Right Column: Chart */}
        <div className="lg:col-span-2">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Financial Health Overview</h3>
            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    formatter={(value: number) => [formatCurrency(value), '']}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend />
                  <Bar dataKey="Funding" fill="#6366f1" name="Income (Funding)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Spent" fill="#ec4899" name="Spent" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Saving" fill="#14b8a6" name="Savings" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-4 text-center">
              <div className="p-4 bg-indigo-50 rounded-lg">
                 <p className="text-sm text-indigo-600 font-medium">Funding</p>
                 <p className="text-lg font-bold text-indigo-900">{formatCurrency(monthlyIncome)}</p>
              </div>
              <div className="p-4 bg-pink-50 rounded-lg">
                 <p className="text-sm text-pink-600 font-medium">Spent</p>
                 <p className="text-lg font-bold text-pink-900">{formatCurrency(totalSpent)}</p>
              </div>
              <div className="p-4 bg-teal-50 rounded-lg">
                 <p className="text-sm text-teal-600 font-medium">Savings</p>
                 <p className="text-lg font-bold text-teal-900">{formatCurrency(savings)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};