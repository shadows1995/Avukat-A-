import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useToast } from '../../App';
import { api } from '../../services/api'; // Keep for mock TCKN verification
import { authService } from '../../services/authService';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Card from '../ui/Card';
import { DEFAULT_AVATAR_URL } from '../../constants';

// A slimmed-down version for the data held between steps
type RegistrationData = {
    name: string;
    email: string;
    phone: string;
    barRegistrationNumber: string;
    tcKimlikNo: string;
    birthYear: number;
    profilePhotoUrl: string;
};


const AuthPage: React.FC = () => {
    const { login } = useAuth();
    const { addToast } = useToast();
    const navigate = useNavigate();
    
    const [isLogin, setIsLogin] = useState(true);
    const [step, setStep] = useState(1);
    
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [barNumber, setBarNumber] = useState('');
    const [tcKimlikNo, setTcKimlikNo] = useState('');
    const [birthYear, setBirthYear] = useState('');
    const [phone, setPhone] = useState('');
    const [agreedTerms, setAgreedTerms] = useState(false);
    const [emailCode, setEmailCode] = useState('');
    const [smsCode, setSmsCode] = useState('');

    const [registrationData, setRegistrationData] = useState<RegistrationData | null>(null);
    
    const clearFormFields = () => {
        setError(null);
        setEmail('');
        setPassword('');
        setFirstName('');
        setLastName('');
        setBarNumber('');
        setTcKimlikNo('');
        setBirthYear('');
        setPhone('');
        setAgreedTerms(false);
        setEmailCode('');
        setSmsCode('');
    };

    const handleToggleForm = (loginView: boolean) => {
        setIsLogin(loginView);
        setStep(1);
        clearFormFields();
    };

    const handleLoginSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        try {
            const { data, error } = await authService.signIn(email, password);
            if (error) throw error;
            // The onAuthStateChange listener in App.tsx will handle setting the user context
            addToast('Başarıyla giriş yaptınız!', 'success');
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.message || 'E-posta veya şifre hatalı.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDetailsSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const fields = { firstName, lastName, tcKimlikNo, birthYear, barNumber, phone, email, password };
        if (Object.values(fields).some(field => !field)) {
            setError("Lütfen tüm zorunlu alanları doldurun.");
            setIsLoading(false);
            return;
        }

        try {
            const isValidTCKN = await api.verifyTCKimlikNo(tcKimlikNo, firstName, lastName, Number(birthYear));
            if (!isValidTCKN) {
                setError("TC Kimlik Bilgileri doğrulanamadı.");
                setIsLoading(false);
                return;
            }

            await api.sendEmailVerificationCode(email);
            await api.sendSmsVerificationCode(phone);

            setRegistrationData({
                name: `Av. ${firstName} ${lastName}`,
                email,
                barRegistrationNumber: barNumber,
                tcKimlikNo,
                birthYear: Number(birthYear),
                phone,
                profilePhotoUrl: DEFAULT_AVATAR_URL,
            });
            
            addToast("Doğrulama kodları gönderildi.", "success");
            setStep(2);

        } catch (err) {
            setError("Doğrulama sırasında bir hata oluştu.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerificationSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        if (!registrationData || !password) {
            setError("Kayıt verileri eksik. Lütfen baştan başlayın.");
            setIsLoading(false);
            return;
        }

        if (emailCode === '123456' && smsCode === '654321') {
            try {
                await authService.signUp(registrationData.email, password, registrationData);
                addToast("Kaydınız başarıyla tamamlandı! Lütfen giriş yapın.", "success");
                // In a real app with email verification, Supabase handles this.
                // For now, we redirect to login.
                handleToggleForm(true);
            } catch (err: any) {
                setError(err.message || "Kullanıcı oluşturulurken bir hata oluştu.");
            } finally {
                setIsLoading(false);
            }
        } else {
            setError("Doğrulama kodları hatalı.");
            setIsLoading(false);
        }
    };
    
    const isRegisterDetailsButtonDisabled = !agreedTerms || !firstName || !lastName || !barNumber || !tcKimlikNo || !birthYear || !email || !password || !phone;
    const isVerificationButtonDisabled = !emailCode || !smsCode || emailCode.length < 6 || smsCode.length < 6;

    const renderLoginForm = () => (
         <form onSubmit={handleLoginSubmit} className="space-y-6">
            <Input label="E-posta Adresi" id="email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required />
            <Input label="Şifre" id="password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required />
            {error && <p className="text-sm text-red-600 text-center">{error}</p>}
            <Button type="submit" className="w-full" isLoading={isLoading}>Giriş Yap</Button>
        </form>
    );

    const renderRegistrationStep1 = () => (
         <form onSubmit={handleDetailsSubmit} className="space-y-4">
             <div className="grid grid-cols-2 gap-4">
                <Input label="Ad" id="firstName" type="text" value={firstName} onChange={e => setFirstName(e.target.value)} required />
                <Input label="Soyad" id="lastName" type="text" value={lastName} onChange={e => setLastName(e.target.value)} required />
            </div>
            <Input label="Baro Sicil Numarası" id="barNumber" type="text" value={barNumber} onChange={e => setBarNumber(e.target.value)} required />
            <Input label="TC Kimlik Numarası" id="tcKimlikNo" type="text" maxLength={11} value={tcKimlikNo} onChange={e => setTcKimlikNo(e.target.value.replace(/\D/g, ''))} required />
            <Input label="Doğum Yılı" id="birthYear" type="text" maxLength={4} placeholder="YYYY" value={birthYear} onChange={e => setBirthYear(e.target.value.replace(/\D/g, ''))} required />
            <Input label="E-posta Adresi" id="reg-email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            <Input label="Telefon Numarası" id="phone" type="tel" placeholder="5XXXXXXXXX" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, ''))} maxLength={10} required />
            <Input label="Şifre" id="reg-password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />

            <div className="space-y-2 pt-2">
                <label htmlFor="agreedTerms" className="flex items-start">
                    <input id="agreedTerms" name="agreedTerms" type="checkbox" className="focus:ring-primary h-4 w-4 text-primary border-gray-300 rounded mt-1" checked={agreedTerms} onChange={(e) => setAgreedTerms(e.target.checked)} />
                    <span className="ml-2 text-sm text-gray-600">
                        <a href="#" className="font-medium text-primary hover:underline">Aydınlatma Metni</a>'ni, <a href="#" className="font-medium text-primary hover:underline">Üyelik Sözleşmesi</a>'ni ve <a href="#" className="font-medium text-primary hover:underline">Gizlilik Sözleşmesi</a>'ni okudum ve kabul ediyorum.
                    </span>
                </label>
            </div>

            {error && <p className="text-sm text-red-600 text-center">{error}</p>}
            <Button type="submit" className="w-full" isLoading={isLoading} disabled={isRegisterDetailsButtonDisabled}>Doğrulama Adımına Geç</Button>
        </form>
    );

    const renderRegistrationStep2 = () => (
         <form onSubmit={handleVerificationSubmit} className="space-y-6">
             <p className="text-center text-sm text-gray-600">Lütfen <strong>{email}</strong> adresine ve <strong>{registrationData?.phone}</strong> numarasına gönderilen 6 haneli doğrulama kodlarını girin.</p>
            
            <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-4" role="alert">
                <p className="font-bold">Test Bilgisi</p>
                <p>Geliştirme aşamasında olduğumuz için kodlar aşağıda belirtilmiştir:</p>
                <p>E-posta Kodu: <code className="font-mono bg-yellow-200 px-1 rounded">123456</code></p>
                <p>SMS Kodu: <code className="font-mono bg-yellow-200 px-1 rounded">654321</code></p>
            </div>

            <Input label="E-posta Doğrulama Kodu" id="emailCode" type="text" value={emailCode} onChange={e => setEmailCode(e.target.value.replace(/\D/g, ''))} maxLength={6} required />
            <Input label="SMS Doğrulama Kodu" id="smsCode" type="text" value={smsCode} onChange={e => setSmsCode(e.target.value.replace(/\D/g, ''))} maxLength={6} required />
             {error && <p className="text-sm text-red-600 text-center">{error}</p>}
            <Button type="submit" className="w-full" isLoading={isLoading} disabled={isVerificationButtonDisabled}>Kaydı Tamamla</Button>
         </form>
    );

    return (
        <div className="max-w-md mx-auto">
            <Card>
                <div className="p-6">
                    <div className="flex border-b border-gray-200 mb-6">
                        <button onClick={() => handleToggleForm(true)} className={`w-1/2 py-4 text-center font-medium text-lg transition-colors ${isLogin ? 'border-b-2 border-primary text-primary' : 'text-gray-500 hover:text-gray-700'}`}>Giriş Yap</button>
                        <button onClick={() => handleToggleForm(false)} className={`w-1/2 py-4 text-center font-medium text-lg transition-colors ${!isLogin ? 'border-b-2 border-primary text-primary' : 'text-gray-500 hover:text-gray-700'}`}>Kayıt Ol</button>
                    </div>

                    <h2 className="text-2xl font-bold text-center text-primary-dark mb-4">
                        {isLogin ? 'Hesabınıza Giriş Yapın' : (step === 1 ? 'Avukat Olarak Kayıt Olun' : 'Hesabınızı Doğrulayın')}
                    </h2>

                    {isLogin ? renderLoginForm() : (step === 1 ? renderRegistrationStep1() : renderRegistrationStep2())}
                </div>
            </Card>
        </div>
    );
};

export default AuthPage;