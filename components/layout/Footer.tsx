import React from 'react';
import { Link } from 'react-router-dom';

const ScaleIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
         <path d="M16.5 9.5c-3.03 0-5.5 2.47-5.5 5.5s2.47 5.5 5.5 5.5 5.5-2.47 5.5-5.5-2.47-5.5-5.5-5.5zm0 9c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5zM9.5 3C7.57 3 6 4.57 6 6.5S7.57 10 9.5 10s3.5-1.57 3.5-3.5S11.43 3 9.5 3zm0 5c-.83 0-1.5-.67-1.5-1.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zM2 22l7-7-4-4-3 3v8h8l3-3-4-4-7 7H2v-2z"></path>
    </svg>
);

const Footer: React.FC = () => {
    return (
        <footer className="bg-gray-800 text-gray-300 mt-auto">
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* About Section */}
                    <div className="col-span-1 md:col-span-2">
                         <div className="flex items-center space-x-2 mb-4">
                            <ScaleIcon className="h-8 w-8 text-accent" />
                            <span className="text-white text-xl font-bold">AvukatAğı</span>
                        </div>
                        <p className="text-sm">
                            Türkiye'nin dört bir yanındaki avukatları bir araya getiren, adli ve hukuki iş birliklerini kolaylaştıran profesyonel ağ platformu.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="font-semibold text-white mb-4">Hızlı Bağlantılar</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link to="/" className="hover:text-accent">Anasayfa</Link></li>
                            <li><Link to="/dashboard" className="hover:text-accent">Panel</Link></li>
                            <li><Link to="/post-task" className="hover:text-accent">Görev Yayınla</Link></li>
                        </ul>
                    </div>

                    {/* Legal Links */}
                    <div>
                        <h4 className="font-semibold text-white mb-4">Yasal</h4>
                        <ul className="space-y-2 text-sm">
                            <li><a href="#" className="hover:text-accent">Aydınlatma Metni</a></li>
                            <li><a href="#" className="hover:text-accent">Üyelik Sözleşmesi</a></li>
                            <li><a href="#" className="hover:text-accent">Gizlilik Sözleşmesi</a></li>
                             <li><a href="#" className="hover:text-accent">Kullanım Koşulları</a></li>
                        </ul>
                    </div>
                </div>
            </div>
            <div className="bg-gray-900 py-4">
                <div className="container mx-auto px-4 text-center text-sm text-gray-500">
                     <p>&copy; {new Date().getFullYear()} AvukatAğı. Tüm hakları saklıdır.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
