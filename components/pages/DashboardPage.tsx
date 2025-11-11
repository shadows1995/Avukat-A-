import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../App';
import type { Task } from '../../types';
import { taskService } from '../../services/taskService';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { DEFAULT_AVATAR_URL } from '../../constants';

const TaskItem: React.FC<{ task: Task }> = ({ task }) => {
    const navigate = useNavigate();
    return (
        <Card onClick={() => navigate(`/task/${task.id}`)} className="mb-4 hover:shadow-lg hover:border-primary-light border border-transparent cursor-pointer transition-all duration-300">
            <div className="flex justify-between items-center">
                <div>
                    <h4 className="font-bold text-primary-dark text-lg">{task.title}</h4>
                    <div className="flex items-center space-x-4 mt-2 text-sm text-textSecondary">
                        <span>📍 {task.province} / {task.courthouse}</span>
                        <span>🏛️ {task.court_type}</span>
                    </div>
                </div>
                <div className="text-right flex-shrink-0 ml-4">
                    <p className="font-semibold text-xl text-secondary">{task.budget} TL</p>
                    <span className={`mt-1 text-xs px-2 py-1 rounded-full ${task.status === 'open' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {task.status === 'open' ? 'Açık' : 'Atandı'}
                    </span>
                </div>
            </div>
        </Card>
    );
}

const DashboardPage: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [myTasks, setMyTasks] = useState<Task[]>([]);
    const [availableTasks, setAvailableTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const fetchTasks = async () => {
            setLoading(true);
            try {
                const [userTasks, openTasks] = await Promise.all([
                    taskService.getUserTasks(user.id),
                    user.is_subscribed ? taskService.getOpenTasks(user.provinces) : Promise.resolve([])
                ]);
                
                setMyTasks(userTasks);
                // Filter out user's own tasks from the available list
                setAvailableTasks(openTasks.filter(task => task.posted_by.id !== user.id));

            } catch (error) {
                console.error("Failed to fetch tasks:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchTasks();
    }, [user]);

    if (!user) return <p>Yükleniyor...</p>;
    
    return (
        <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
                {/* Available Tasks Section */}
                <section>
                    <h2 className="text-2xl font-bold text-primary-dark mb-4">Size Uygun Yeni Görevler</h2>
                    {!user.is_subscribed ? (
                        <Card>
                            <div className="text-center p-8">
                                <h3 className="text-xl font-semibold mb-2">AvukatAğı Platformunun Pro üyesi olun, Görev almaya başlayın.</h3>
                                <p className="text-textSecondary mb-4">Meslektaşlarınızdan gelen görevlerle para kazanın.</p>
                                <Button onClick={() => navigate('/subscribe')} variant="accent">Pro Üye Ol</Button>
                            </div>
                        </Card>
                    ) : loading ? <p>Görevler yükleniyor...</p> : availableTasks.length > 0 ? (
                        <div>{availableTasks.map(task => <TaskItem key={task.id} task={task} />)}</div>
                    ) : <Card><p className="p-4 text-center text-textSecondary">Seçtiğiniz illerde henüz size uygun bir görev bulunmuyor.</p></Card>}
                </section>

                {/* My Posted Tasks Section */}
                <section>
                     <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold text-primary-dark">Yayınladığım Görevler</h2>
                        <Button onClick={() => navigate('/post-task')} size="sm">Yeni Görev Oluştur</Button>
                    </div>
                     {loading ? <p>Görevler yükleniyor...</p> : myTasks.length > 0 ? (
                        <div>{myTasks.map(task => <TaskItem key={task.id} task={task} />)}</div>
                    ) : <Card><p className="p-8 text-center text-textSecondary">Henüz bir görev yayınlamadınız.</p></Card>}
                </section>
            </div>
            
            {/* Right Sidebar */}
            <div className="space-y-6">
                <Card title="Profil Durumunuz">
                    <div className="flex items-center space-x-4">
                        <img src={user.profile_photo_url || DEFAULT_AVATAR_URL} alt={user.full_name} className="w-16 h-16 rounded-full object-cover" />
                        <div>
                            <h3 className="text-lg font-bold">{user.full_name}</h3>
                            <p className="text-sm text-textSecondary">{user.bar_registration_number}</p>
                        </div>
                    </div>
                    <Button onClick={() => navigate('/profile')} className="w-full mt-4" variant="ghost">Profili Düzenle</Button>
                </Card>
                <Card title="Pro Üyelik">
                    <p className="text-textSecondary">Durum: <span className={`font-semibold ${user.is_subscribed ? 'text-green-600' : 'text-red-600'}`}>{user.is_subscribed ? 'Aktif' : 'Pasif'}</span></p>
                    {user.is_subscribed && user.subscription_end_date && <p className="text-sm text-textSecondary mt-1">Bitiş Tarihi: {new Date(user.subscription_end_date).toLocaleDateString('tr-TR')}</p>}
                    <Button onClick={() => navigate('/subscribe')} className="w-full mt-4" variant="ghost">{user.is_subscribed ? 'Üyeliği Yönet' : 'Pro Üye Ol'}</Button>
                </Card>
            </div>
        </div>
    );
};

export default DashboardPage;
