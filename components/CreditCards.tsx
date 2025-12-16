import React, { useState } from 'react';
import { AppData, CreditCard } from '../types';
import { CreditCard as CardIcon, AlertCircle, Plus, Trash2 } from 'lucide-react';

interface CreditCardsProps {
  data: AppData;
  onAddCard: (c: Omit<CreditCard, 'id'>) => void;
  onDeleteCard: (id: string) => void;
}

export const CreditCards: React.FC<CreditCardsProps> = ({ data, onAddCard, onDeleteCard }) => {
  const [showForm, setShowForm] = useState(false);

  const totalBalance = data.creditCards.reduce((acc, c) => acc + c.currentBalance, 0);
  const totalLimit = data.creditCards.reduce((acc, c) => acc + c.limit, 0);
  const utilization = totalLimit > 0 ? (totalBalance / totalLimit) * 100 : 0;

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Credit Cards</h2>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-md"
        >
          <Plus size={18} /> Add Card
        </button>
      </div>

      <div className="bg-gradient-to-br from-indigo-900 to-indigo-800 text-white p-6 rounded-2xl shadow-lg flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <p className="text-indigo-200 text-sm font-medium mb-1">Total Outstanding</p>
          <h3 className="text-3xl font-bold">${totalBalance.toLocaleString()}</h3>
        </div>
        <div className="w-full md:w-1/2">
          <div className="flex justify-between text-xs text-indigo-200 mb-1">
            <span>Utilization ({utilization.toFixed(1)}%)</span>
            <span>Limit: ${totalLimit.toLocaleString()}</span>
          </div>
          <div className="w-full bg-indigo-950/50 rounded-full h-3">
            <div 
              className={`h-3 rounded-full transition-all duration-500 ${utilization > 30 ? 'bg-amber-400' : 'bg-emerald-400'}`} 
              style={{ width: `${Math.min(utilization, 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

      {showForm && (
        <CardForm onSave={(c) => { onAddCard(c); setShowForm(false); }} onCancel={() => setShowForm(false)} />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {data.creditCards.map(card => {
           const cardUtil = (card.currentBalance / card.limit) * 100;
           return (
            <div key={card.id} className="relative bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button onClick={() => onDeleteCard(card.id)} className="text-slate-400 hover:text-rose-500"><Trash2 size={16} /></button>
              </div>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-full text-indigo-600 dark:text-indigo-400">
                  <CardIcon size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-white">{card.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Due Date: {card.dueDate}th of month</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">Current Balance</p>
                    <p className="text-xl font-bold text-slate-900 dark:text-white">${card.currentBalance.toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">Min Due</p>
                    <p className="text-lg font-semibold text-rose-500">${card.minDue}</p>
                  </div>
                </div>

                <div>
                   <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>Limit Used</span>
                    <span>${card.limit.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${cardUtil > 50 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                      style={{ width: `${Math.min(cardUtil, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
              
              {/* Alert if due date is close (mock logic: assuming today is 20th) */}
              {Math.abs(20 - card.dueDate) < 5 && (
                <div className="mt-4 flex items-center gap-2 text-amber-600 dark:text-amber-500 text-xs font-medium bg-amber-50 dark:bg-amber-900/10 p-2 rounded-lg">
                  <AlertCircle size={14} />
                  <span>Payment due soon!</span>
                </div>
              )}
            </div>
           );
        })}
      </div>
    </div>
  );
};

const CardForm = ({ onSave, onCancel }: { onSave: (c: Omit<CreditCard, 'id'>) => void, onCancel: () => void }) => {
  const [name, setName] = useState('');
  const [limit, setLimit] = useState('');
  const [currentBalance, setCurrentBalance] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [minDue, setMinDue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !limit) return;
    onSave({
      name,
      limit: parseFloat(limit),
      currentBalance: parseFloat(currentBalance) || 0,
      dueDate: parseInt(dueDate),
      minDue: parseFloat(minDue) || 0,
      apr: 0 // defaulted
    });
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-700/50 p-6 rounded-xl border border-indigo-100 dark:border-slate-600 animate-in fade-in zoom-in-95 duration-200">
      <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">Add Credit Card</h3>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-500 mb-1">Card Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white" placeholder="Chase Sapphire" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Credit Limit</label>
          <input type="number" value={limit} onChange={(e) => setLimit(e.target.value)} required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Current Balance</label>
          <input type="number" value={currentBalance} onChange={(e) => setCurrentBalance(e.target.value)} required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Due Date (Day of Month)</label>
          <input type="number" min="1" max="31" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white" placeholder="1-31" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Min Due Amount</label>
          <input type="number" value={minDue} onChange={(e) => setMinDue(e.target.value)} required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white" />
        </div>
        <div className="md:col-span-2 flex justify-end gap-2 mt-2">
          <button type="button" onClick={onCancel} className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600 rounded-lg text-sm">Cancel</button>
          <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm shadow-sm">Save Card</button>
        </div>
      </form>
    </div>
  );
};