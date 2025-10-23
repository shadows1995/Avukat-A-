
import React from 'react';
import Card from '../ui/Card';

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <Card>
        <div className="flex items-center">
            <div className="p-3 rounded-full bg-primary-light text-white mr-4">
                {icon}
            </div>
            <div>
                <p className="text-sm font-medium text-textSecondary truncate">{title}</p>
                <p className="text-2xl font-semibold text-textPrimary">{value}</p>
            </div>
        </div>
    </Card>
);

const UserIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.28-1.25-1.45-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.28-1.25 1.45-1.857M12 12a3 3 0 100-6 3 3 0 000 6z" />
    </svg>
);
const TaskIcon: React.FC = () => (
     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    </svg>
);
const SubscriptionIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l-3 3m5 0l-3-3m0 10l3 3m-5 0l3-3m-6-4a5 5 0 100 10 5 5 0 000-10z" />
    </svg>
);
const RevenueIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" />
    </svg>
);

const AdminDashboard: React.FC = () => {
    // Mock data for the dashboard
    const stats = {
        totalUsers: 142,
        tasksPosted: 78,
        activeSubscriptions: 65,
        monthlyRevenue: "10,285 TL"
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-primary-dark mb-6">Admin Paneli</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Toplam Kullanıcı" value={stats.totalUsers.toString()} icon={<UserIcon />} />
                <StatCard title="Yayınlanan Görev" value={stats.tasksPosted.toString()} icon={<TaskIcon />} />
                <StatCard title="Aktif Abone" value={stats.activeSubscriptions.toString()} icon={<SubscriptionIcon />} />
                <StatCard title="Aylık Gelir (Tahmini)" value={stats.monthlyRevenue} icon={<RevenueIcon />} />
            </div>

            <div className="mt-8">
                <Card title="Son Aktiviteler">
                    <p className="text-textSecondary">Bu alanda kullanıcı kayıtları, yeni görevler ve abonelikler gibi son aktivitelerin bir listesi gösterilecektir.</p>
                    {/* Here you would map over recent activity data */}
                </Card>
            </div>
        </div>
    );
};

export default AdminDashboard;
