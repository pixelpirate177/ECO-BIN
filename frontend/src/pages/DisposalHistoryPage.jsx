import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import API from '../services/api.js';
import { History, Search, ArrowUpDown, Calendar, Award, Trash2 } from 'lucide-react';

const DisposalHistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchHistory = async () => {
    try {
      const { data } = await API.get('/users/history', {
        params: {
          itemType: selectedFilter,
        }
      });
      setHistory(data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load disposal history:', error.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [selectedFilter]);

  const filteredHistory = history.filter((item) =>
    item.binId.toLowerCase().includes(search.toLowerCase()) ||
    item.itemType.toLowerCase().includes(search.toLowerCase())
  );

  const filters = [
    { id: 'all', label: 'All Items' },
    { id: 'battery', label: 'Batteries' },
    { id: 'phone', label: 'Smartphones' },
    { id: 'cable', label: 'Cables' },
    { id: 'laptop', label: 'Laptops' },
    { id: 'other', label: 'Other Accessories' },
  ];

  return (
    <DashboardLayout>
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="text-left">
          <h2 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight leading-none">
            Disposal <span className="text-gradient-eco">History log</span>
          </h2>
          <p className="mt-2 text-xs sm:text-sm font-semibold text-slate-400 dark:text-slate-500">
            A comprehensive list of your verified campus electronic waste drops and awarded green credits.
          </p>
        </div>

        {/* Search Panel */}
        <div className="relative w-full md:max-w-xs self-start">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search by Bin or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/20 text-xs font-semibold focus:outline-none focus:border-eco-500 dark:focus:border-eco-500 transition-colors dark:text-white"
          />
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-6 scrollbar-none text-left">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setSelectedFilter(f.id)}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-bold shrink-0 border transition-all ${
              selectedFilter === f.id
                ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/20 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center items-center min-h-[300px]">
          <div className="w-12 h-12 rounded-full border-4 border-eco-500/20 border-t-eco-500 animate-spin"></div>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="py-20 text-center glass-card rounded-3xl border border-white/40 dark:border-slate-800/40 shadow-sm">
          <History className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
          <h5 className="font-bold text-sm text-slate-500">No history found</h5>
          <p className="mt-1 text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
            There are no electronic waste disposals matching your criteria. Simulate drops on your dashboard!
          </p>
        </div>
      ) : (
        /* HISTORY TABLE CONTAINER */
        <div className="p-6 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm overflow-hidden text-left">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-200/50 dark:border-slate-800/50 text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest text-left">
                  <th className="pb-4 pt-1 w-8">#</th>
                  <th className="pb-4 pt-1 pl-4">Waste Category</th>
                  <th className="pb-4 pt-1">Proximity Bin Station</th>
                  <th className="pb-4 pt-1 text-center">Estimated Weight</th>
                  <th className="pb-4 pt-1 text-center">Disposal Timestamp</th>
                  <th className="pb-4 pt-1 text-right">Awarded Credits</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/30">
                {filteredHistory.map((item, idx) => (
                  <tr 
                    key={item._id}
                    className="group hover:bg-slate-500/5 dark:hover:bg-slate-900/10 transition-colors"
                  >
                    <td className="py-4 text-xs font-black text-slate-400 group-hover:text-slate-600">
                      {idx + 1}
                    </td>
                    <td className="py-4 pl-4 text-left">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500 shrink-0 select-none uppercase font-black text-[9px]">
                          {item.itemType.substring(0, 3)}
                        </div>
                        <span className="text-xs font-bold text-slate-800 dark:text-white capitalize">
                          {item.itemType}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 text-xs font-bold text-slate-600 dark:text-slate-400">
                      {item.binId}
                    </td>
                    <td className="py-4 text-xs font-bold text-slate-500 dark:text-slate-400 text-center">
                      {(item.weight || 0.1).toFixed(2)} kg
                    </td>
                    <td className="py-4 text-xs font-bold text-slate-400 text-center">
                      <div className="inline-flex items-center gap-1.5 pl-2">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {new Date(item.timestamp).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 text-right">
                      <div className="inline-flex flex-col items-end">
                        <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                          +{item.creditsEarned}
                        </span>
                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                          Credits
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default DisposalHistoryPage;
