"use client"

import {History, Calendar, CalendarIcon} from 'lucide-react';

export default function LastMatches({ loading, matches, onMatchClick }) {
    return (
        <div className="mb-10">
            <div className="flex items-center gap-2 mb-4">
                <CalendarIcon className="text-green-600" size={24} />
                <h2 className="text-2xl font-bold">Fikstür</h2>
            </div>
            {loading ? <div className="text-center p-12 text-lg text-gray-500">Loading...</div> : <>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-4">
                    {matches.map((match) => (
                        <div
                            key={match.id}
                            className="bg-white border border-gray-200 rounded-xl p-5 text-center cursor-pointer transition-all shadow-sm hover:shadow-lg hover:-translate-y-1 text-gray-800"
                            onClick={() => onMatchClick(match)}
                        >
                            <div className="flex items-center justify-center gap-1.5 text-sm text-gray-500 mb-3">
                                <Calendar size={14} />
                                <span>{match.date}</span>
                            </div>
                            <div className="flex justify-around items-center text-xl font-bold">
                                <span className="text-zinc-900">Siyah</span>
                                <span className="bg-green-600 text-white px-3 py-1 rounded-md shadow-inner">{match.score.black} - {match.score.white}</span>
                                <span className="text-gray-400">Beyaz</span>
                            </div>
                        </div>
                    ))}
                </div>
            </>}
        </div>
    );
}
