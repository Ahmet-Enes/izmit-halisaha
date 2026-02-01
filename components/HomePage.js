"use client"

import {useEffect, useState} from 'react';
import StatsTabs from './StatsTabs';
import LastMatches from './LastMatches';
import MatchModal from './MatchModal';
import {api} from "@/lib/api";
import DatePicker from "./DatePicker";

export default function HomePage({ dateRange, setDateRange }) {
    const [matches, setMatches] = useState([]);
    const [selectedMatch, setSelectedMatch] = useState(null);
    const [playerStats, setPlayerStats] = useState([]);
    const [allPlayers, setAllPlayers] =  useState([]);
    const [isMatchesLoading, setMatchesLoading] = useState(true);
    const [isPlayersLoading, setPlayersLoading] = useState(true);

    useEffect(() => {
        setMatchesLoading(true);
        api.getMatches(dateRange).then(res => {
            setMatches(res);
            setMatchesLoading(false);
        });
    }, [dateRange]);

    useEffect(() => {
        setPlayersLoading(true);
        api.getPlayerStats(dateRange).then(res => {
            setPlayerStats(res);
            setPlayersLoading(false);
        });
    }, [dateRange]);

    useEffect(() => {
        api.getPlayers().then(players => setAllPlayers(players))
    }, []);

    const handleMatchClick = (match) => {
        setSelectedMatch(match);
    };

    const handleCloseModal = () => {
        setSelectedMatch(null);
    };

    return (
        <div className="max-w-6xl mx-auto my-8 px-5">
            <DatePicker dateRange={dateRange} setDateRange={setDateRange} />
            {/* Section for Last Game Scores */}
            <LastMatches loading={isMatchesLoading} matches={matches} onMatchClick={handleMatchClick} />

            {/* Section for Stats Tables */}
            <StatsTabs loading={isPlayersLoading} players={playerStats} />

            {/* The Modal (only shows when a match is selected) */}
            {selectedMatch && (
                <MatchModal match={selectedMatch} onClose={handleCloseModal} players={allPlayers} />
            )}
        </div>
    );
}
