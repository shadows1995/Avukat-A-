import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth, useToast } from '../../App';
import type { Task, User, Bid } from '../../types';
import { taskService } from '../../services/taskService';
import { userService } from '../../services/userService';
import { bidService } from '../../services/bidService';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { DEFAULT_AVATAR_URL } from '../../constants';

const ApplicantCard: React.FC<{ 
    bid: Bid;
    onAssign: (bidId: string, lawyerId: string) => void;
    isAssigning: boolean;
}> = ({ bid, onAssign, isAssigning }) => (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-3">
            <img src={bid.lawyer.profile_photo_url || DEFAULT_AVATAR_URL} alt={bid.lawyer.full_name} className="w-12 h-12 rounded-full" />
            <div>
                <p className="font-semibold">{bid.lawyer.full_name}</p>
                <p className="text-sm text-textSecondary">Baro Sicil: {bid.lawyer.bar_registration_number}</p>
                 <p className="text-xs text-textSecondary">Rating: {bid.lawyer.average_rating || 'N/A'} ({bid.lawyer.completed_jobs || 0} görev)</p>
            </div>
        </div>
        <Button onClick={() => onAssign(bid.id, bid.lawyer_id)} size="sm" isLoading={isAssigning}>Görevi Ata</Button>
    </div>
);

const TaskDetailsPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const { addToast } = useToast();
    const [task, setTask] = useState<Task | null>(null);
    const [bids, setBids] = useState<Bid[]>([]);
    const [loading, setLoading] = useState(true);
    const [assignedUser, setAssignedUser] = useState<User | null>(null);
    const [isAssigning, setIsAssigning] = useState<string | null>(null);
    const [isApplying, setIsApplying] = useState(false);

    const fetchTaskAndBids = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        try {
            const taskData = await taskService.getTaskById(id);
            setTask(taskData);

            if (taskData) {
                if (taskData.status === 'assigned' && taskData.assigned_to) {
                    const userData = await userService.getUserById(taskData.assigned_to);
                    setAssignedUser(userData);
                } else {
                     const bidData = await bidService.getBidsForTask(taskData.id);
                     setBids(bidData);
                }
            }
        } catch (error) {
            console.error("Failed to fetch task details:", error);
            addToast("Görev detayları yüklenemedi.", "error");
        } finally {
            setLoading(false);
        }
    }, [id, addToast]);

    useEffect(() => {
        fetchTaskAndBids();
    }, [fetchTaskAndBids]);

    if (loading) return <div>Yükleniyor...</div>;
    if (!task) return <div>Görev bulunamadı.</div>;

    const isOwner = user?.id === task.posted_by.id;
    const hasAlreadyApplied = user && bids.some(bid => bid.lawyer_id === user.id);
    const canApply = user && user.is_subscribed && task.status === 'open' && !isOwner && !hasAlreadyApplied;

    const handleAssign = async (bidId: string, lawyerId: string) => {
        if (!task) return;
        setIsAssigning(bidId);
        try {
            await bidService.acceptBid(bidId, task.id, lawyerId);
            addToast("Görev başarıyla atandı!", "success");
            // Refetch data to show updated state
            fetchTaskAndBids();
        } catch (error) {
            console.error("Failed to assign task", error);
            addToast('Görev atanamadı. Lütfen tekrar deneyin.', 'error');
        } finally {
            setIsAssigning(null);
        }
    };
    
    const handleApply = async () => {
        if(!user) return;
        setIsApplying(true);
        try {
            await bidService.createBid(task.id, user.id, task.budget);
            addToast("Başvurunuz başarıyla alındı.", "success");
            fetchTaskAndBids(); // Refresh to update button state
        } catch (error: any) {
            console.error("Failed to apply for task", error);
            addToast(error.message || 'Görebe başvurulamadı.', 'error');
        } finally {
            setIsApplying(false);
        }
    }

    return (
        <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
                <Card>
                    <div className="border-b pb-4 mb-4">
                        <div className="flex justify-between items-start">
                             <div>
                                <h1 className="text-3xl font-bold text-primary-dark">{task.title}</h1>
                                <span className={`mt-2 inline-block text-sm px-3 py-1 rounded-full ${task.status === 'open' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                    {task.status === 'open' ? 'Açık' : 'Atandı'}
                                </span>
                            </div>
                            <span className="text-2xl font-bold text-secondary flex-shrink-0">{task.budget} TL</span>
                        </div>
                        <div className="flex items-center space-x-4 mt-2 text-sm text-textSecondary">
                            <span>📍 {task.province} / {task.courthouse}</span>
                            <span>🏛️ {task.court_type}</span>
                            <span>🗓️ {new Date(task.created_at).toLocaleDateString('tr-TR')}</span>
                        </div>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold mb-2">Görev Açıklaması</h2>
                        <p className="text-textPrimary whitespace-pre-wrap">{task.description}</p>
                    </div>
                </Card>
            </div>
            <div>
                <Card title="İlan Sahibi">
                    <div className="flex items-center space-x-3">
                        <img src={task.posted_by.profile_photo_url || DEFAULT_AVATAR_URL} alt={task.posted_by.full_name} className="w-12 h-12 rounded-full" />
                        <div>
                            <p className="font-semibold">{task.posted_by.full_name}</p>
                            <p className="text-sm text-textSecondary">İlan Sahibi</p>
                        </div>
                    </div>
                </Card>
                
                {canApply && (
                    <Button className="w-full mt-6" onClick={handleApply} isLoading={isApplying}>Bu Göreve Başvur</Button>
                )}
                 {hasAlreadyApplied && (
                    <p className="text-center mt-6 p-3 bg-blue-100 text-blue-800 rounded-md">Bu göreve zaten başvurdunuz.</p>
                )}

                {isOwner && task.status === 'open' && (
                    <Card title="Başvurular" className="mt-6">
                        {bids.length > 0 ? (
                            <div className="space-y-3">
                                {bids.map(bid => <ApplicantCard key={bid.id} bid={bid} onAssign={handleAssign} isAssigning={isAssigning === bid.id} />)}
                            </div>
                        ) : (
                            <p className="text-center text-textSecondary py-4">Henüz başvuru yok.</p>
                        )}
                    </Card>
                )}

                {task.status === 'assigned' && assignedUser && (
                     <Card title="Atanan Avukat" className="mt-6">
                        <div className="flex items-center space-x-3">
                            <img src={assignedUser.profile_photo_url || DEFAULT_AVATAR_URL} alt={assignedUser.full_name} className="w-12 h-12 rounded-full" />
                            <div>
                                <p className="font-semibold">{assignedUser.full_name}</p>
                                <p className="text-sm text-textSecondary">Baro Sicil: {assignedUser.bar_registration_number}</p>
                            </div>
                        </div>
                    </Card>
                )}
            </div>
        </div>
    );
};

export default TaskDetailsPage;
