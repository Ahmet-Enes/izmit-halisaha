"use client"

import {useEffect, useState} from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown, Filter } from 'lucide-react';

const getStatValue = (player, key) => {
    return player?.stats.find(stat => stat.type === key)?.count;
}

export default function StatsTable({ players, statKey, title, showAverage }) {
    const [sortConfig, setSortConfig] = useState({ key: statKey, direction: 'desc' });
    const [sortedPlayers, setSortedPlayers] = useState(players);
    const [filters, setFilters] = useState({
        [statKey]: { min: '', max: '' },
        'AVG': { min: '', max: '' },
        'GAMES_PLAYED': { min: '', max: '' }
    });
    const [activeFilter, setActiveFilter] = useState(null); // which column's filter is open

    useEffect(() => {
        let items = [];
        players.forEach(player => {
            const sortableItem = { ...player }; // Shallow copy to avoid mutating props
            const statValue = getStatValue(player, statKey);
            const gamesPlayed = getStatValue(player, 'GAMES_PLAYED');
            let average = 0;
            if (showAverage) {
                // Calculate average, handle division by zero
                average =
                    gamesPlayed > 0
                        ? (statValue / gamesPlayed).toFixed(2)
                        : '0.00';
            }
            const oldAvgIndex = sortableItem.stats.findIndex(stat => stat.type === 'AVG');
            if (oldAvgIndex !== -1) {
                sortableItem.stats = [...sortableItem.stats];
                sortableItem.stats[oldAvgIndex] = { ...sortableItem.stats[oldAvgIndex], count: average };
            } else {
                sortableItem.stats = [...player.stats, {type: 'AVG', count: average}];
            }
            items.push(sortableItem);
        });

        // Apply filters
        items = items.filter(player => {
            const keysToFilter = [statKey, 'AVG', 'GAMES_PLAYED'];
            for (const key of keysToFilter) {
                const val = parseFloat(getStatValue(player, key)) || 0;
                const min = filters[key]?.min;
                const max = filters[key]?.max;
                
                if (min !== '' && val < parseFloat(min)) return false;
                if (max !== '' && val > parseFloat(max)) return false;
            }
            return true;
        });

        if (sortConfig !== null) {
            items.sort((a, b) => {
                const aValue = parseFloat(getStatValue(a, sortConfig.key)) || 0;
                const bValue = parseFloat(getStatValue(b, sortConfig.key)) || 0;
                if (aValue < bValue) {
                    return sortConfig.direction === 'asc' ? -1 : 1;
                }
                if (aValue > bValue) {
                    return sortConfig.direction === 'asc' ? 1 : -1;
                }
                return 0;
            });
        }
        setSortedPlayers(items);
    }, [players, showAverage, statKey, sortConfig, filters]);

    const requestSort = (key) => {
        let direction = 'desc';
        // If already sorting by this key, toggle the direction
        if (sortConfig.key === key && sortConfig.direction === 'desc') {
            direction = 'asc';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key) => {
        if (sortConfig.key !== key) return <ChevronsUpDown size={14} className="text-gray-300" />;
        return sortConfig.direction === 'asc' 
            ? <ChevronUp size={14} className="text-green-600" /> 
            : <ChevronDown size={14} className="text-green-600" />;
    };

    const handleFilterChange = (key, type, value) => {
        setFilters(prev => ({
            ...prev,
            [key]: { ...prev[key], [type]: value }
        }));
    };

    const toggleFilter = (e, key) => {
        e.stopPropagation();
        setActiveFilter(activeFilter === key ? null : key);
    };

    const FilterOverlay = ({ columnKey }) => {
        if (activeFilter !== columnKey) return null;
        return (
            <div className="absolute top-full left-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-xl p-4 z-50 normal-case w-48" onClick={e => e.stopPropagation()}>
                <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Min</label>
                        <input
                            type="number"
                            value={filters[columnKey].min}
                            onChange={(e) => handleFilterChange(columnKey, 'min', e.target.value)}
                            className="w-full p-2 text-sm border border-gray-100 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 font-bold"
                            placeholder="Min"
                        />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Max</label>
                        <input
                            type="number"
                            value={filters[columnKey].max}
                            onChange={(e) => handleFilterChange(columnKey, 'max', e.target.value)}
                            className="w-full p-2 text-sm border border-gray-100 rounded bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 font-bold"
                            placeholder="Max"
                        />
                    </div>
                    <button 
                        onClick={() => setFilters(prev => ({ ...prev, [columnKey]: { min: '', max: '' } }))}
                        className="text-[10px] font-bold text-red-500 hover:text-red-700 uppercase"
                    >
                        Temizle
                    </button>
                </div>
            </div>
        );
    };

    return (
        <div className="w-full">
            <div className="overflow-x-auto rounded-lg border border-gray-100">
                <table className="w-full border-collapse">
                    <thead>
                    <tr className="bg-gray-50 text-gray-500 uppercase text-xs font-bold tracking-wider leading-normal">
                        <th className="py-4 px-4 text-center w-20">#</th>
                        <th className="py-4 px-4 text-left">Oyuncu</th>
                        <th className="py-4 px-4 text-left cursor-pointer select-none hover:bg-gray-100 transition-colors relative" onClick={() => requestSort(statKey)}>
                            <div className="flex items-center gap-1">
                                {title} {getSortIcon(statKey)}
                                <button onClick={(e) => toggleFilter(e, statKey)} className={`ml-auto p-1 rounded hover:bg-gray-200 transition-colors ${filters[statKey].min || filters[statKey].max ? 'text-green-600' : 'text-gray-300'}`}>
                                    <Filter size={14} />
                                </button>
                            </div>
                            <FilterOverlay columnKey={statKey} />
                        </th>
                        {showAverage && <th className="py-4 px-4 text-left cursor-pointer select-none hover:bg-gray-100 transition-colors relative" onClick={() => requestSort('AVG')}>
                            <div className="flex items-center gap-1">
                                Ortalama {getSortIcon('AVG')}
                                <button onClick={(e) => toggleFilter(e, 'AVG')} className={`ml-auto p-1 rounded hover:bg-gray-200 transition-colors ${filters['AVG'].min || filters['AVG'].max ? 'text-green-600' : 'text-gray-300'}`}>
                                    <Filter size={14} />
                                </button>
                            </div>
                            <FilterOverlay columnKey='AVG' />
                        </th>}
                        <th className="py-4 px-4 text-left cursor-pointer select-none hover:bg-gray-100 transition-colors relative" onClick={() => requestSort('GAMES_PLAYED')}>
                            <div className="flex items-center gap-1">
                                Maç Sayısı {getSortIcon('GAMES_PLAYED')}
                                <button onClick={(e) => toggleFilter(e, 'GAMES_PLAYED')} className={`ml-auto p-1 rounded hover:bg-gray-200 transition-colors ${filters['GAMES_PLAYED'].min || filters['GAMES_PLAYED'].max ? 'text-green-600' : 'text-gray-300'}`}>
                                    <Filter size={14} />
                                </button>
                            </div>
                            <FilterOverlay columnKey='GAMES_PLAYED' />
                        </th>
                    </tr>
                    </thead>
                    <tbody className="text-gray-700 text-sm">
                    {sortedPlayers.map((player, index) => {
                        const statValue = getStatValue(player, statKey);
                        const gamesPlayed = getStatValue(player, 'GAMES_PLAYED');
                        const average = getStatValue(player, 'AVG');

                        return (
                            <tr key={player.id} className="border-b border-gray-50 hover:bg-green-50/30 transition-colors">
                                <td className="py-4 px-4 text-center font-bold">
                                    <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full ${index === 0 ? 'bg-yellow-100 text-yellow-700' : index === 1 ? 'bg-gray-100 text-gray-600' : index === 2 ? 'bg-orange-100 text-orange-700' : 'text-gray-400'}`}>
                                        {index + 1}
                                    </span>
                                </td>
                                <td className="py-4 px-4 text-left font-bold">{player.name}</td>
                                <td className={`py-4 px-4 text-left ${statKey === 'POINTS' ? 'font-black text-green-600' : 'font-semibold'}`}>{statValue}</td>
                                {showAverage && <td className="py-4 px-4 text-left font-medium">{average}</td>}
                                <td className="py-4 px-4 text-left font-medium">{gamesPlayed}</td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
