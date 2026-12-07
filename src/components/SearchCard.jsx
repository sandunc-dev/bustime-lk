import React, { useState } from 'react';
import { ArrowUpDown, ChevronRight, X, History } from 'lucide-react';
import { STOPS } from '../data/busData';

export default function SearchCard({
  fromQuery,
  setFromQuery,
  toQuery,
  setToQuery,
  fromStopId,
  setFromStopId,
  toStopId,
  setToStopId,
  onSwap,
  onClear,
  recentSearches,
  onApplyRecent,
  onStopSelected,
  onInputFocusChange
}) {
  const [showFromDrop, setShowFromDrop] = useState(false);
  const [showToDrop, setShowToDrop] = useState(false);

  const filteredFromStops = STOPS.filter(s =>
    s.name.toLowerCase().includes(fromQuery.toLowerCase())
  );
  const filteredToStops = STOPS.filter(s =>
    s.name.toLowerCase().includes(toQuery.toLowerCase())
  );

  // Only show dropdown if user hasn't already selected that exact stop OR is actively typing
  const shouldShowFromDropdown = showFromDrop && !fromStopId && filteredFromStops.length > 0;
  const shouldShowToDropdown = showToDrop && !toStopId && filteredToStops.length > 0;

  return (
    <div className="bg-white/65 backdrop-blur-xl p-4 rounded-3xl shadow-[0_8px_32px_rgba(0,113,227,0.07)] border border-white/90 relative z-40">
      
      {/* Top Header Row with Clear Button */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
          Find Your Bus
        </span>
        {(fromQuery || toQuery) && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-[#D92D20] bg-white/80 hover:bg-red-50 px-2.5 py-1 rounded-xl border border-white/90 shadow-2xs"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      <div className="flex gap-3">
        {/* Left Visual Connector Line */}
        <div className="flex flex-col items-center pt-6 pb-4">
          <div className="w-3 h-3 rounded-full border-[3px] border-[#0071E3] bg-white shadow-2xs"></div>
          <div className="w-[2px] flex-1 bg-[#0071E3]/25 my-1"></div>
          <div className="w-3 h-3 rounded-sm bg-slate-900 shadow-2xs"></div>
        </div>

        {/* Right Inputs Stack */}
        <div className="flex-1 space-y-2.5">
          {/* FROM Input */}
          <div className="relative z-30">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              From • නගින තැන
            </label>
            <input
              type="text"
              autoComplete="off"
              autoCorrect="off"
              spellCheck="false"
              value={fromQuery}
              onFocus={() => {
                setShowFromDrop(true);
                setShowToDrop(false);
                if (onInputFocusChange) onInputFocusChange(true);
              }}
              onBlur={() => {
                setTimeout(() => setShowFromDrop(false), 200);
                if (onInputFocusChange) onInputFocusChange(false);
              }}
              onChange={(e) => {
                setFromQuery(e.target.value);
                setFromStopId('');
                setShowFromDrop(true);
              }}
              placeholder="නගින හෝල්ට් එක තෝරන්න..."
              className="w-full bg-white/80 text-slate-900 text-base font-semibold px-3.5 py-3 rounded-2xl border border-white focus:bg-white focus:outline-none focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20 placeholder:text-slate-400 placeholder:font-normal shadow-2xs"
            />
            {shouldShowFromDropdown && (
              <ul className="absolute left-0 right-0 mt-1.5 bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-2xl max-h-56 overflow-y-auto z-50 shadow-[0_12px_32px_rgba(0,0,0,0.14)] divide-y divide-slate-100">
                {filteredFromStops.map(stop => (
                  <li
                    key={stop.id}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setFromQuery(stop.name);
                      setFromStopId(stop.id);
                      setShowFromDrop(false);
                      if (onInputFocusChange) onInputFocusChange(false);
                      if (onStopSelected) onStopSelected();
                    }}
                    className="px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-blue-50/90 hover:text-[#0071E3] cursor-pointer flex items-center justify-between"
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
            <div className="flex-1 border-t border-slate-300/50"></div>
            <button
              type="button"
              onClick={onSwap}
              aria-label="Swap locations"
              className="w-9 h-9 rounded-full bg-white/90 border border-white shadow-sm flex items-center justify-center text-[#0071E3] hover:bg-white active:scale-95 ml-2"
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>

          {/* TO Input */}
          <div className="relative z-20">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              To • බහින තැන
            </label>
            <input
              type="text"
              autoComplete="off"
              autoCorrect="off"
              spellCheck="false"
              value={toQuery}
              onFocus={() => {
                setShowToDrop(true);
                setShowFromDrop(false);
                if (onInputFocusChange) onInputFocusChange(true);
              }}
              onBlur={() => {
                setTimeout(() => setShowToDrop(false), 200);
                if (onInputFocusChange) onInputFocusChange(false);
              }}
              onChange={(e) => {
                setToQuery(e.target.value);
                setToStopId('');
                setShowToDrop(true);
              }}
              placeholder="බහින හෝල්ට් එක තෝරන්න..."
              className="w-full bg-white/80 text-slate-900 text-base font-semibold px-3.5 py-3 rounded-2xl border border-white focus:bg-white focus:outline-none focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20 placeholder:text-slate-400 placeholder:font-normal shadow-2xs"
            />
            {shouldShowToDropdown && (
              <ul className="absolute left-0 right-0 mt-1.5 bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-2xl max-h-56 overflow-y-auto z-50 shadow-[0_12px_32px_rgba(0,0,0,0.14)] divide-y divide-slate-100">
                {filteredToStops.map(stop => (
                  <li
                    key={stop.id}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setToQuery(stop.name);
                      setToStopId(stop.id);
                      setShowToDrop(false);
                      if (onInputFocusChange) onInputFocusChange(false);
                      if (onStopSelected) onStopSelected();
                    }}
                    className="px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-blue-50/90 hover:text-[#0071E3] cursor-pointer flex items-center justify-between"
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
        <div className="mt-4 pt-3 border-t border-slate-300/40">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
            <History className="w-3.5 h-3.5 text-[#0071E3]" />
            <span>Recent Searches</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {recentSearches.map((item, idx) => (
              <button
                type="button"
                key={idx}
                onClick={() => onApplyRecent(item)}
                className="text-xs font-semibold bg-white/80 hover:bg-white text-slate-700 hover:text-[#0071E3] px-2.5 py-1.5 rounded-xl border border-white shadow-2xs flex items-center gap-1"
              >
                <span>{item.fromShort}</span>
                <span className="text-[#0071E3]">→</span>
                <span>{item.toShort}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}