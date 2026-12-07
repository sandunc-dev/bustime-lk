import React, { useState } from 'react';
import { ArrowUpDown, ChevronRight, X, History } from 'lucide-react';
import { STOPS } from '../data/busData';

export default function SearchCard({
  fromQuery,
  setFromQuery,
  toQuery,
  setToQuery,
  setFromStopId,
  setToStopId,
  onSwap,
  onClear,
  recentSearches,
  onApplyRecent,
  onStopSelected
}) {
  const [showFromDrop, setShowFromDrop] = useState(false);
  const [showToDrop, setShowToDrop] = useState(false);

  const filteredFromStops = STOPS.filter(s =>
    s.name.toLowerCase().includes(fromQuery.toLowerCase())
  );
  const filteredToStops = STOPS.filter(s =>
    s.name.toLowerCase().includes(toQuery.toLowerCase())
  );

  return (
    <div className="bg-white/75 backdrop-blur-md p-4 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-white/80 relative">
      
      {/* Top Header Row with Clear Button */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          Find Your Bus
        </span>
        {(fromQuery || toQuery) && (
          <button
            onClick={onClear}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-[#D92D20] bg-white/80 hover:bg-red-50 px-2.5 py-1 rounded-lg border border-slate-200/80"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      <div className="flex gap-3">
        {/* Left Visual Connector Line */}
        <div className="flex flex-col items-center pt-6 pb-4">
          <div className="w-3 h-3 rounded-full border-[3px] border-[#0071E3] bg-white"></div>
          <div className="w-[2px] flex-1 bg-slate-300/80 my-1"></div>
          <div className="w-3 h-3 rounded-sm bg-slate-900"></div>
        </div>

        {/* Right Inputs Stack */}
        <div className="flex-1 space-y-2.5">
          {/* FROM Input */}
          <div className="relative">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              From • නගින තැන
            </label>
            <input
              type="text"
              value={fromQuery}
              onFocus={() => setShowFromDrop(true)}
              onBlur={() => setTimeout(() => setShowFromDrop(false), 180)}
              onChange={(e) => {
                setFromQuery(e.target.value);
                setFromStopId('');
                setShowFromDrop(true);
              }}
              placeholder="නගින හෝල්ට් එක තෝරන්න..."
              className="w-full bg-white/90 text-slate-900 text-base font-semibold px-3.5 py-3 rounded-xl border border-slate-200/90 focus:bg-white focus:outline-none focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/15 placeholder:text-slate-400 placeholder:font-normal"
            />
            {showFromDrop && filteredFromStops.length > 0 && (
              <ul className="absolute left-0 right-0 mt-1.5 bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl max-h-56 overflow-y-auto z-20 shadow-lg divide-y divide-slate-100">
                {filteredFromStops.map(stop => (
                  <li
                    key={stop.id}
                    onMouseDown={() => {
                      setFromQuery(stop.name);
                      setFromStopId(stop.id);
                      setShowFromDrop(false);
                      if (onStopSelected) onStopSelected();
                    }}
                    className="px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-blue-50/80 hover:text-[#0071E3] cursor-pointer flex items-center justify-between"
                  >
                    <span>{stop.name}</span>
                    <ChevronRight className="w-4 h-4 text-slate-300" />
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Divider + Swap Button */}
          <div className="relative flex items-center">
            <div className="flex-1 border-t border-slate-200/70"></div>
            <button
              onClick={onSwap}
              aria-label="Swap locations"
              className="w-9 h-9 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-700 hover:text-[#0071E3] hover:border-[#0071E3] active:bg-slate-50 ml-2"
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>

          {/* TO Input */}
          <div className="relative">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              To • බහින තැන
            </label>
            <input
              type="text"
              value={toQuery}
              onFocus={() => setShowToDrop(true)}
              onBlur={() => setTimeout(() => setShowToDrop(false), 180)}
              onChange={(e) => {
                setToQuery(e.target.value);
                setToStopId('');
                setShowToDrop(true);
              }}
              placeholder="බහින හෝල්ට් එක තෝරන්න..."
              className="w-full bg-white/90 text-slate-900 text-base font-semibold px-3.5 py-3 rounded-xl border border-slate-200/90 focus:bg-white focus:outline-none focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/15 placeholder:text-slate-400 placeholder:font-normal"
            />
            {showToDrop && filteredToStops.length > 0 && (
              <ul className="absolute left-0 right-0 mt-1.5 bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl max-h-56 overflow-y-auto z-20 shadow-lg divide-y divide-slate-100">
                {filteredToStops.map(stop => (
                  <li
                    key={stop.id}
                    onMouseDown={() => {
                      setToQuery(stop.name);
                      setToStopId(stop.id);
                      setShowToDrop(false);
                      if (onStopSelected) onStopSelected();
                    }}
                    className="px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-blue-50/80 hover:text-[#0071E3] cursor-pointer flex items-center justify-between"
                  >
                    <span>{stop.name}</span>
                    <ChevronRight className="w-4 h-4 text-slate-300" />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Recent Searches (Last 3) */}
      {recentSearches.length > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-200/70">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
            <History className="w-3.5 h-3.5" />
            <span>Recent Searches</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {recentSearches.map((item, idx) => (
              <button
                key={idx}
                onClick={() => onApplyRecent(item)}
                className="text-xs font-semibold bg-white/85 hover:bg-white text-slate-700 hover:text-[#0071E3] px-2.5 py-1.5 rounded-lg border border-slate-200/90 shadow-2xs flex items-center gap-1"
              >
                <span>{item.fromShort}</span>
                <span className="text-slate-400">→</span>
                <span>{item.toShort}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}