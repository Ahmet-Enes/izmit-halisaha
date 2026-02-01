"use client"

import { useState, useEffect } from 'react';
import LoginPage from './LoginPage';
import { api } from '@/lib/api'; // We will create this mock api file

/**
 * This component wraps protected routes.
 * It checks for a token in localStorage.
 * 1. If no token, it renders <LoginPage />.
 * 2. If a token exists, it validates it with the backend.
 * 3. If valid, it renders the {children} (i.e., the AdminPage).
 * 4. If invalid, it clears the token and renders <LoginPage />.
 */
export default function AuthWrapper({ children }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // This effect runs on component mount to check auth status
        const checkAuth = async () => {
            const token = localStorage.getItem('authToken');

            if (!token) {
                setIsAuthenticated(false);
                setIsLoading(false);
                return;
            }

            // If token exists, validate it
            try {
                const isValid = await api.validateToken();
                if (isValid) {
                    setIsAuthenticated(true);
                } else {
                    // Token is invalid or expired
                    localStorage.removeItem('authToken');
                    setIsAuthenticated(false);
                }
            } catch (error) {
                console.error('Auth check failed:', error);
                localStorage.removeItem('authToken');
                setIsAuthenticated(false);
            } finally {
                setIsLoading(false);
            }
        };

        checkAuth();
    }, []); // Empty dependency array means this runs once on mount

    // This function is passed to LoginPage to update auth state on success
    const handleLoginSuccess = (token) => {
        localStorage.setItem('authToken', token);
        setIsAuthenticated(true);
    };

    // 1. Show loading spinner while checking token
    if (isLoading) {
        return <div className="text-center p-12 text-lg text-gray-500">Validating session...</div>;
    }

    // 2. If authenticated, show the protected content
    if (isAuthenticated) {
        return children;
    }

    // 3. If not authenticated, show the login page
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
}
