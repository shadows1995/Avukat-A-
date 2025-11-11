import React, { useState, useEffect } from 'react';
import { useAuth } from '../../App';
import { userService } from '../../services/userService';
import { generateBioSuggestion } from '../../services/geminiService';
import type { User } from '../../types';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Card from '../ui/Card';
import { TURKISH_PROVINCES, DEFAULT_AVATAR_URL } from '../../constants';

const ProfilePage: React.FC = () => {
    const { user, login } = useAuth();
    const [profile, setProfile] = useState<User | null>(user);
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isBioLoading, setIsBioLoading] = useState(false);

    useEffect(() => {
        setProfile(user);
    }, [user]);

    if (!profile) return <div>Yükleniyor...</div>;

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (!profile) return;
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const handleProvinceChange = (province: string) => {
        if (!profile) return;
        const currentProvinces = profile.provinces || [];
        const newProvinces = currentProvinces.includes(province)
            ? currentProvinces.filter(p => p !== province)
            : [...currentProvinces, province];
        setProfile({ ...profile, provinces: newProvinces });
    };
    
    const handleSuggestBio = async () => {
        if (!profile) return;
        setIsBioLoading(true);
        const suggestion = await generateBioSuggestion(profile.bio || '', profile.full_name);
        setProfile({...profile, bio: suggestion });
        setIsBioLoading(false);
    };

    const handleSave = async () => {
        if (!profile) return;
        setIsLoading(true);
        try {
            const updatedUser = await userService.updateProfile(profile.id, {
                full_name: profile.full_name,
                bio: profile.bio,
                provinces: profile.provinces,
            });
            login(updatedUser); // Update global auth context
            setIsEditing(false);
        } catch (error) {
            console.error("Profile update failed:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card title="Profilim" actions={!isEditing && <Button onClick={() => setIsEditing(true)}>Düzenle</Button>}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 flex flex-col items-center">
                    <img className="h-40 w-40 rounded-full mb-4 object-cover" src={profile.profile_photo_url || DEFAULT_AVATAR_URL} alt={profile.full_name} />
                    {isEditing && <Button variant="ghost">Fotoğrafı Değiştir</Button>}
                </div>

                <div className="md:col-span-2 space-y-4">
                     <div>
                        {isEditing ? (
                            <Input label="İsim / Unvan" id="full_name" name="full_name" value={profile.full_name} onChange={handleInputChange} />
                        ) : (
                            <div>
                                <label className="block text-sm font-medium text-gray-500">İsim / Unvan</label>
                                <p className="text-xl font-semibold">{profile.full_name}</p>
                            </div>
                        )}
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-500">E-posta</label>
                        <p>{profile.email}</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t pt-4 mt-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-500">Baro Sicil No</label>
                            <p className="text-gray-900">{profile.bar_registration_number}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500">TC Kimlik Numarası</label>
                            <p className="font-mono text-gray-900">{profile.tc_kimlik_no ? `${profile.tc_kimlik_no.substring(0, 2)}*********` : 'N/A'}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500">Doğum Yılı</label>
                            <p className="text-gray-900">{profile.birth_year || 'N/A'}</p>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-500">Hakkımda</label>
                        {isEditing ? (
                            <>
                                <textarea
                                    name="bio"
                                    rows={4}
                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-light focus:border-primary-light sm:text-sm"
                                    value={profile.bio || ''}
                                    onChange={handleInputChange}
                                />
                                <Button onClick={handleSuggestBio} isLoading={isBioLoading} variant="ghost" className="mt-2 text-sm">
                                    ✨ AI ile Biyografi Önerisi Al
                                </Button>
                            </>
                        ) : (
                            <p className="whitespace-pre-wrap">{profile.bio || 'Henüz bir biyografi eklenmemiş.'}</p>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-500">Hizmet Verilen İller</label>
                        {isEditing ? (
                            <div className="max-h-60 overflow-y-auto border border-gray-300 rounded-md p-2 mt-1 grid grid-cols-2 sm:grid-cols-3 gap-2">
                                {TURKISH_PROVINCES.map(province => (
                                    <label key={province} className="flex items-center space-x-2 p-1 rounded hover:bg-gray-100 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={(profile.provinces || []).includes(province)}
                                            onChange={() => handleProvinceChange(province)}
                                            className="focus:ring-primary h-4 w-4 text-primary border-gray-300 rounded"
                                        />
                                        <span className="text-sm">{province}</span>
                                    </label>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-wrap gap-2 mt-1">
                                {(profile.provinces && profile.provinces.length > 0) ? profile.provinces.map(p => (
                                    <span key={p} className="px-3 py-1 bg-primary-light text-white text-sm font-medium rounded-full">{p}</span>
                                )) : <p>İl seçilmemiş.</p>}
                            </div>
                        )}
                    </div>

                    {isEditing && (
                        <div className="flex justify-end space-x-2 pt-4">
                            <Button variant="ghost" onClick={() => { setIsEditing(false); setProfile(user); }}>İptal</Button>
                            <Button onClick={handleSave} isLoading={isLoading}>Kaydet</Button>
                        </div>
                    )}
                </div>
            </div>
        </Card>
    );
};

export default ProfilePage;
