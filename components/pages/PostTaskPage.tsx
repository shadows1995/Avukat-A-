import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useToast } from '../../App';
import { taskService } from '../../services/taskService';
import { improveTaskDescription } from '../../services/geminiService';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Card from '../ui/Card';
import { TURKISH_PROVINCES, COURT_TYPES, TURKISH_COURTHOUSES } from '../../constants';

const PostTaskPage: React.FC = () => {
    const { user } = useAuth();
    const { addToast } = useToast();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [province, setProvince] = useState(TURKISH_PROVINCES[0]);
    const [courthouse, setCourthouse] = useState(TURKISH_COURTHOUSES[TURKISH_PROVINCES[0]][0]);
    const [courtType, setCourtType] = useState(COURT_TYPES[0]);
    const [budget, setBudget] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isImproving, setIsImproving] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const availableCourthouses = TURKISH_COURTHOUSES[province] || [];
        setCourthouse(availableCourthouses[0] || '');
    }, [province]);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        setIsLoading(true);
        try {
            await taskService.createTask({
                title,
                description,
                province,
                courthouse,
                court_type: courtType,
                budget: Number(budget),
            }, user.id);
            addToast("Göreviniz başarıyla yayınlandı!", "success");
            navigate('/dashboard');
        } catch (error) {
            console.error("Failed to post task:", error);
            addToast("Görev yayınlanırken bir hata oluştu.", "error");
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleImproveDescription = async () => {
        if (!description) return;
        setIsImproving(true);
        const improvedDesc = await improveTaskDescription(description);
        setDescription(improvedDesc);
        setIsImproving(false);
    };

    return (
        <div className="max-w-2xl mx-auto">
            <Card title="Yeni Görev Oluştur">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <Input
                        label="Görev Başlığı"
                        id="title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Örn: İstanbul Çağlayan Adliyesi Duruşma Takibi"
                        required
                    />

                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700">Görev Açıklaması</label>
                        <div className="mt-1">
                            <textarea
                                id="description"
                                rows={6}
                                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-light focus:border-primary-light sm:text-sm"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Görevin detaylarını, dosya numarasını ve diğer önemli bilgileri girin."
                                required
                            />
                        </div>
                        <Button type="button" onClick={handleImproveDescription} isLoading={isImproving} variant="ghost" className="mt-2 text-sm">
                            ✨ AI ile Açıklamayı Geliştir
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="province" className="block text-sm font-medium text-gray-700">İl</label>
                            <select
                                id="province"
                                value={province}
                                onChange={(e) => setProvince(e.target.value)}
                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-light focus:border-primary-light sm:text-sm rounded-md"
                            >
                                {TURKISH_PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>
                         <div>
                            <label htmlFor="courthouse" className="block text-sm font-medium text-gray-700">Adliye</label>
                            <select
                                id="courthouse"
                                value={courthouse}
                                onChange={(e) => setCourthouse(e.target.value)}
                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-light focus:border-primary-light sm:text-sm rounded-md"
                                disabled={!province || TURKISH_COURTHOUSES[province]?.length === 0}
                            >
                                {(TURKISH_COURTHOUSES[province] || []).map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                    </div>
                     <div>
                        <label htmlFor="courtType" className="block text-sm font-medium text-gray-700">Mahkeme / Kurum Türü</label>
                        <select
                            id="courtType"
                            value={courtType}
                            onChange={(e) => setCourtType(e.target.value)}
                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-light focus:border-primary-light sm:text-sm rounded-md"
                        >
                            {COURT_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <Input
                        label="Bütçe (TL)"
                        id="budget"
                        type="number"
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        placeholder="Örn: 750"
                        required
                    />
                    
                    <div className="flex justify-end">
                        <Button type="submit" isLoading={isLoading}>
                            Görevi Yayınla
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

export default PostTaskPage;
