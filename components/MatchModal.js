"use client"

import {getPlayerName} from "./MatchForm";
import { X, Calendar, Trophy, Users, Handshake, TrendingUp } from 'lucide-react';

export default function MatchModal({ match, onClose, players }) {
    if (!match) return null;

    // Filter goals and assists from events
    const scoredPlayers = [];
    match.events.forEach(event => {
        let scoredPlayer = scoredPlayers.find(player => player.id === event.playerId);
        if (scoredPlayer) {
            scoredPlayer.stats = [...scoredPlayer.stats, {'eventType': event.eventType, 'count': event.count}]
        } else {
            scoredPlayer = {
                id: event.playerId,
                stats: [{'eventType': event.eventType, 'count': event.count}]
            }
            scoredPlayers.push(scoredPlayer);
        }
        scoredPlayers.sort((a,b) => {
            const aGoal = a.stats.find(stat => stat.eventType === 'GOAL');
            const bGoal = b.stats.find(stat => stat.eventType === 'GOAL');
            if (aGoal) {
                if (bGoal) {
                    if (aGoal.count === bGoal.count) {
                        const aAssist = a.stats.find(stat => stat.eventType === 'ASSIST');
                        const bAssist = b.stats.find(stat => stat.eventType === 'ASSIST');
                        if (aAssist) {
                            if (bAssist) return aAssist?.count > bAssist?.count ? -1 : 1;
                            return -1;
                        }
                        return 1;
                    }
                    return aGoal.count > bGoal.count ? -1 : 1;
                } else {
                    return -1;
                }
            } else {
                if (bGoal) {
                    return 1;
                } else {
                    const aAssist = a.stats.find(stat => stat.eventType === 'ASSIST');
                    const bAssist = b.stats.find(stat => stat.eventType === 'ASSIST');
                    return aAssist.count > bAssist.count ? -1 : 1;
                }
            }
        })
    })

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[1000] p-4" onClick={onClose}>
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative shadow-2xl text-gray-800" onClick={(e) => e.stopPropagation()}>
                <button className="absolute top-4 right-4 bg-gray-100 hover:bg-gray-200 p-2 rounded-full text-gray-500 transition-colors z-10" onClick={onClose}>
                    <X size={24} />
                </button>
                
                <div className="p-8">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2 text-gray-500">
                                <Calendar size={18} />
                                <span className="font-semibold">{match.date}</span>
                            </div>
                            <h2 className="text-3xl font-black">Match Details</h2>
                        </div>
                        <div className="bg-green-100 text-green-700 px-4 py-2 rounded-xl flex items-center gap-2 font-black">
                            <Users size={20} />
                            <span>{match.squad.black.length + match.squad.white.length} Players</span>
                        </div>
                    </div>

                    {/* Score Card */}
                    <div className="bg-gray-50 rounded-2xl p-8 mb-8 shadow-inner">
                        <div className="flex justify-around items-center gap-4">
                            <div className="flex flex-col items-center gap-2">
                                <div className="w-16 h-16 bg-zinc-900 rounded-2xl shadow-lg flex items-center justify-center">
                                    <Trophy className="text-white" size={32} />
                                </div>
                                <span className="font-black text-zinc-900 uppercase tracking-widest text-sm">Siyah</span>
                            </div>

                            <div className="flex flex-col items-center">
                                <div className="text-5xl font-black tabular-nums bg-white px-6 py-3 rounded-2xl shadow-sm border border-gray-100">
                                    <span className="text-zinc-900">{match.score.black}</span>
                                    <span className="text-gray-300 mx-3">-</span>
                                    <span className="text-gray-400">{match.score.white}</span>
                                </div>
                            </div>

                            <div className="flex flex-col items-center gap-2">
                                <div className="w-16 h-16 bg-white border-2 border-gray-200 rounded-2xl shadow-md flex items-center justify-center">
                                    <Trophy className="text-gray-200" size={32} />
                                </div>
                                <span className="font-black text-gray-400 uppercase tracking-widest text-sm">Beyaz</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        {/* Scorers & Assists */}
                        <div>
                            <div className="flex items-center gap-2 mb-4 pb-2 border-b-2 border-gray-50">
                                <TrendingUp className="text-green-600" size={20} />
                                <h3 className="text-xl font-black">Performans</h3>
                            </div>
                            <ul className="space-y-3">
                                {scoredPlayers.length > 0 ? (
                                    scoredPlayers.map((player, index) => {
                                        const goal = player.stats.find(stat => stat.eventType === 'GOAL');
                                        const assist = player.stats.find(stat => stat.eventType === 'ASSIST');
                                        return <li key={index} className="flex justify-between items-center bg-gray-50 p-3 rounded-xl border border-transparent hover:border-green-100 transition-colors">
                                            <span className="font-bold text-gray-700">{getPlayerName(player.id, players)}</span>
                                            <div className="flex gap-3">
                                                {goal && goal.count > 0 && (
                                                    <div className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-0.5 rounded-lg text-xs font-black">
                                                         {goal.count} ⚽
                                                    </div>
                                                )}
                                                {assist && assist.count > 0 && (
                                                    <div className="flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-0.5 rounded-lg text-xs font-black">
                                                        {assist.count} <Handshake size={12} />
                                                    </div>
                                                )}
                                            </div>
                                        </li>
                                    })
                                ) : (
                                    <li className="py-8 text-center text-gray-400 italic bg-gray-50 rounded-xl">No goals recorded</li>
                                )}
                            </ul>
                        </div>

                        {/* Squads */}
                        <div>
                            <div className="flex items-center gap-2 mb-4 pb-2 border-b-2 border-gray-50">
                                <Users className="text-green-600" size={20} />
                                <h3 className="text-xl font-black">Kadrolar</h3>
                            </div>
                            <div className="flex flex-col gap-4">
                                <div className="bg-zinc-900 text-white p-5 rounded-2xl shadow-md">
                                    <div className="flex justify-between items-center mb-3 border-b border-zinc-800 pb-2">
                                        <h4 className="font-black text-[10px] uppercase tracking-widest text-zinc-500">Siyah Takım</h4>
                                        <span className="bg-zinc-800 text-zinc-400 text-[10px] px-2 py-0.5 rounded-full font-bold">{match.squad.black.length} Oyuncu</span>
                                    </div>
                                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs font-medium">
                                        {match.squad.black.map((player, i) => (
                                            <li key={i} className="flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                                                {getPlayerName(player, players)}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="bg-gray-50 border border-gray-200 p-5 rounded-2xl shadow-sm">
                                    <div className="flex justify-between items-center mb-3 border-b border-gray-200 pb-2">
                                        <h4 className="font-black text-[10px] uppercase tracking-widest text-gray-400">Beyaz Takım</h4>
                                        <span className="bg-white border border-gray-200 text-gray-400 text-[10px] px-2 py-0.5 rounded-full font-bold">{match.squad.white.length} Oyuncu</span>
                                    </div>
                                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs font-medium text-gray-600">
                                        {match.squad.white.map((player, i) => (
                                            <li key={i} className="flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-gray-300"></div>
                                                {getPlayerName(player, players)}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
