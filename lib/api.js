const BASE_URL = 'https://halisaha-be.onrender.com/api/v1';

const getHeaders = () => {
    if (typeof window === 'undefined') return { 'Content-Type': 'application/json' };
    const token = localStorage.getItem('authToken');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? 'Bearer ' + token : '',
    };
};

export const api = {
    login: (username, password) => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                return fetch(`${BASE_URL}/admin/login`, {
                    method: 'POST',
                    headers: getHeaders(),
                    body: JSON.stringify({
                        username: username,
                        password: password
                    })
                }).then(response => {
                    if (!response.ok) reject();
                    else resolve(response.json());
                }).catch(reject);
            }, 500);
        });
    },

    validateToken: () => {
        return new Promise((resolve, reject) => {
            if (typeof window === 'undefined') return reject();
            setTimeout(() => {
                fetch(`${BASE_URL}/admin/validate/token`, {
                    method: 'GET',
                    headers: getHeaders(),
                }).then(response => {
                    return response.ok ? resolve(true) : reject();
                }).catch(() => {
                    reject();
                })
            }, 300);
        });
    },

    getMatches: async (dateRange) => {
        const response = await fetch(`${BASE_URL}/match/result/all?startDate=${dateRange.start}&endDate=${dateRange.end}`);
        if (!response.ok) throw new Error('Failed to fetch players');
        const rawData = await response.json();
        return rawData.map((match) => {
            return {
                ...match,
                date: match.date.substring(0, 10)
            };
        });
    },

    saveMatchResult: async (matchData) => {
        const response = await fetch(`${BASE_URL}/admin/match/result`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(matchData)
        });
        if (!response.ok) throw new Error('Failed to update match');
        return response.json().then(match => {
            return {
                ...match,
                date: match.date.substring(0, 10)
            };
        });
    },

    getPlayers: async () => {
        const response = await fetch(`${BASE_URL}/player/all`);
        if (!response.ok) throw new Error('Failed to fetch players');
        return response.json();
    },

    getActivePlayers: async () => {
        const response = await fetch(`${BASE_URL}/player/active`);
        if (!response.ok) throw new Error('Failed to fetch players');
        return response.json();
    },

    getPlayerStats: async (dateRange) => {
        const response = await fetch(`${BASE_URL}/player/stats?startDate=${dateRange.start}&endDate=${dateRange.end}`);
        if (!response.ok) throw new Error('Failed to fetch player stats');
        return response.json();
    },
};
