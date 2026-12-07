import React, { useState, useEffect, useMemo } from 'react';
import { 
  Bus, Search, Plus, 
  Clock, CheckCircle2, XCircle, 
  ChevronLeft, ExternalLink, Zap, MapPin, Navigation, ChevronRight, ArrowUpDown
} from 'lucide-react';
import { MapContainer, TileLayer, Polyline, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { STOPS, ROUTES, INITIAL_SCHEDULES } from './data/busData';
import SearchCard from './components/SearchCard';

// Fix Leaflet default marker icons in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function addMinutes(timeStr, minsToAdd) {
  const [h, m] = timeStr.split(':').map(Number);
  const totalMins = h * 60 + m + minsToAdd;
  const newH = Math.floor(totalMins / 60) % 24;
  const newM = totalMins % 60;
  return `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
}

function format12Hour(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return {
    time: `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    ampm
  };
}

function getServiceStyle(serviceType) {
  switch (serviceType) {
    case 'Normal':
      return {
        badgeClass: 'bg-[#D92D20] text-[#FDE047] border-[#B42318] shadow-inner',
        pillClass: 'bg-red-50/90 text-[#B42318] border-red-200',
        activeFilterClass: 'bg-[#D92D20] text-[#FDE047] border-[#B42318]',
        label: 'සාමාන්‍ය (Normal)',
        shortLabel: 'සාමාන්‍ය',
        rank: 1
      };
    case 'Semi-Luxury':
      return {
        badgeClass: 'bg-white text-[#0066CC] border-slate-300 shadow-sm',
        pillClass: 'bg-blue-50/90 text-[#0066CC] border-blue-200',
        activeFilterClass: 'bg-[#0066CC] text-white border-[#0066CC]',
        label: 'අර්ධ සුඛෝපභෝගී (Semi)',
        shortLabel: 'අර්ධ සුඛෝපභෝගී',
        rank: 2
      };
    case 'Luxury':
      return {
        badgeClass: 'bg-white text-[#15803D] border-slate-300 shadow-sm',
        pillClass: 'bg-emerald-50/90 text-[#15803D] border-emerald-200',
        activeFilterClass: 'bg-[#15803D] text-white border-[#15803D]',
        label: 'සුඛෝපභෝගී (Luxury)',
        shortLabel: 'සුඛෝපභෝගී',
        rank: 3
      };
    case 'Super-Luxury':
      return {
        badgeClass: 'bg-white text-[#7E22CE] border-slate-300 shadow-sm',
        pillClass: 'bg-purple-50/90 text-[#7E22CE] border-purple-200',
        activeFilterClass: 'bg-[#7E22CE] text-white border-[#7E22CE]',
        label: 'අධිසුඛෝපභෝගී (Super)',
        shortLabel: 'අධිසුඛෝපභෝගී',
        rank: 4
      };
    default:
      return {
        badgeClass: 'bg-[#D92D20] text-[#FDE047] border-[#B42318]',
        pillClass: 'bg-slate-100 text-slate-700 border-slate-200',
        activeFilterClass: 'bg-slate-900 text-white border-slate-900',
        label: serviceType || 'Normal',
        shortLabel: serviceType || 'Normal',
        rank: 5
      };
  }
}

const SERVICE_FILTERS = [
  { id: 'ALL', label: 'සියල්ල (All)' },
  { id: 'Normal', label: 'සාමාන්‍ය' },
  { id: 'Semi-Luxury', label: 'අර්ධ සුඛෝපභෝගී' },
  { id: 'Luxury', label: 'සුඛෝපභෝගී' },
  { id: 'Super-Luxury', label: 'අධිසුඛෝපභෝගී' },
  { id: 'LIMITED', label: '⚡ Limited' }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('search');
  const [selectedBus, setSelectedBus] = useState(null);
  const [isInputFocused, setIsInputFocused] = useState(false);

  // Filter & Sort States
  const [serviceFilter, setServiceFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('time'); // 'time' | 'service'

  const [schedules, setSchedules] = useState(() => {
    const saved = localStorage.getItem('bustime_schedules_v2');
    return saved ? JSON.parse(saved) : INITIAL_SCHEDULES;
  });

  const [votes, setVotes] = useState(() => {
    const saved = localStorage.getItem('bustime_votes_v2');
    return saved ? JSON.parse(saved) : {
      s3: { cancelled: 4, delayed: 0, running: 0, lastStop: '' },
      s5: { cancelled: 0, delayed: 2, running: 0, lastStop: 'Nugegoda' }
    };
  });

  const [userVoted, setUserVoted] = useState(() => {
    const saved = localStorage.getItem('bustime_user_voted_v2');
    return saved ? JSON.parse(saved) : {};
  });

  const [recentSearches, setRecentSearches] = useState(() => {
    const saved = localStorage.getItem('bustime_recent_v1');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('bustime_schedules_v2', JSON.stringify(schedules));
  }, [schedules]);

  useEffect(() => {
    localStorage.setItem('bustime_votes_v2', JSON.stringify(votes));
  }, [votes]);

  useEffect(() => {
    localStorage.setItem('bustime_user_voted_v2', JSON.stringify(userVoted));
  }, [userVoted]);

  useEffect(() => {
    localStorage.setItem('bustime_recent_v1', JSON.stringify(recentSearches));
  }, [recentSearches]);

  const [fromQuery, setFromQuery] = useState('');
  const [toQuery, setToQuery] = useState('');
  const [fromStopId, setFromStopId] = useState('');
  const [toStopId, setToStopId] = useState('');

  const [newRouteId, setNewRouteId] = useState('138');
  const [newDirection, setNewDirection] = useState('reverse');
  const [newTime, setNewTime] = useState('08:30');
  const [newServiceType, setNewServiceType] = useState('Normal');
  const [newIsLimited, setNewIsLimited] = useState(false);
  const [addSuccess, setAddSuccess] = useState(false);

  // Reset filter when route changes
  useEffect(() => {
    setServiceFilter('ALL');
  }, [fromStopId, toStopId]);

  useEffect(() => {
    if (fromStopId && toStopId && fromStopId !== toStopId) {
      const fromObj = STOPS.find(s => s.id === fromStopId);
      const toObj = STOPS.find(s => s.id === toStopId);
      if (fromObj && toObj) {
        setRecentSearches(prev => {
          const filtered = prev.filter(
            item => !(item.fromId === fromStopId && item.toId === toStopId)
          );
          const newItem = {
            fromId: fromObj.id,
            fromName: fromObj.name,
            fromShort: fromObj.name.split(' ')[0],
            toId: toObj.id,
            toName: toObj.name,
            toShort: toObj.name.split(' ')[0]
          };
          return [newItem, ...filtered].slice(0, 3);
        });
      }
    }
  }, [fromStopId, toStopId]);

  const handleSwap = () => {
    setFromQuery(toQuery);
    setToQuery(fromQuery);
    setFromStopId(toStopId);
    setToStopId(fromStopId);
    if (activeTab === 'details') setActiveTab('search');
  };

  const handleClearSearch = () => {
    setFromQuery('');
    setToQuery('');
    setFromStopId('');
    setToStopId('');
    setSelectedBus(null);
    setServiceFilter('ALL');
    if (activeTab === 'details') setActiveTab('search');
  };

  const applyRecentSearch = (item) => {
    setFromStopId(item.fromId);
    setFromQuery(item.fromName);
    setToStopId(item.toId);
    setToQuery(item.toName);
    if (activeTab === 'details') setActiveTab('search');
  };

  // Base matching buses for the selected route
  const baseMatchingBuses = useMemo(() => {
    if (!fromStopId || !toStopId || fromStopId === toStopId) return [];

    const results = [];

    ROUTES.forEach(route => {
      const fromIdx = route.stops.findIndex(s => s.stopId === fromStopId);
      const toIdx = route.stops.findIndex(s => s.stopId === toStopId);

      if (fromIdx !== -1 && toIdx !== -1) {
        const isForward = fromIdx < toIdx;
        const directionNeeded = isForward ? 'forward' : 'reverse';
        const maxOffset = route.stops[route.stops.length - 1].offsetMins;

        const fromOffset = isForward 
          ? route.stops[fromIdx].offsetMins 
          : maxOffset - route.stops[fromIdx].offsetMins;

        const toOffset = isForward 
          ? route.stops[toIdx].offsetMins 
          : maxOffset - route.stops[toIdx].offsetMins;

        const durationMins = toOffset - fromOffset;

        const routeSchedules = schedules.filter(
          sch => sch.routeId === route.id && sch.direction === directionNeeded
        );

        routeSchedules.forEach(sch => {
          const arrivalAtFrom = addMinutes(sch.startTime, fromOffset);
          const arrivalAtTo = addMinutes(sch.startTime, toOffset);

          const orderedStops = isForward ? route.stops : [...route.stops].reverse();
          const timeline = orderedStops.map(st => {
            const stopObj = STOPS.find(s => s.id === st.stopId);
            const offset = isForward ? st.offsetMins : maxOffset - st.offsetMins;
            return {
              ...stopObj,
              time: addMinutes(sch.startTime, offset)
            };
          });

          results.push({
            ...sch,
            routeNumber: route.number,
            routeName: route.name,
            arrivalAtFrom,
            arrivalAtTo,
            durationMins,
            timeline
          });
        });
      }
    });

    return results.sort((a, b) => a.arrivalAtFrom.localeCompare(b.arrivalAtFrom));
  }, [fromStopId, toStopId, schedules]);

  // Apply Service Filter & Sort
  const displayedBuses = useMemo(() => {
    let list = [...baseMatchingBuses];

    if (serviceFilter === 'LIMITED') {
      list = list.filter(b => b.isLimitedStop);
    } else if (serviceFilter !== 'ALL') {
      list = list.filter(b => b.serviceType === serviceFilter);
    }

    if (sortBy === 'service') {
      list.sort((a, b) => {
        const rankDiff = getServiceStyle(a.serviceType).rank - getServiceStyle(b.serviceType).rank;
        return rankDiff !== 0 ? rankDiff : a.arrivalAtFrom.localeCompare(b.arrivalAtFrom);
      });
    } else {
      list.sort((a, b) => a.arrivalAtFrom.localeCompare(b.arrivalAtFrom));
    }

    return list;
  }, [baseMatchingBuses, serviceFilter, sortBy]);

  // Count per category for filter pills
  const categoryCounts = useMemo(() => {
    const counts = {
      ALL: baseMatchingBuses.length,
      Normal: 0,
      'Semi-Luxury': 0,
      Luxury: 0,
      'Super-Luxury': 0,
      LIMITED: 0
    };
    baseMatchingBuses.forEach(b => {
      if (counts[b.serviceType] !== undefined) counts[b.serviceType] += 1;
      if (b.isLimitedStop) counts.LIMITED += 1;
    });
    return counts;
  }, [baseMatchingBuses]);

  const handleVote = (scheduleId, voteType) => {
    if (userVoted[scheduleId] === voteType) return;

    setVotes(prev => {
      const current = prev[scheduleId] || { cancelled: 0, delayed: 0, running: 0, lastStop: '' };
      const prevChoice = userVoted[scheduleId];

      const updated = { ...current };
      if (prevChoice && updated[prevChoice] > 0) {
        updated[prevChoice] -= 1;
      }
      updated[voteType] = (updated[voteType] || 0) + 1;

      return { ...prev, [scheduleId]: updated };
    });

    setUserVoted(prev => ({ ...prev, [scheduleId]: voteType }));
  };

  const handleSighting = (scheduleId, stopName) => {
    setVotes(prev => {
      const current = prev[scheduleId] || { cancelled: 0, delayed: 0, running: 0, lastStop: '' };
      return {
        ...prev,
        [scheduleId]: { ...current, lastStop: stopName, running: (current.running || 0) + 1 }
      };
    });
  };

  const handleAddSchedule = (e) => {
    e.preventDefault();
    const newEntry = {
      id: `custom_${Date.now()}`,
      routeId: newRouteId,
      direction: newDirection,
      startTime: newTime,
      serviceType: newServiceType,
      isLimitedStop: newIsLimited
    };
    setSchedules(prev => [...prev, newEntry]);
    setAddSuccess(true);
    setTimeout(() => {
      setAddSuccess(false);
      setActiveTab('search');
    }, 1200);
  };

  const getStatusInfo = (scheduleId) => {
    const v = votes[scheduleId] || { cancelled: 0, delayed: 0, running: 0 };
    if (v.cancelled >= 3) {
      return { label: `Cancelled (${v.cancelled})`, color: 'bg-red-50/90 text-[#D92D20] border-red-200', dot: 'bg-[#D92D20]' };
    }
    if (v.cancelled > 0) {
      return { label: `Cancel Report (${v.cancelled})`, color: 'bg-amber-50/90 text-[#B45309] border-amber-200', dot: 'bg-[#F59E0B]' };
    }
    if (v.delayed > 0) {
      return { label: `Delayed (${v.delayed})`, color: 'bg-amber-50/90 text-[#B45309] border-amber-200', dot: 'bg-[#F59E0B]' };
    }
    return { label: 'On Time', color: 'bg-emerald-50/90 text-[#15803D] border-emerald-200', dot: 'bg-[#16A34A]' };
  };

  return (
    <div className="min-h-screen flex flex-col antialiased selection:bg-[#0071E3] selection:text-white">
      
      {/* Frosted Glass Top Navigation Header */}
      <header className="bg-white/65 backdrop-blur-xl border-b border-white/80 shadow-[0_2px_15px_rgba(0,113,227,0.04)] sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0A84FF] via-[#0071E3] to-[#004999] shadow-[0_4px_12px_rgba(0,113,227,0.3)] border border-white/40 flex items-center justify-center text-white overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent h-1/2"></div>
              <Bus className="w-5 h-5 relative z-10 drop-shadow-xs" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 leading-none">BusTime LK</h1>
              <p className="text-[11px] font-semibold text-[#0071E3] mt-0.5">Live Crowdsourced Schedule</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center bg-white/60 backdrop-blur-md p-1 rounded-xl border border-white/90 shadow-2xs">
              <button
                onClick={() => setActiveTab('search')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                  activeTab === 'search' || activeTab === 'details'
                    ? 'bg-[#0071E3] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>Timetable</span>
              </button>
              <button
                onClick={() => setActiveTab('add')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                  activeTab === 'add'
                    ? 'bg-[#0071E3] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Time</span>
              </button>
            </div>

            <span className="text-[11px] font-bold tracking-wide px-2.5 py-1 rounded-full bg-white/75 text-[#0071E3] border border-white/90 shadow-2xs">
              V1.2
            </span>
          </div>
        </div>
      </header>

      {/* Main Responsive Container */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-5 pb-28 md:pb-10">
        
        {activeTab === 'add' ? (
          /* ================= PAGE 3: CONTRIBUTE / ADD DATA ================= */
          <div className="max-w-lg mx-auto space-y-5">
            <div className="bg-white/65 backdrop-blur-xl p-4 rounded-3xl border border-white/90 shadow-[0_8px_32px_rgba(0,113,227,0.06)] flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Add Bus Time</h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  අලුත් බස් වෙලාවක් ටයිම්ටේබල් එකට එකතු කරන්න.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('search')}
                className="text-xs font-bold text-[#0071E3] bg-white/80 px-3 py-2 rounded-xl border border-white"
              >
                ← Back
              </button>
            </div>

            <form onSubmit={handleAddSchedule} className="bg-white/65 backdrop-blur-xl p-5 rounded-3xl border border-white/90 shadow-[0_8px_32px_rgba(0,113,227,0.06)] space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                  Route Number
                </label>
                <select
                  value={newRouteId}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  onChange={(e) => setNewRouteId(e.target.value)}
                  className="w-full bg-white/85 text-slate-900 text-base font-semibold px-3.5 py-3.5 rounded-2xl border border-white focus:bg-white focus:outline-none focus:border-[#0071E3]"
                >
                  <option value="138">138 - Pettah / Kottawa / Homagama</option>
                  <option value="122">122 - Pettah / Avissawella</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                  Direction (ගමන් දිශාව)
                </label>
                <select
                  value={newDirection}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  onChange={(e) => setNewDirection(e.target.value)}
                  className="w-full bg-white/85 text-slate-900 text-base font-semibold px-3.5 py-3.5 rounded-2xl border border-white focus:bg-white focus:outline-none focus:border-[#0071E3]"
                >
                  <option value="reverse">Towards Pettah (කොළඹ දෙසට)</option>
                  <option value="forward">From Pettah (පිටකොටුවේ සිට)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                  Start Time (ආරම්භක වෙලාව)
                </label>
                <input
                  type="time"
                  required
                  value={newTime}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="w-full bg-white/85 text-slate-900 text-base font-semibold px-3.5 py-3.5 rounded-2xl border border-white focus:bg-white focus:outline-none focus:border-[#0071E3]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                  Service Type (බස් සේවාව)
                </label>
                <select
                  value={newServiceType}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  onChange={(e) => setNewServiceType(e.target.value)}
                  className="w-full bg-white/85 text-slate-900 text-base font-semibold px-3.5 py-3.5 rounded-2xl border border-white focus:bg-white focus:outline-none focus:border-[#0071E3]"
                >
                  <option value="Normal">සාමාන්‍ය ගාස්තු (Normal - රතු/කහ)</option>
                  <option value="Semi-Luxury">අර්ධ සුඛෝපභෝගී (Semi-Luxury - සුදු/නිල්)</option>
                  <option value="Luxury">සුඛෝපභෝගී (Luxury - සුදු/කොළ)</option>
                  <option value="Super-Luxury">අධිසුඛෝපභෝගී (Super Luxury - සුදු/දම්)</option>
                </select>
              </div>

              <div className="pt-1">
                <label className="flex items-center gap-3 bg-white/85 p-3.5 rounded-2xl border border-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newIsLimited}
                    onChange={(e) => setNewIsLimited(e.target.checked)}
                    className="w-5 h-5 accent-[#0071E3] rounded"
                  />
                  <div className="flex items-center gap-1.5 font-semibold text-sm text-slate-900">
                    <Zap className="w-4 h-4 text-[#F59E0B] fill-current" />
                    <span>සීමිත නැවතුම් (Limited Stop)</span>
                  </div>
                </label>
              </div>

              <button
                type="submit"
                className="w-full bg-[#0071E3] hover:bg-[#0062CC] text-white text-base font-bold py-4 rounded-2xl shadow-md shadow-[#0071E3]/20 active:opacity-90 mt-2"
              >
                {addSuccess ? '✓ Saved to Timetable!' : 'Add Bus Schedule'}
              </button>
            </form>
          </div>
        ) : (
          /* ================= SPLIT SCREEN: LEFT SEARCH | RIGHT LIST / DETAILS ================= */
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            
            {/* LEFT PANEL */}
            <div className={`md:col-span-5 md:sticky md:top-20 space-y-4 relative z-40 ${activeTab === 'details' ? 'hidden md:block' : 'block'}`}>
              <SearchCard
                fromQuery={fromQuery}
                setFromQuery={setFromQuery}
                toQuery={toQuery}
                setToQuery={setToQuery}
                fromStopId={fromStopId}
                setFromStopId={setFromStopId}
                toStopId={toStopId}
                setToStopId={setToStopId}
                onSwap={handleSwap}
                onClear={handleClearSearch}
                recentSearches={recentSearches}
                onApplyRecent={applyRecentSearch}
                onInputFocusChange={setIsInputFocused}
                onStopSelected={() => {
                  if (activeTab === 'details') setActiveTab('search');
                }}
              />
            </div>

            {/* RIGHT PANEL */}
            <div className="md:col-span-7 relative z-10">
              
              {/* VIEW A: SEARCH RESULTS LIST */}
              {activeTab === 'search' && (
                <div>
                  {(!fromStopId || !toStopId) ? (
                    <div className="bg-white/65 backdrop-blur-xl rounded-3xl p-10 text-center border border-white/90 shadow-[0_8px_32px_rgba(0,113,227,0.06)] space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-white/90 text-[#0071E3] flex items-center justify-center mx-auto border border-white shadow-xs">
                        <Navigation className="w-6 h-6" />
                      </div>
                      <p className="text-base font-bold text-slate-900">
                        ගමනාන්තය තෝරන්න
                      </p>
                      <p className="text-sm text-slate-600 max-w-[280px] mx-auto leading-relaxed">
                        නගින හෝල්ට් එක සහ බහින හෝල්ට් එක තෝරා බස් වෙලාවල් බලන්න.
                      </p>
                    </div>
                  ) : baseMatchingBuses.length === 0 ? (
                    <div className="bg-white/65 backdrop-blur-xl rounded-3xl p-8 text-center border border-white/90">
                      <p className="text-base font-semibold text-slate-700">
                        මෙම නැවතුම් අතර සෘජු බස් රථ හමු නොවීය.
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Filter & Sort Controls Bar */}
                      <div className="bg-white/65 backdrop-blur-xl p-3 rounded-2xl border border-white/90 shadow-[0_4px_20px_rgba(0,113,227,0.04)] mb-3.5 space-y-2.5">
                        <div className="flex items-center justify-between px-1">
                          <h2 className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                            Available Buses ({displayedBuses.length})
                          </h2>

                          {/* Sort Toggle Button */}
                          <button
                            type="button"
                            onClick={() => setSortBy(prev => prev === 'time' ? 'service' : 'time')}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0071E3] bg-white/85 hover:bg-white px-2.5 py-1 rounded-xl border border-white shadow-2xs"
                          >
                            <ArrowUpDown className="w-3.5 h-3.5" />
                            <span>{sortBy === 'time' ? 'Sort: Time' : 'Sort: Service'}</span>
                          </button>
                        </div>

                        {/* Service Category Filter Pills */}
                        <div className="flex flex-wrap gap-1.5">
                          {SERVICE_FILTERS.map(filter => {
                            const count = categoryCounts[filter.id] || 0;
                            if (filter.id !== 'ALL' && count === 0) return null;

                            const isSelected = serviceFilter === filter.id;
                            const activeStyle = filter.id === 'ALL' || filter.id === 'LIMITED'
                              ? 'bg-[#0071E3] text-white border-[#0071E3]'
                              : getServiceStyle(filter.id).activeFilterClass;

                            return (
                              <button
                                key={filter.id}
                                type="button"
                                onClick={() => setServiceFilter(filter.id)}
                                className={`text-xs font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${
                                  isSelected
                                    ? `${activeStyle} shadow-xs`
                                    : 'bg-white/80 hover:bg-white text-slate-700 border-white'
                                }`}
                              >
                                <span>{filter.label}</span>
                                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                                  isSelected ? 'bg-black/15 text-current' : 'bg-slate-200/80 text-slate-600'
                                }`}>
                                  {count}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Filtered Bus Cards List */}
                      {displayedBuses.length === 0 ? (
                        <div className="bg-white/65 backdrop-blur-xl rounded-3xl p-8 text-center border border-white/90 space-y-2">
                          <p className="text-sm font-bold text-slate-700">
                            තෝරාගත් සේවා වර්ගයට අදාළ බස් රථ නොමැත.
                          </p>
                          <button
                            onClick={() => setServiceFilter('ALL')}
                            className="text-xs font-bold text-[#0071E3] underline"
                          >
                            සියලුම බස් පෙන්වන්න (Show All)
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {displayedBuses.map(bus => {
                            const status = getStatusInfo(bus.id);
                            const serviceStyle = getServiceStyle(bus.serviceType);
                            const busVotes = votes[bus.id];
                            const depTime = format12Hour(bus.arrivalAtFrom);
                            const arrTime = format12Hour(bus.arrivalAtTo);

                            return (
                              <div
                                key={bus.id}
                                onClick={() => {
                                  setSelectedBus(bus);
                                  setActiveTab('details');
                                }}
                                className="bg-white/65 backdrop-blur-xl hover:bg-white/90 hover:border-[#0071E3]/50 active:bg-white p-4 rounded-3xl cursor-pointer border border-white/90 shadow-[0_4px_20px_rgba(0,113,227,0.05)]"
                              >
                                <div className="flex items-start justify-between gap-2 mb-3">
                                  <div className="flex items-center gap-3.5">
                                    <div className={`min-w-[64px] text-center text-2xl font-black tracking-tight px-3 py-2 rounded-2xl border-2 ${serviceStyle.badgeClass}`}>
                                      {bus.routeNumber}
                                    </div>

                                    <div>
                                      <div className="flex items-baseline gap-1 tabular-nums">
                                        <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
                                          {depTime.time}
                                        </span>
                                        <span className="text-xs font-bold text-slate-500">
                                          {depTime.ampm}
                                        </span>
                                      </div>
                                      <div className="text-xs font-medium text-slate-600 mt-0.5 tabular-nums">
                                        Arrives {arrTime.time} {arrTime.ampm} • {bus.durationMins} min
                                      </div>
                                    </div>
                                  </div>

                                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${status.color}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`}></span>
                                    {status.label}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/50">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border ${serviceStyle.pillClass}`}>
                                      {serviceStyle.label}
                                    </span>
                                    {bus.isLimitedStop && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold bg-slate-900 text-white">
                                        <Zap className="w-3 h-3 fill-current text-[#FDE047]" />
                                        <span>Limited</span>
                                      </span>
                                    )}
                                  </div>

                                  {busVotes?.lastStop ? (
                                    <span className="text-xs font-bold text-[#0071E3] flex items-center gap-1">
                                      <MapPin className="w-3.5 h-3.5" />
                                      <span>{busVotes.lastStop}</span>
                                    </span>
                                  ) : (
                                    <ChevronRight className="w-4 h-4 text-slate-400" />
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* VIEW B: SELECTED BUS DETAILS, MAP & VOTING */}
              {activeTab === 'details' && selectedBus && (
                <div className="space-y-4">
                  <button
                    onClick={() => setActiveTab('search')}
                    className="w-full bg-white/65 backdrop-blur-xl hover:bg-white/90 p-3.5 rounded-2xl border border-white/90 shadow-xs flex items-center justify-between text-[#0071E3] font-bold text-sm"
                  >
                    <span className="flex items-center gap-1">
                      <ChevronLeft className="w-5 h-5" />
                      <span>Back to Bus List</span>
                    </span>
                    <span className="text-xs text-slate-600 font-semibold">
                      {fromQuery.split(' ')[0]} → {toQuery.split(' ')[0]}
                    </span>
                  </button>

                  <div className="bg-white/65 backdrop-blur-xl p-5 rounded-3xl border border-white/90 shadow-[0_8px_32px_rgba(0,113,227,0.06)]">
                    <div className="flex items-center justify-between mb-3">
                      <div className={`text-3xl font-black px-4 py-1.5 rounded-2xl border-2 ${getServiceStyle(selectedBus.serviceType).badgeClass}`}>
                        {selectedBus.routeNumber}
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className={`text-xs font-bold px-3 py-1 rounded-xl border ${getServiceStyle(selectedBus.serviceType).pillClass}`}>
                          {getServiceStyle(selectedBus.serviceType).label}
                        </span>
                        {selectedBus.isLimitedStop && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold bg-slate-900 text-white">
                            <Zap className="w-3.5 h-3.5 fill-current text-[#FDE047]" />
                            <span>Limited Stop (සීමිත නැවතුම්)</span>
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-sm font-medium text-slate-600 mb-3">{selectedBus.routeName}</p>
                    <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500 uppercase">Your Pickup Time</span>
                      <span className="text-xl font-extrabold text-slate-900 tabular-nums">
                        {format12Hour(selectedBus.arrivalAtFrom).time} {format12Hour(selectedBus.arrivalAtFrom).ampm}
                      </span>
                    </div>
                  </div>

                  {/* Crowdsourced Voting Card */}
                  <div className="bg-white/65 backdrop-blur-xl p-5 rounded-3xl border border-white/90 shadow-[0_8px_32px_rgba(0,113,227,0.06)] space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                        Live Crowdsourced Status
                      </h3>
                      <span className="text-[11px] font-medium text-slate-500">Tap to update</span>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2.5">
                      <button
                        onClick={() => handleVote(selectedBus.id, 'running')}
                        className={`p-3 rounded-2xl flex flex-col items-center gap-1.5 font-bold text-xs border ${
                          userVoted[selectedBus.id] === 'running'
                            ? 'bg-[#16A34A] text-white border-[#16A34A] shadow-sm'
                            : 'bg-white/80 text-slate-700 border-white hover:bg-emerald-50/90'
                        }`}
                      >
                        <CheckCircle2 className="w-5 h-5" />
                        <span>Running ({votes[selectedBus.id]?.running || 0})</span>
                      </button>

                      <button
                        onClick={() => handleVote(selectedBus.id, 'delayed')}
                        className={`p-3 rounded-2xl flex flex-col items-center gap-1.5 font-bold text-xs border ${
                          userVoted[selectedBus.id] === 'delayed'
                            ? 'bg-[#F59E0B] text-white border-[#F59E0B] shadow-sm'
                            : 'bg-white/80 text-slate-700 border-white hover:bg-amber-50/90'
                        }`}
                      >
                        <Clock className="w-5 h-5" />
                        <span>Delayed ({votes[selectedBus.id]?.delayed || 0})</span>
                      </button>

                      <button
                        onClick={() => handleVote(selectedBus.id, 'cancelled')}
                        className={`p-3 rounded-2xl flex flex-col items-center gap-1.5 font-bold text-xs border ${
                          userVoted[selectedBus.id] === 'cancelled'
                            ? 'bg-[#D92D20] text-white border-[#D92D20] shadow-sm'
                            : 'bg-white/80 text-slate-700 border-white hover:bg-red-50/90'
                        }`}
                      >
                        <XCircle className="w-5 h-5" />
                        <span>Cancel ({votes[selectedBus.id]?.cancelled || 0})</span>
                      </button>
                    </div>

                    {/* Live Sighting Update */}
                    <div className="pt-3 border-t border-slate-200/60">
                      <label className="block text-xs font-bold text-slate-600 mb-2">
                        දැන් බස් එක පහු කළේ කොතනද? (Live Sighting)
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {selectedBus.timeline.slice(0, 5).map(st => {
                          const shortName = st.name.split(' ')[0];
                          const isSelected = votes[selectedBus.id]?.lastStop === shortName;
                          return (
                            <button
                              key={st.id}
                              onClick={() => handleSighting(selectedBus.id, shortName)}
                              className={`text-xs font-semibold px-3 py-2 rounded-xl border ${
                                isSelected
                                  ? 'bg-[#0071E3] text-white border-[#0071E3] shadow-sm'
                                  : 'bg-white/80 text-slate-700 border-white hover:bg-white'
                              }`}
                            >
                              Passed {shortName}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Interactive OpenStreetMap Card */}
                  <div className="bg-white/65 backdrop-blur-xl p-4 rounded-3xl border border-white/90 shadow-[0_8px_32px_rgba(0,113,227,0.06)] space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                        Route Map
                      </h3>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(fromQuery)}&destination=${encodeURIComponent(toQuery)}&travelmode=transit`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0071E3] bg-white/90 px-3 py-1.5 rounded-xl border border-white"
                      >
                        <span>Google Maps</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    <div className="h-60 rounded-2xl overflow-hidden border border-white z-10 relative">
                      <MapContainer
                        center={[selectedBus.timeline[0].lat, selectedBus.timeline[0].lng]}
                        zoom={12}
                        style={{ height: '100%', width: '100%' }}
                      >
                        <TileLayer
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          attribution='&copy; OpenStreetMap'
                        />
                        <Polyline
                          positions={selectedBus.timeline.map(s => [s.lat, s.lng])}
                          color="#0071E3"
                          weight={5}
                        />
                        {selectedBus.timeline.map(st => {
                          const t = format12Hour(st.time);
                          return (
                            <Marker key={st.id} position={[st.lat, st.lng]}>
                              <Popup>
                                <strong>{st.name}</strong><br />
                                Est: {t.time} {t.ampm}
                              </Popup>
                            </Marker>
                          );
                        })}
                      </MapContainer>
                    </div>
                  </div>

                  {/* Stop-by-Stop Vertical Route Line */}
                  <div className="bg-white/65 backdrop-blur-xl p-5 rounded-3xl border border-white/90 shadow-[0_8px_32px_rgba(0,113,227,0.06)]">
                    <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-4">
                      Stop Timeline
                    </h3>
                    <div className="space-y-0">
                      {selectedBus.timeline.map((st, idx) => {
                        const isUserStop = st.id === fromStopId || st.id === toStopId;
                        const isLast = idx === selectedBus.timeline.length - 1;
                        const t = format12Hour(st.time);

                        return (
                          <div key={st.id} className="flex items-stretch justify-between">
                            <div className="flex items-start gap-3.5">
                              <div className="flex flex-col items-center">
                                <div className={`w-3.5 h-3.5 rounded-full mt-1 ${
                                  isUserStop 
                                    ? 'bg-[#0071E3] ring-4 ring-blue-100' 
                                    : 'bg-slate-400 border-2 border-white'
                                }`} />
                                {!isLast && <div className="w-[2px] flex-1 bg-slate-300/80 my-1 min-h-[22px]" />}
                              </div>
                              <span className={`text-sm pb-4 ${
                                isUserStop ? 'font-bold text-slate-900' : 'font-medium text-slate-600'
                              }`}>
                                {st.name}
                              </span>
                            </div>
                            <span className={`text-sm tabular-nums ${
                              isUserStop ? 'font-bold text-[#0071E3]' : 'font-semibold text-slate-700'
                            }`}>
                              {t.time} {t.ampm}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Mobile-Only Frosted Glass Bottom Navigation Bar */}
      {!isInputFocused && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/75 backdrop-blur-xl border-t border-white/90 shadow-[0_-4px_20px_rgba(0,113,227,0.05)] px-8 py-2.5 flex justify-around items-center z-50">
          <button
            onClick={() => setActiveTab('search')}
            className={`flex flex-col items-center gap-1 px-4 py-1 rounded-xl ${
              activeTab === 'search' || activeTab === 'details' ? 'text-[#0071E3]' : 'text-slate-500'
            }`}
          >
            <Search className="w-5 h-5 stroke-[2.5]" />
            <span className="text-[11px] font-bold">Search</span>
          </button>

          <button
            onClick={() => setActiveTab('add')}
            className={`flex flex-col items-center gap-1 px-4 py-1 rounded-xl ${
              activeTab === 'add' ? 'text-[#0071E3]' : 'text-slate-500'
            }`}
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
            <span className="text-[11px] font-bold">Add Time</span>
          </button>
        </nav>
      )}
    </div>
  );
}