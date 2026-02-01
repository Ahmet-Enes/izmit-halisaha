"use client"

import { useState } from 'react';
import StatsTable from './StatsTable';
import { BarChart3, Trophy, Handshake } from 'lucide-react';

export default function StatsTabs({ loading, players }) {
    const [activeTab, setActiveTab] = useState('Points'); // Default tab

    const tabs = [
        { key: 'Points', name: 'Puan', icon: Trophy },
        { key: 'Goals', name: 'Gol' },
        { key: 'Assists', name: 'Asist', icon: Handshake }
    ];

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm text-gray-800">
            <div className="flex border-b border-gray-200 mb-6">
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 px-6 cursor-pointer text-lg font-bold border-b-2 transition-all -mb-px ${
                            activeTab === tab.key 
                                ? 'text-green-600 border-green-600' 
                                : 'text-gray-400 border-transparent hover:text-gray-600 hover:border-gray-300'
                        }`}
                        onClick={() => setActiveTab(tab.key)}
                    >
                        {tab.icon ? <tab.icon size={20} /> : <>⚽</>}
                        {tab.name}
                    </button>
                ))}
            </div>
            {loading ?
                <div className="text-center p-12 text-lg text-gray-500">Loading statistics...</div> : <>
                {/* Render the correct table based on the active tab */}
                <div>
                    {activeTab === 'Points' && (
                        <StatsTable
                            players={players}
                            statKey="POINTS"
                            title="Puan"
                            showAverage={true}
                        />
                    )}
                    {activeTab === 'Goals' && (
                        <StatsTable
                            players={players}
                            statKey="GOALS"
                            title="Gol"
                            showAverage={true}
                        />
                    )}
                    {activeTab === 'Assists' && (
                        <StatsTable
                            players={players}
                            statKey="ASSISTS"
                            title="Asist"
                            showAverage={true}
                        />
                    )}
                </div>
            </>}
        </div>

    );
}
