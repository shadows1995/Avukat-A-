import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../ui/Button';

const HeroSection: React.FC = () => {
    const navigate = useNavigate();
    return (
        <div 
          className="relative text-center bg-cover bg-center py-20 px-4 rounded-lg shadow-lg overflow-hidden"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1589216532372-1c2a36790049?q=80&w=2070&auto=format&fit=crop')" }}
        >
            <div className="absolute inset-0 bg-primary-dark/70"></div>
            <div className="relative z-10">
                <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
                    Türkiye'nin Avukat İş Birliği Platformu
                </h1>
                <p className="text-lg md:text-xl text-gray-200 max-w-3xl mx-auto mb-8">
                    Farklı şehirlerdeki adli işleriniz için güvenilir meslektaşlar bulun, veya kendi uzmanlık bölgenizde yeni iş fırsatları yakalayın.
                </p>
                <Button onClick={() => navigate('/auth')} size="lg" variant="accent">
                    Ücretsiz Kayıt Olun
                </Button>
            </div>
        </div>
    );
};

const StatsSection: React.FC = () => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center -mt-10 relative z-20">
        <div className="bg-surface p-4 rounded-lg shadow-lg"><p className="text-2xl font-bold text-primary">140+</p><p className="text-sm text-textSecondary">Kayıtlı Avukat</p></div>
        <div className="bg-surface p-4 rounded-lg shadow-lg"><p className="text-2xl font-bold text-primary">75+</p><p className="text-sm text-textSecondary">Yayınlanan Görev</p></div>
        <div className="bg-surface p-4 rounded-lg shadow-lg"><p className="text-2xl font-bold text-primary">81</p><p className="text-sm text-textSecondary">Şehirde Aktif</p></div>
        <div className="bg-surface p-4 rounded-lg shadow-lg"><p className="text-2xl font-bold text-primary">99%</p><p className="text-sm text-textSecondary">Memnuniyet</p></div>
    </div>
);


const HowItWorksSection: React.FC = () => (
     <div id="how-it-works" className="py-16">
        <h2 className="text-3xl font-bold text-center text-primary-dark mb-12">Sistem Nasıl Çalışır?</h2>
        <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center">
                <div className="bg-primary-light text-white rounded-full h-16 w-16 flex items-center justify-center text-2xl font-bold mb-4">1</div>
                <h3 className="text-xl font-bold text-textPrimary mb-2">Görev Yayınla</h3>
                <p className="text-textSecondary">İhtiyacınız olan adliye ve iş tanımını belirterek saniyeler içinde görevinizi oluşturun.</p>
            </div>
             <div className="flex flex-col items-center">
                <div className="bg-primary-light text-white rounded-full h-16 w-16 flex items-center justify-center text-2xl font-bold mb-4">2</div>
                <h3 className="text-xl font-bold text-textPrimary mb-2">Teklifleri Değerlendir</h3>
                <p className="text-textSecondary">Bölgedeki uzman avukatlardan anında bildirim alın ve gelen başvuruları inceleyin.</p>
            </div>
             <div className="flex flex-col items-center">
                <div className="bg-primary-light text-white rounded-full h-16 w-16 flex items-center justify-center text-2xl font-bold mb-4">3</div>
                <h3 className="text-xl font-bold text-textPrimary mb-2">Avukatı Seç</h3>
                <p className="text-textSecondary">Profil ve deneyimlerine göre en uygun meslektaşınızı seçerek işinizi güvenle devredin.</p>
            </div>
        </div>
    </div>
);


const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
    <div className="bg-surface p-6 rounded-lg shadow-md text-center">
        <div className="flex justify-center items-center mb-4 text-primary h-12 w-12 mx-auto">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-textPrimary mb-2">{title}</h3>
        <p className="text-textSecondary">{description}</p>
    </div>
);

const FeaturesSection: React.FC = () => (
    <div id="features" className="py-16 bg-white rounded-lg">
        <h2 className="text-3xl font-bold text-center text-primary-dark mb-12">Neden AvukatAğı?</h2>
        <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-full w-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>}
                title="Kolayca Görev Yayınla"
                description="İhtiyacınız olan adliye ve uzmanlık alanında hızlıca görev ilanı oluşturun, onlarca avukattan teklif alın."
            />
            <FeatureCard
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-full w-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>}
                title="Anlık Bildirim Al"
                description="Uzmanlık bölgenizde bir görev yayınlandığında SMS ve E-posta ile anında haberdar olun, fırsatları kaçırmayın."
            />
            <FeatureCard
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-full w-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                title="Güvenilir Ağ"
                description="Platformumuzdaki tüm avukatların kimlik bilgileri doğrulanır, güvenle iş birliği yapın."
            />
        </div>
    </div>
);


const HomePage: React.FC = () => {
    return (
        <div className="space-y-6">
            <HeroSection />
            <StatsSection />
            <HowItWorksSection />
            <FeaturesSection />
        </div>
    );
};

export default HomePage;
