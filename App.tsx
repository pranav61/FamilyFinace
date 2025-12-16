import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Transactions } from './components/Transactions';
import { Investments } from './components/Investments';
import { CreditCards } from './components/CreditCards';
import { AppData, ViewState, Transaction, Investment, CreditCard } from './types';
import { INITIAL_DATA } from './constants';

const App = () => {
  // --- State ---
  const [data, setData] = useState<AppData>(INITIAL_DATA);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(false);

  // --- Effects ---
  useEffect(() => {
    const savedData = localStorage.getItem('family_finance_data');
    if (savedData) {
      try {
        setData(JSON.parse(savedData));
      } catch (e) {
        console.error("Failed to parse saved data", e);
      }
    }
    
    // Check system preference for dark mode
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDarkMode(true);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('family_finance_data', JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // --- Handlers ---
  const addTransaction = (t: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...t, id: Math.random().toString(36).substr(2, 9) };
    setData(prev => ({ ...prev, transactions: [newTransaction, ...prev.transactions] }));
  };

  const deleteTransaction = (id: string) => {
    setData(prev => ({ ...prev, transactions: prev.transactions.filter(t => t.id !== id) }));
  };

  const addInvestment = (i: Omit<Investment, 'id'>) => {
    const newInvestment = { ...i, id: Math.random().toString(36).substr(2, 9) };
    setData(prev => ({ ...prev, investments: [...prev.investments, newInvestment] }));
  };

  const deleteInvestment = (id: string) => {
    setData(prev => ({ ...prev, investments: prev.investments.filter(i => i.id !== id) }));
  };

  const addCard = (c: Omit<CreditCard, 'id'>) => {
    const newCard = { ...c, id: Math.random().toString(36).substr(2, 9) };
    setData(prev => ({ ...prev, creditCards: [...prev.creditCards, newCard] }));
  };

  const deleteCard = (id: string) => {
    setData(prev => ({ ...prev, creditCards: prev.creditCards.filter(c => c.id !== id) }));
  };

  // --- Render ---
  return (
    <Layout 
      currentView={currentView} 
      onViewChange={setCurrentView}
      isDarkMode={isDarkMode}
      toggleTheme={() => setIsDarkMode(!isDarkMode)}
    >
      {currentView === 'dashboard' && <Dashboard data={data} />}
      {currentView === 'transactions' && (
        <Transactions 
          data={data} 
          onAddTransaction={addTransaction}
          onDeleteTransaction={deleteTransaction}
        />
      )}
      {currentView === 'investments' && (
        <Investments 
          data={data}
          onAddInvestment={addInvestment}
          onDeleteInvestment={deleteInvestment}
        />
      )}
      {currentView === 'cards' && (
        <CreditCards 
          data={data}
          onAddCard={addCard}
          onDeleteCard={deleteCard}
        />
      )}
    </Layout>
  );
};

export default App;