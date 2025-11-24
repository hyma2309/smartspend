import React, { useEffect, useState, useCallback } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { ReceiptUploader } from './components/ReceiptUploader';
import { ExpenseList } from './components/ExpenseList';
import { BudgetView } from './components/BudgetView';
import { Profile } from './components/Profile';
import { Auth } from './components/Auth';
import { storageService } from './services/storage';
import { Expense, Budget, User } from './types';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activePage, setActivePage] = useState('dashboard');
  
  // Data state
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);

  // Load initial data
  useEffect(() => {
    const currentUser = storageService.getUser();
    if (currentUser) {
      setUser(currentUser);
      refreshData();
    }
  }, []);

  const refreshData = () => {
    setExpenses(storageService.getExpenses());
    setBudgets(storageService.getBudgets());
  };

  const handleLogin = (username: string) => {
    const user = storageService.login(username);
    setUser(user);
    refreshData();
  };

  const handleLogout = () => {
    storageService.logout();
    setUser(null);
    setActivePage('dashboard');
  };

  const handleDeleteExpense = (id: string) => {
    storageService.deleteExpense(id);
    refreshData();
  };

  const handleUpdateUser = (updates: Partial<User>) => {
    const updatedUser = storageService.updateUser(updates);
    if (updatedUser) {
      setUser(updatedUser);
    }
  };

  // Currency Formatter Helper
  const formatCurrency = useCallback((amount: number, currencyCode?: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode || user?.currency || 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  }, [user?.currency]);

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <Layout 
      activePage={activePage} 
      onNavigate={setActivePage} 
      onLogout={handleLogout}
    >
      {activePage === 'dashboard' && (
        <Dashboard expenses={expenses} budgets={budgets} currency={user.currency} formatCurrency={formatCurrency} />
      )}
      
      {activePage === 'upload' && (
        <ReceiptUploader 
          onExpenseAdded={() => {
            refreshData();
            setActivePage('expenses');
          }} 
          currency={user.currency}
        />
      )}
      
      {activePage === 'expenses' && (
        <ExpenseList expenses={expenses} onDelete={handleDeleteExpense} formatCurrency={formatCurrency} />
      )}
      
      {activePage === 'budgets' && (
        <BudgetView budgets={budgets} expenses={expenses} onUpdate={refreshData} formatCurrency={formatCurrency} />
      )}

      {activePage === 'profile' && (
        <Profile user={user} expenses={expenses} onUpdateUser={handleUpdateUser} formatCurrency={formatCurrency} />
      )}
    </Layout>
  );
};

export default App;