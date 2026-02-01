"use client"

import { useState, useEffect } from 'react';
import MatchForm from './MatchForm'; // The form for adding/editing
import {api} from "@/lib/api";
import DatePicker from "./DatePicker";
import { Plus, LogOut, Edit2, List } from 'lucide-react';

export default function AdminPage({ dateRange, setDateRange }) {
    const [matches, setMatches] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingMatch, setEditingMatch] = useState(null);
    const today = new Date();
    const prevDate = new Date();
    prevDate.setMonth(today.getMonth()-1);

    useEffect(() => {
        // Fetch matches on component load
        // You would replace this with api.getMatches()
        api.getMatches(dateRange).then(res => setMatches(res)).then(() => setIsLoading(false));
    }, [dateRange]);

    const handleAddNewClick = () => {
        setEditingMatch(null); // Set to null for a new match
        setIsModalOpen(true);
    };

    const handleEditClick = (match) => {
        setEditingMatch(match); // Set to the specific match to edit
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingMatch(null);
        setSaveError(null);
    };

    const handleSaveMatch = async (matchData) => {
        setIsSaving(true);
        setSaveError(null);
        try {
            const savedMatch = await api.saveMatchResult(matchData);
            if (editingMatch) {
                setMatches(matches.map(m => m.id === matchData.id ? savedMatch : m));
            } else {
                setMatches([savedMatch, ...matches]);
            }
            handleCloseModal();
        } catch (err) {
            console.error('Save failed:', err);
            setSaveError(err.message || 'Maç kaydedilirken bir hata oluştu.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('authToken');
        window.location.reload(); // Easiest way to trigger AuthWrapper
    };

    if (isLoading) {
        return <div className="text-center p-12 text-lg text-gray-500">Loading matches...</div>;
    }

    return (
        <div className="max-w-6xl mx-auto my-8 px-5">
            <DatePicker dateRange={dateRange} setDateRange={setDateRange}/>
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                    <List className="text-green-600" size={24} />
                    <h2 className="text-2xl font-bold">Maç Yönetimi</h2>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white border-none py-2.5 px-5 rounded-lg text-base cursor-pointer transition-all shadow-md active:scale-95 font-bold" onClick={handleAddNewClick}>
                        <Plus size={18} />
                        Yeni Maç Ekle
                    </button>
                    <button className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white border-none py-2.5 px-5 rounded-lg text-base cursor-pointer transition-all shadow-md active:scale-95 font-bold" onClick={handleLogout}>
                        <LogOut size={18} />
                        Çıkış
                    </button>
                </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm text-gray-800">
                <div className="divide-y divide-gray-100">
                    {matches.length > 0 ? matches.map((match) => (
                        <div key={match.id} className="flex justify-between items-center p-5 hover:bg-gray-50 transition-colors">
                            <div className="flex flex-col gap-1">
                                <span className="font-bold text-lg">{match.date}</span>
                                <div className="flex items-center gap-2 text-gray-500">
                                    <span className="bg-zinc-100 px-2 py-0.5 rounded text-xs font-bold text-zinc-700">Siyah {match.score.black}</span>
                                    <span className="text-xs">vs</span>
                                    <span className="bg-white border border-gray-200 px-2 py-0.5 rounded text-xs font-bold text-gray-600">Beyaz {match.score.white}</span>
                                </div>
                            </div>
                            <button className="group flex items-center gap-2 bg-white hover:bg-green-50 text-gray-600 hover:text-green-700 border border-gray-200 hover:border-green-200 py-2 px-4 rounded-lg cursor-pointer transition-all font-bold shadow-sm" onClick={() => handleEditClick(match)}>
                                <Edit2 size={16} className="group-hover:rotate-12 transition-transform" />
                                Düzenle
                            </button>
                        </div>
                    )) : (
                        <div className="p-10 text-center text-gray-400">
                            Seçili zaman aralığında maç bulunmamıştır.
                        </div>
                    )}
                </div>
            </div>

            {/* The Add/Edit Modal */}
            {isModalOpen && (
                <MatchForm
                    match={editingMatch}
                    onSave={handleSaveMatch}
                    onClose={handleCloseModal}
                    isSaving={isSaving}
                    serverError={saveError}
                />
            )}
        </div>
    );
}
