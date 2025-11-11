import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../App';
import type { User } from '../../types';
import Button from '../ui/Button';
import { DEFAULT_AVATAR_URL } from '../../constants';

const ScaleIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
         <path d="M16.5 9.5c-3.03 0-5.5 2.47-5.5 5.5s2.47 5.5 5.5 5.5 5.5-2.47 5.5-5.5-2.47-5.5-5.5-5.5zm0 9c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5zM9.5 3C7.57 3 6 4.57 6 6.5S7.57 10 9.5 10s3.5-1.57 3.5-3.5S11.43 3 9.5 3zm0 5c-.83 0-1.5-.67-1.5-1.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zM2 22l7-7-4-4-3 3v8h8l3-3-4-4-7 7H2v-2z"></path>
    </svg>
);


const NavItem: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
    <NavLink to={to} className={({ isActive }) => `px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive ? 'text-accent' : 'text-textPrimary hover:text-primary'}`}>
        {children}
    </NavLink>
);

const UserMenu: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
    const navigate = useNavigate();
    return (
        <div className="relative flex items-center space-x-4">
            <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate('/profile')}>
                 {/* FIX: Corrected property 'profilePhotoUrl' to 'profile_photo_url' to match User type. */}
                 <img className="h-9 w-9 rounded-full object-cover" src={user.profile_photo_url || DEFAULT_AVATAR_URL} alt="User profile" />
                 {/* FIX: Corrected property 'name' to 'full_name' to match User type. */}
                 <span className="font-medium text-sm hidden sm:block">{user.full_name}</span>
            </div>
            <button onClick={onLogout} className="text-sm text-textSecondary hover:text-primary transition-colors">Çıkış Yap</button>
        </div>
    );
}

const Header: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };
    
    return (
        <header className="bg-surface shadow-sm sticky top-0 z-40">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    <NavLink to="/" className="flex items-center space-x-2">
                        <ScaleIcon className="h-8 w-8 text-primary" />
                        <span className="text-primary-dark text-xl font-bold">AvukatAğı</span>
                    </NavLink>
                    
                    <nav className="hidden md:flex items-center space-x-2">
                        <NavItem to="/">Anasayfa</NavItem>
                        {user ? (
                            <>
                                <NavItem to="/dashboard">Panel</NavItem>
                                <NavItem to="/post-task">Görev Oluştur</NavItem>
                                <NavItem to="/subscribe">Pro Üyelik</NavItem>
                                {/* FIX: Corrected property 'isAdmin' to 'is_admin' to match User type. */}
                                {user?.is_admin && <NavItem to="/admin">Admin</NavItem>}
                            </>
                        ) : (
                             <>
                                <NavItem to="/#how-it-works">Nasıl Çalışır?</NavItem>
                                <NavItem to="/#features">Özellikler</NavItem>
                            </>
                        )}
                    </nav>

                    <div className="flex items-center space-x-2">
                        {user ? (
                            <UserMenu user={user} onLogout={handleLogout} />
                        ) : (
                            <>
                                <Button onClick={() => navigate('/auth')} variant="outline" size="sm">
                                    Giriş Yap
                                </Button>
                               <Button onClick={() => navigate('/auth')} variant="primary" size="sm">
                                    Kayıt Ol
                               </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
