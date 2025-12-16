import React, { useState } from 'react';
import { AppData, Investment } from '../types';
import { TrendingUp, TrendingDown, Plus, Trash2 } from 'lucide-react';

interface InvestmentsProps {
  data: AppData;
  onAddInvestment: (i: Omit<Investment, 'id'>) => void;
  onDeleteInvestment: (id: string) => void;
}

export const Investments: React.FC<InvestmentsProps> = ({ data, onAddInvestment, onDeleteInvestment }) => {
  const [showForm, setShowForm] = useState(false);

  const totalInvested = data.investments.reduce((acc, i) => acc + i.investedAmount, 0);
  const totalValue = data.investments.reduce((acc, i) => acc + (i.quantity * i.currentPrice), 0);
  const totalPL = totalValue - totalInvested;
  const totalPLPercent = totalInvested > 0 ? (totalPL / totalInvested) * 100 : 0;

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Investments</h2>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-md"
        >
          <Plus size={18} /> Add Asset
        </button>
      </div>

      {/* Portfolio Summary */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 rounded-2xl shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-slate-400 text-sm font-medium mb-1">Total Portfolio Value</p>
            <h3 className="text-3xl font-bold">${totalValue.toLocaleString()}</h3>
          </div>
          <div>
            <p className="text-slate-400 text-sm font-medium mb-1">Total Invested</p>
            <h3 className="text-2xl font-semibold text-slate-200">${totalInvested.toLocaleString()}</h3>
          </div>
          <div>
            <p className="text-slate-400 text-sm font-medium mb-1">Total Profit/Loss</p>
            <div className="flex items-center gap-2">
              <h3 className={`text-2xl font-bold ${totalPL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {totalPL >= 0 ? '+' : ''}${totalPL.toLocaleString()}
              </h3>
              <span className={`text-sm px-2 py-0.5 rounded-full ${totalPLPercent >= 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                {totalPLPercent.toFixed(2)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {showForm && (
        <InvestmentForm onSave={(i) => { onAddInvestment(i); setShowForm(false); }} onCancel={() => setShowForm(false)} />
      )}

      {/* Asset List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.investments.map(inv => {
          const currentValue = inv.quantity * inv.currentPrice;
          const pl = currentValue - inv.investedAmount;
          const plPercent = (pl / inv.investedAmount) * 100;
          
          return (
            <div key={inv.id} className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg text-slate-800 dark:text-white">{inv.symbol}</span>
                    <span className="text-xs px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full">{inv.type}</span>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{inv.name}</p>
                </div>
                <button onClick={() => onDeleteInvestment(inv.id)} className="text-slate-300 hover:text-rose-500 transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Holdings</span>
                  <span className="font-medium text-slate-900 dark:text-white">{inv.quantity} @ ${inv.currentPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Invested</span>
                  <span className="font-medium text-slate-900 dark:text-white">${inv.investedAmount.toLocaleString()}</span>
                </div>
                <div className="h-px bg-slate-100 dark:bg-slate-700 my-2"></div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Return</span>
                  <div className={`flex items-center text-sm font-bold ${pl >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {pl >= 0 ? <TrendingUp size={14} className="mr-1" /> : <TrendingDown size={14} className="mr-1" />}
                    ${Math.abs(pl).toLocaleString()} ({Math.abs(plPercent).toFixed(1)}%)
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const InvestmentForm = ({ onSave, onCancel }: { onSave: (i: Omit<Investment, 'id'>) => void, onCancel: () => void }) => {
  const [symbol, setSymbol] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<'Stock' | 'ETF' | 'Crypto'>('Stock');
  const [quantity, setQuantity] = useState('');
  const [investedAmount, setInvestedAmount] = useState('');
  const [currentPrice, setCurrentPrice] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol || !quantity || !investedAmount || !currentPrice) return;
    onSave({
      symbol: symbol.toUpperCase(),
      name,
      type,
      quantity: parseFloat(quantity),
      investedAmount: parseFloat(investedAmount),
      currentPrice: parseFloat(currentPrice),
      lastUpdated: new Date().toISOString()
    });
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-700/50 p-6 rounded-xl border border-indigo-100 dark:border-slate-600 animate-in fade-in zoom-in-95 duration-200">
      <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">Add Investment Asset</h3>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Symbol</label>
          <input type="text" value={symbol} onChange={(e) => setSymbol(e.target.value)} required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white" placeholder="AAPL" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white" placeholder="Apple Inc." />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Type</label>
          <select value={type} onChange={(e) => setType(e.target.value as any)} className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white">
            <option value="Stock">Stock</option>
            <option value="ETF">ETF</option>
            <option value="Crypto">Crypto</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Quantity</label>
          <input type="number" step="any" value={quantity} onChange={(e) => setQuantity(e.target.value)} required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Total Invested ($)</label>
          <input type="number" step="any" value={investedAmount} onChange={(e) => setInvestedAmount(e.target.value)} required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Current Price (Unit)</label>
          <input type="number" step="any" value={currentPrice} onChange={(e) => setCurrentPrice(e.target.value)} required className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white" />
        </div>
        <div className="md:col-span-2 flex justify-end gap-2 mt-2">
          <button type="button" onClick={onCancel} className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600 rounded-lg text-sm">Cancel</button>
          <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm shadow-sm">Save Asset</button>
        </div>
      </form>
    </div>
  );
};