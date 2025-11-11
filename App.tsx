import React, { useState, useMemo, createContext, useContext, useCallback, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import type { User, AuthContextType, ToastContextType, ToastMessage } from './types';
import { authService } from './services/authService';

import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import HomePage from './components/pages/HomePage';
import AuthPage from './components/pages/AuthPage';
import DashboardPage from './components/pages/DashboardPage';
import ProfilePage from './components/pages/ProfilePage';
import PostTaskPage from './components/pages/PostTaskPage';
import SubscriptionPage from './components/pages/SubscriptionPage';
import TaskDetailsPage from './components/pages/TaskDetailsPage';
import AdminDashboard from './components/pages/AdminDashboard';
import Toast from './components/ui/Toast';

export const AuthContext = createContext<AuthContextType | null>(null);
export const ToastContext = createContext<ToastContextType | null>(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("useToast must be used within a ToastProvider");
    }
    return context;
};

const App: React.FC = () => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    useEffect(() => {
        setLoading(true);
        const { data: authListener } = authService.onAuthStateChange((user) => {
            setCurrentUser(user);
            setLoading(false);
        });

        return () => {
            authListener.subscription.unsubscribe();
        };
    }, []);

    const login = async (user: User) => {
        // This is now mainly handled by onAuthStateChange, but we can set it manually
        setCurrentUser(user);
    };

    const logout = async () => {
        await authService.signOut();
        setCurrentUser(null);
    };

    const addToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
        const id = Date.now();
        setToasts(prevToasts => [...prevToasts, { id, message, type }]);
    }, []);

    const removeToast = useCallback((id: number) => {
        setToasts(prevToasts => prevToasts.filter(toast => toast.id !== id));
    }, []);

    const authContextValue = useMemo(() => ({
        user: currentUser,
        login,
        logout,
        isLoading: loading,
    }), [currentUser, loading]);

    const toastContextValue = useMemo(() => ({ addToast }), [addToast]);
    
    if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <p>Uygulama Yükleniyor...</p>
        </div>
      );
    }

    return (
        <AuthContext.Provider value={authContextValue}>
            <ToastContext.Provider value={toastContextValue}>
                <HashRouter>
                    <div className="min-h-screen flex flex-col">
                        <Header />
                        <main className="flex-grow container mx-auto px-4 py-8">
                            <Routes>
                                <Route path="/" element={<HomePage />} />
                                <Route path="/auth" element={!currentUser ? <AuthPage /> : <Navigate to="/dashboard" />} />
                                
                                {/* Protected Routes */}
                                <Route path="/dashboard" element={currentUser ? <DashboardPage /> : <Navigate to="/auth" />} />
                                <Route path="/profile" element={currentUser ? <ProfilePage /> : <Navigate to="/auth" />} />
                                <Route
                                    path="/subscribe"
                                    element={currentUser ? <SubscriptionPage /> : <Navigate to="/auth" />}
                                />
                                <Route path="/post-task" element={currentUser ? <PostTaskPage /> : <Navigate to="/auth" />} />
                                <Route path="/task/:id" element={currentUser ? <TaskDetailsPage /> : <Navigate to="/auth" />} />
                                <Route
                                    path="/admin"
                                    element={currentUser?.is_admin ? <AdminDashboard /> : <Navigate to="/" />}
                                />

                                <Route path="*" element={<Navigate to="/" />} />
                            </Routes>
                        </main>
                        <Footer />
                    </div>
                </HashRouter>
                <div aria-live="assertive" className="fixed inset-0 flex items-end px-4 py-6 pointer-events-none sm:p-6 sm:items-start z-50">
                    <div className="w-full flex flex-col items-center space-y-4 sm:items-end">
                        {toasts.map(toast => (
                            <Toast key={toast.id} {...toast} onClose={() => removeToast(toast.id)} />
                        ))}
                    </div>
                </div>
            </ToastContext.Provider>
        </AuthContext.Provider>
    );
};

export default App;
