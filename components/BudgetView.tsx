import React, { useState } from 'react';
import { Edit2, Save, X } from 'lucide-react';
import { Budget, Expense, Category } from '../types';
import { storageService } from '../services/storage';

interface BudgetViewProps {
  budgets: Budget[];
  expenses: Expense[];
  onUpdate: () => void;
  formatCurrency: (amount: number) => string;
}

export const BudgetView: React.FC<BudgetViewProps> = ({ budgets, expenses, onUpdate, formatCurrency }) => {
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  const getSpentByCategory = (cat: string) => {
    return expenses
      .filter(e => e.category === cat)
      .reduce((sum, e) => sum + e.amount, 0);
  };

  const handleEdit = (budget: Budget) => {
    setEditingCategory(budget.category);
    setEditValue(budget.limit.toString());
  };

  const handleSave = (category: Category) => {
    const limit = parseFloat(editValue);
    if (!isNaN(limit) && limit > 0) {
      storageService.updateBudget(category, limit);
      onUpdate();
    }
    setEditingCategory(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Budget Planner</h2>
        <p className="text-gray-500">Set monthly limits for each category.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {budgets.map((budget) => {
          const spent = getSpentByCategory(budget.category);
          const percentage = Math.min((spent / budget.limit) * 100, 100);
          const isOverBudget = spent > budget.limit;
          const isEditing = editingCategory === budget.category;

          return (
            <div key={budget.category} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col h-full">
              <div className="flex justify-between items-start mb-4">
                <div>
                   <h3 className="font-bold text-gray-900">{budget.category}</h3>
                   <p className="text-xs text-gray-500">Monthly Limit</p>
                </div>
                <div className={`px-2 py-1 rounded text-xs font-bold ${
                  isOverBudget ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                }`}>
                  {isOverBudget ? 'OVER BUDGET' : 'ON TRACK'}
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-end">
                {isEditing ? (
                  <div className="flex items-center gap-2 mb-2">
                    <input 
                      type="number" 
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="w-24 p-1 border border-gray-300 rounded text-sm"
                      autoFocus
                    />
                    <button onClick={() => handleSave(budget.category)} className="p-1 text-green-600 hover:bg-green-50 rounded">
                      <Save size={16} />
                    </button>
                    <button onClick={() => setEditingCategory(null)} className="p-1 text-red-600 hover:bg-red-50 rounded">
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="flex justify-between items-end mb-2">
                    <div>
                      <span className="text-2xl font-bold text-gray-900">{formatCurrency(spent)}</span>
                      <span className="text-gray-400 text-sm"> / {formatCurrency(budget.limit)}</span>
                    </div>
                    <button onClick={() => handleEdit(budget)} className="text-gray-400 hover:text-indigo-600 p-1">
                      <Edit2 size={16} />
                    </button>
                  </div>
                )}

                {/* Progress Bar */}
                <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${
                      isOverBudget ? 'bg-red-500' : percentage > 80 ? 'bg-yellow-500' : 'bg-indigo-500'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-2 text-right">
                  {Math.max(0, budget.limit - spent) > 0 ? formatCurrency(budget.limit - spent) + ' remaining' : 'Limit reached'}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};