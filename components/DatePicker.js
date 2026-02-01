"use client"

import { useState } from 'react';
import { Search } from 'lucide-react';

export default function DatePicker({ dateRange, setDateRange}) {
    const [localRange, setLocalRange] = useState(dateRange);

    const handleApply = () => {
        setDateRange(localRange);
    };

    return <section className="flex flex-wrap items-center justify-center gap-5 bg-gradient-to-r from-green-700 to-emerald-900 text-white rounded-3xl p-8 shadow-xl mb-8">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6">
            <div>
                <h1 className="text-3xl font-black mb-2 tracking-tight">Haftalık Maç Takibi</h1>
                <p className="text-green-50 font-medium text-lg">Tarih seçimi yaparak maçları ve performansları analiz et.</p>
            </div>
            <div className="bg-white p-4 rounded-xl flex flex-col sm:flex-row gap-4 items-center shadow-md">
                <div className="flex flex-col">
                    <label className="text-xs font-bold text-gray-700 uppercase mb-1">Başlangıç</label>
                    <input
                        type="date"
                        value={localRange.start}
                        onChange={(e) => setLocalRange({ ...localRange, start: e.target.value })}
                        className="bg-gray-50 border border-gray-300 text-gray-900 font-bold rounded px-3 py-1.5 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                    />
                </div>
                <span className="hidden sm:block text-gray-400 font-bold">➝</span>
                <div className="flex flex-col">
                    <label className="text-xs font-bold text-gray-700 uppercase mb-1">Bitiş</label>
                    <input
                        type="date"
                        value={localRange.end}
                        onChange={(e) => setLocalRange({ ...localRange, end: e.target.value })}
                        className="bg-gray-50 border border-gray-300 text-gray-900 font-bold rounded px-3 py-1.5 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                    />
                </div>
            </div>
        </div>
        <button onClick={handleApply} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white border-none py-2.5 px-6 rounded-full cursor-pointer font-bold transition-all transform active:scale-95 shadow-md self-end mt-1 md:mt-0">
            <Search size={18} />
            Bul
        </button>
    </section>
}
