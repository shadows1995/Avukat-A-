import React, { useState } from 'react';
import { useAuth, useToast } from '../../App';
import { userService } from '../../services/userService';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Input from '../ui/Input';
import { SUBSCRIPTION_PRICE_TL } from '../../constants';

const SubscriptionPage: React.FC = () => {
    const { user, login } = useAuth();
    const { addToast } = useToast();
    const [isPaymentStep, setIsPaymentStep] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);

    if (!user) return null;

    const handleSubscribe = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const endDate = new Date();
            endDate.setFullYear(endDate.getFullYear() + 1);

            const updatedUser = await userService.updateProfile(user.id, {
                is_subscribed: true,
                subscription_end_date: endDate.toISOString()
            });
            login(updatedUser);
            setPaymentSuccess(true);
            addToast("Pro üyeliğiniz başarıyla aktif edildi!", "success");
        } catch (error) {
            console.error("Subscription failed:", error);
            addToast("Üyelik işlemi sırasında bir hata oluştu.", "error");
        } finally {
            setIsLoading(false);
        }
    };
    
    if (paymentSuccess) {
        return (
             <Card title="Pro Üyelik Başarılı">
                 <div className="text-center p-8">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-green-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                     </svg>
                    <h3 className="text-xl font-semibold mb-2">Teşekkürler!</h3>
                    <p className="text-textSecondary">Pro üyeliğiniz başarıyla aktif edildi. Artık bölgenizdeki görevler için bildirim alacaksınız.</p>
                 </div>
            </Card>
        );
    }

    if (user.is_subscribed) {
        return (
            <Card title="Pro Üyelik Bilgilerim">
                <p className="text-lg">Mevcut Pro üyeliğiniz <span className="font-semibold text-primary">{new Date(user.subscription_end_date!).toLocaleDateString('tr-TR')}</span> tarihine kadar geçerlidir.</p>
                <p className="text-textSecondary mt-2">Üyeliğiniz bu tarihte otomatik olarak yenilenmeyecektir. Süre bitiminde tekrar Pro üyeliğe geçebilirsiniz.</p>
            </Card>
        );
    }
    
    return (
        <div className="max-w-lg mx-auto">
            {!isPaymentStep ? (
                <Card className="text-center">
                    <h2 className="text-3xl font-bold text-primary-dark">AvukatAğı Pro Üyesi Olun</h2>
                    <p className="text-5xl font-extrabold my-6">{SUBSCRIPTION_PRICE_TL} <span className="text-2xl font-normal">TL/Yıl</span></p>
                    <ul className="text-left space-y-3 my-8">
                        <li className="flex items-start"><span className="text-green-500 mr-2">✓</span>Bölgenizdeki görevler için anlık SMS bildirimi.</li>
                        <li className="flex items-start"><span className="text-green-500 mr-2">✓</span>Anlık E-posta bildirimi.</li>
                        <li className="flex items-start"><span className="text-green-500 mr-2">✓</span>Sınırsız sayıda göreve başvurma imkanı.</li>
                        <li className="flex items-start"><span className="text-green-500 mr-2">✓</span>Profilinizin öne çıkarılması.</li>
                    </ul>
                    <Button onClick={() => setIsPaymentStep(true)} variant="accent" className="w-full text-lg">
                        Pro Üyeliğe Geç
                    </Button>
                </Card>
            ) : (
                <Card title="Pro Üyelik Ödemesi">
                    <form onSubmit={handleSubscribe} className="space-y-4">
                        <Input label="Kart Üzerindeki İsim" id="cardName" required />
                        <Input label="Kart Numarası" id="cardNumber" placeholder="0000 0000 0000 0000" required />
                        <div className="grid grid-cols-3 gap-4">
                            <Input label="Son Kul. Tar." id="expiry" placeholder="AA/YY" className="col-span-2" required />
                            <Input label="CVC" id="cvc" placeholder="123" required />
                        </div>
                        <p className="text-sm text-textSecondary pt-2">Bu, gerçek bir ödeme sistemi değildir. "Ödemeyi Tamamla" butonuna bastığınızda Pro üyeliğiniz test amacıyla aktif hale getirilecektir.</p>
                        <Button type="submit" isLoading={isLoading} className="w-full">
                            {SUBSCRIPTION_PRICE_TL} TL Ödemeyi Tamamla
                        </Button>
                    </form>
                </Card>
            )}
        </div>
    );
};

export default SubscriptionPage;
