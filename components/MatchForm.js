"use client"

import {useEffect, useState} from 'react';
import {api} from "@/lib/api"; // Import the new player list
import { X, Save, Calendar, Trophy, Users, Goal, Handshake, Loader2, Plus, Trash2 } from 'lucide-react';

// --- Helper Functions ---

// Creates a squad array from the provided list
const createSquadArray = (squadList) => {
    return squadList && squadList.length > 0 ? [...squadList] : ['']; // At least one empty slot if none provided
};

// Generates the initial state for the form
const getInitialData = (match) => {
    if (match) {
        // Editing: Use match data
        return {
            ...match,
            squad: {
                black: createSquadArray(match.squad.black),
                white: createSquadArray(match.squad.white),
            },
        };
    } else {
        // New Match: Use a template
        return {
            date: new Date().toISOString().split('T')[0], // Today's date
            score: { black: 0, white: 0 },
            squad: {
                black: [''], 
                white: [''], 
            },
            events: [],
        };
    }
};

// --- PlayerList Component ---
// This is the master list of players for dropdowns
// We add "Guest Player" as a special option
// const masterPlayerList = [
//     ...allPlayers,
//     { id: 0, name: 'Guest Player' },
// ];

export function getPlayerName(id, masterPlayerList) {
    if (id === '0' || id === 0) {
        return 'Guest Player';
    }
    return masterPlayerList?.find(player => player.id.toString() === id?.toString())?.name;
}
/**
 * A reusable component for a single player slot (a dropdown).
 */
function PlayerSlot({
                        player, // The currently selected player name ('David', 'Guest Player', or '')
                        onChange, // Function to call when this slot changes
                        availablePlayers, // List of names that can be selected
                        masterPlayerList, // List of all players
                        className,
                    }) {
    return (
        <select value={player} onChange={onChange} className={`w-full p-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white text-sm font-medium transition-all ${className}`}>
            <option value="">-- Select Player --</option>

            {/* The currently selected player must always be in the list,
        even if they are selected elsewhere (to prevent it from vanishing).
      */}
            {player && !availablePlayers.find(p => p.id.toString() === player.toString()) && (
                <option value={player}>{getPlayerName(player.toString(), masterPlayerList)}</option>
            )}

            {/* Add all available players */}
            {availablePlayers.map((player) => (
                <option key={player.id} value={player.id}>
                    {player.name}
                </option>
            ))}
        </select>
    );
}

function StatSlot({
                      events,
                      eventType,
                      playerId,
                      handleEventChange,
                      className
                    }) {
    const matchEvent = events?.find(event => event.playerId === playerId && event.eventType === eventType);
    return (
        <input
            className={`w-full p-2 text-center rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-30 disabled:bg-gray-100 font-bold transition-all ${className}`}
            type="number"
            defaultValue={matchEvent?.count ? matchEvent.count : 0}
            onChange={(e) => {handleEventChange(eventType, playerId, e.target.value)}}
            disabled={!playerId}
            min="0"
        />
    );
}

// --- Main Form Component ---
export default function MatchForm({match, onSave, onClose, isSaving, serverError}) {
    const [matchData, setMatchData] = useState(getInitialData(match));
    const [error, setError] = useState(null);
    const [masterPlayerList, setMasterPlayerList] = useState([]);

    useEffect(() => {
        api.getActivePlayers().then(players => setMasterPlayerList([...players, { id: 0, name: 'Guest Player' }]))
    }, []);

    // --- Event Handlers ---
    const handleSubmit = (e) => {
        e.preventDefault();
        setError(null);

        // Validation: Check if any slot is still an empty string
        if (
            matchData.squad.black.some(id => id === '') ||
            matchData.squad.white.some(id => id === '')
        ) {
            setError('All player slots must be filled.');
            return;
        }

        if (matchData.squad.black.length === 0 || matchData.squad.white.length === 0) {
            setError('Each team must have at least one player.');
            return;
        }

        // Data is valid and already in the correct 8-player array format
        onSave(matchData);
    };

    // Handles simple form inputs like date and score
    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'blackScore') {
            setMatchData({ ...matchData, score: { ...matchData.score, black: parseInt(value) || 0 }});
        } else if (name === 'whiteScore') {
            setMatchData({ ...matchData, score: { ...matchData.score, white: parseInt(value) || 0 }});
        } else {
            setMatchData({ ...matchData, [name]: value });
        }
    };

    // Handles a change in any of the player dropdowns
    const handleSquadChange = (team, index, selectedPlayer) => {
        const newSquad = [...matchData.squad[team]]; // Copy the team's array
        newSquad[index] = selectedPlayer; // Update the specific slot

        setMatchData({
            ...matchData,
            squad: { ...matchData.squad, [team]: newSquad },
        });
    };

    const addPlayer = (team) => {
        setMatchData({
            ...matchData,
            squad: {
                ...matchData.squad,
                [team]: [...matchData.squad[team], '']
            }
        });
    };

    const removePlayer = (team, index) => {
        const newSquad = matchData.squad[team].filter((_, i) => i !== index);
        setMatchData({
            ...matchData,
            squad: {
                ...matchData.squad,
                [team]: newSquad
            }
        });
    };

    // Calculate which players are available for dropdowns
    // 1. Get all players *currently* selected in any slot
    const selectedPlayers = [
        ...matchData.squad.black,
        ...matchData.squad.white,
    ].filter(Boolean); // .filter(Boolean) removes empty strings

    // 2. Create the list of available players
    const availablePlayers = masterPlayerList
        .filter(player =>
            player.id === 0 || // "Guest Player" is always available
            !selectedPlayers.includes(player.id.toString()) // Player is not already selected
        );
    
    const handleEventChange = (eventType, playerId, count) => {
        const matchEvent = matchData.events?.find(event => event.playerId === playerId && event.eventType === eventType);
        if (matchEvent) {
            matchEvent.count = parseInt(count) || 0;
        } else {
            matchData.events.push({eventType: eventType, playerId: playerId, count: parseInt(count) || 0});
        }
    }

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[1000] p-4" onClick={() => !isSaving && onClose()}>
            <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[95vh] overflow-y-auto relative shadow-2xl text-gray-800" onClick={(e) => e.stopPropagation()}>
                <button 
                    className="absolute top-4 right-4 bg-gray-100 hover:bg-gray-200 p-2 rounded-full text-gray-500 transition-colors z-10 disabled:opacity-50" 
                    onClick={onClose}
                    disabled={isSaving}
                >
                    <X size={24} />
                </button>
                
                <div className="p-8">
                    <h2 className="text-3xl font-black mb-8">{match ? 'Edit Match Results' : 'Record New Match'}</h2>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Section 1: Date & Score */}
                        <div className="bg-gray-50 p-6 rounded-2xl shadow-inner grid grid-cols-1 md:grid-cols-3 gap-8 items-end">
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2" htmlFor="date">
                                    <Calendar size={14} /> Tarih
                                </label>
                                <input
                                    className="p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 bg-white font-bold"
                                    type="date"
                                    id="date"
                                    name="date"
                                    value={matchData.date}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            
                            <div className="md:col-span-2">
                                <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2 mb-2">
                                    <Trophy size={14} /> Maç Sonucu
                                </label>
                                <div className="flex items-center gap-4">
                                    <div className="flex-1 bg-zinc-900 p-3 rounded-xl flex items-center justify-between gap-3">
                                        <span className="text-white text-xs font-black uppercase tracking-tighter">Black</span>
                                        <input
                                            className="w-16 p-2 text-center bg-zinc-800 text-white rounded-lg border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-green-500 font-black text-xl"
                                            type="number"
                                            name="blackScore"
                                            value={matchData.score.black}
                                            onChange={handleChange}
                                            min="0"
                                        />
                                    </div>
                                    <span className="font-black text-2xl text-gray-300">-</span>
                                    <div className="flex-1 bg-white border-2 border-gray-100 p-3 rounded-xl flex items-center justify-between gap-3 shadow-sm">
                                        <span className="text-gray-400 text-xs font-black uppercase tracking-tighter">White</span>
                                        <input
                                            className="w-16 p-2 text-center bg-gray-50 text-gray-800 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 font-black text-xl"
                                            type="number"
                                            name="whiteScore"
                                            value={matchData.score.white}
                                            onChange={handleChange}
                                            min="0"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Squads & Stats */}
                        <div>
                            <div className="flex items-center gap-2 mb-6">
                                <Users className="text-green-600" size={24} />
                                <h3 className="text-xl font-black">Kadrolar</h3>
                            </div>
                            
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                {/* Black Team */}
                                <div className="bg-zinc-900 p-6 rounded-2xl shadow-xl">
                                    <div className="flex justify-between items-center mb-4 border-b border-zinc-800 pb-2">
                                        <span className="text-white font-black uppercase tracking-widest text-sm">Siyah Takım</span>
                                        <div className="flex items-center gap-4">
                                            <button 
                                                type="button"
                                                onClick={() => addPlayer('black')}
                                                className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded transition-colors"
                                            >
                                                <Plus size={12} /> Ekle
                                            </button>
                                            <div className="flex gap-4 px-2">
                                                <span className="text-[10px] font-black text-zinc-500 uppercase w-11 text-center">Gol</span>
                                                <span className="text-[10px] font-black text-zinc-500 uppercase w-11 text-center">Asist</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        {matchData.squad.black.map((playerId, index) => (
                                            <div key={index} className="flex gap-2 items-center">
                                                <div className="flex-1">
                                                    <PlayerSlot
                                                        player={playerId}
                                                        availablePlayers={availablePlayers}
                                                        masterPlayerList={masterPlayerList}
                                                        className="bg-zinc-800 text-white border-zinc-700"
                                                        onChange={(e) => handleSquadChange('black', index, e.target.value)}
                                                    />
                                                </div>
                                                <div className="w-11">
                                                    <StatSlot
                                                        events={matchData?.events}
                                                        eventType={'GOAL'}
                                                        playerId={playerId}
                                                        handleEventChange={handleEventChange}
                                                        className="bg-zinc-800 text-white border-zinc-700"
                                                    />
                                                </div>
                                                <div className="w-11">
                                                    <StatSlot
                                                        events={matchData?.events}
                                                        eventType={'ASSIST'}
                                                        playerId={playerId}
                                                        handleEventChange={handleEventChange}
                                                        className="bg-zinc-800 text-white border-zinc-700"
                                                    />
                                                </div>
                                                <button 
                                                    type="button"
                                                    onClick={() => removePlayer('black', index)}
                                                    className="p-2 text-zinc-500 hover:text-red-400 transition-colors"
                                                    title="Remove Player"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* White Team */}
                                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200 shadow-sm">
                                    <div className="flex justify-between items-center mb-4 border-b border-gray-200 pb-2">
                                        <span className="text-gray-400 font-black uppercase tracking-widest text-sm">Beyaz Takım</span>
                                        <div className="flex items-center gap-4">
                                            <button 
                                                type="button"
                                                onClick={() => addPlayer('white')}
                                                className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded transition-colors"
                                            >
                                                <Plus size={12} /> Ekle
                                            </button>
                                            <div className="flex gap-4 px-2">
                                                <span className="text-[10px] font-black text-gray-400 uppercase w-11 text-center">Gol</span>
                                                <span className="text-[10px] font-black text-gray-400 uppercase w-11 text-center">Asist</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        {matchData.squad.white.map((playerId, index) => (
                                            <div key={index} className="flex gap-2 items-center">
                                                <div className="flex-1">
                                                    <PlayerSlot
                                                        player={playerId}
                                                        availablePlayers={availablePlayers}
                                                        masterPlayerList={masterPlayerList}
                                                        className="bg-white"
                                                        onChange={(e) => handleSquadChange('white', index, e.target.value)}
                                                    />
                                                </div>
                                                <div className="w-11">
                                                    <StatSlot
                                                        events={matchData?.events}
                                                        eventType={'GOAL'}
                                                        playerId={playerId}
                                                        handleEventChange={handleEventChange}
                                                        className="bg-white"
                                                    />
                                                </div>
                                                <div className="w-11">
                                                    <StatSlot
                                                        events={matchData?.events}
                                                        eventType={'ASSIST'}
                                                        playerId={playerId}
                                                        handleEventChange={handleEventChange}
                                                        className="bg-white"
                                                    />
                                                </div>
                                                <button 
                                                    type="button"
                                                    onClick={() => removePlayer('white', index)}
                                                    className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                                                    title="Remove Player"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Error and Submit */}
                        {(error || serverError) && (
                            <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl text-center font-bold animate-pulse">
                                {error || serverError}
                            </div>
                        )}
                        
                        <div className="flex justify-end gap-4 pt-4 border-t border-gray-100">
                            <button 
                                type="button" 
                                className="py-3 px-8 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition-colors disabled:opacity-50" 
                                onClick={onClose}
                                disabled={isSaving}
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                className="flex items-center gap-2 py-3 px-10 rounded-xl font-black bg-green-600 text-white hover:bg-green-700 transition-all shadow-lg active:scale-95 disabled:bg-gray-400 disabled:scale-100 disabled:cursor-not-allowed"
                                disabled={isSaving}
                            >
                                {isSaving ? (
                                    <>
                                        <Loader2 size={20} className="animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save size={20} />
                                        Save Match Result
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
