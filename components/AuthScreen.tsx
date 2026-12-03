import React, { useState } from 'react';
import { ChefHat, Mail, Lock, User as UserIcon, ArrowRight, CheckCircle, Phone } from 'lucide-react';
import { authService } from '../services/authService';
import { User } from '../types';

interface AuthScreenProps {
  onLogin: (user: User) => void;
}

type AuthView = 'login' | 'register';

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [view, setView] = useState<AuthView>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form States
  const [phoneNumber, setPhoneNumber] = useState('');
  const [optionalEmail, setOptionalEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!name || !surname || !phoneNumber || !password) {
      setError("Lütfen zorunlu alanları doldurun.");
      return;
    }

    setLoading(true);
    setTimeout(() => {
        // Email is passed but is optional
        const res = authService.register(name, surname, phoneNumber, password, optionalEmail);
        setLoading(false);
        if (res.success) {
            setSuccessMsg(res.message);
            setView('login');
            setPassword('');
        } else {
            setError(res.message);
        }
    }, 800);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    setLoading(true);
    setTimeout(() => {
        const res = authService.login(phoneNumber, password);
        setLoading(false);
        if (res.success && res.user) {
            onLogin(res.user);
        } else {
            setError(res.message);
        }
    }, 800);
  };

  const handleDemoLogin = () => {
    const user = authService.demoLogin();
    onLogin(user);
  };

  const handleFacebookLogin = () => {
    const user = authService.facebookLogin();
    onLogin(user);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-chef-600 p-8 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-white opacity-10 transform rotate-12 scale-150 pointer-events-none">
                <ChefHat className="w-full h-full" />
            </div>
            <div className="relative z-10">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg text-chef-600">
                    <ChefHat className="w-10 h-10" />
                </div>
                <h1 className="text-2xl font-bold text-white tracking-wide">Akıllı Mutfak</h1>
                <p className="text-chef-100 text-sm mt-1">Kişisel Şef Asistanınız</p>
            </div>
        </div>

        {/* Body */}
        <div className="p-8">
            {error && (
                <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center animate-shake">
                    <span className="mr-2">●</span> {error}
                </div>
            )}
            {successMsg && (
                <div className="mb-4 p-3 bg-green-50 text-green-600 text-sm rounded-lg flex items-center animate-fade-in-up">
                    <CheckCircle className="w-4 h-4 mr-2" /> {successMsg}
                </div>
            )}

            {/* --- LOGIN VIEW --- */}
            {view === 'login' && (
                <form onSubmit={handleLogin} className="space-y-4 animate-fade-in-up">
                    <h2 className="text-xl font-bold text-gray-800 text-center mb-6">Giriş Yap</h2>
                    
                    <div className="relative group">
                        <Phone className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-chef-500 transition-colors" />
                        <input 
                            type="tel" 
                            placeholder="Cep Numarası (05xxxxxxxxx)" 
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-chef-500 focus:ring-2 focus:ring-chef-200 outline-none transition-all"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            required
                        />
                    </div>
                    <div className="relative group">
                        <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-chef-500 transition-colors" />
                        <input 
                            type="password" 
                            placeholder="Şifre" 
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-chef-500 focus:ring-2 focus:ring-chef-200 outline-none transition-all"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button 
                        disabled={loading}
                        className="w-full bg-chef-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-chef-200 hover:bg-chef-700 transition-transform active:scale-95 flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
                        {!loading && <ArrowRight className="w-5 h-5 ml-2" />}
                    </button>

                    <div className="relative flex py-2 items-center">
                        <div className="flex-grow border-t border-gray-200"></div>
                        <span className="flex-shrink mx-4 text-gray-400 text-xs">VEYA</span>
                        <div className="flex-grow border-t border-gray-200"></div>
                    </div>

                    <button
                        type="button"
                        onClick={handleFacebookLogin}
                        className="w-full bg-[#1877F2] hover:bg-[#166fe5] text-white py-3 rounded-xl font-bold shadow-md transition-all flex items-center justify-center gap-2 text-sm"
                    >
                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                        </svg>
                        Facebook ile Otomatik Bağlan
                    </button>

                    <p className="text-center text-sm text-gray-500 mt-4">
                        Hesabın yok mu? <button type="button" onClick={() => setView('register')} className="text-chef-600 font-bold hover:underline">Üye Ol</button>
                    </p>
                </form>
            )}

            {/* --- REGISTER VIEW --- */}
            {view === 'register' && (
                <form onSubmit={handleRegister} className="space-y-4 animate-fade-in-up">
                    <h2 className="text-xl font-bold text-gray-800 text-center mb-6">Yeni Üyelik</h2>
                    
                    <div className="grid grid-cols-2 gap-3">
                        <div className="relative group">
                            <UserIcon className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-chef-500 transition-colors" />
                            <input 
                                type="text" 
                                placeholder="Ad" 
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-chef-500 outline-none"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div className="relative group">
                            <input 
                                type="text" 
                                placeholder="Soyad" 
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-chef-500 outline-none"
                                value={surname}
                                onChange={(e) => setSurname(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="relative group">
                        <Phone className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-chef-500 transition-colors" />
                        <input 
                            type="tel" 
                            placeholder="Cep Numarası" 
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-chef-500 outline-none"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            required
                        />
                    </div>
                    
                    <div className="relative group">
                        <Mail className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-chef-500 transition-colors" />
                        <input 
                            type="email" 
                            placeholder="E-posta (İsteğe Bağlı)" 
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-chef-500 outline-none"
                            value={optionalEmail}
                            onChange={(e) => setOptionalEmail(e.target.value)}
                        />
                    </div>

                    <div className="relative group">
                        <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-chef-500 transition-colors" />
                        <input 
                            type="password" 
                            placeholder="Şifre" 
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-chef-500 outline-none"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button 
                        disabled={loading}
                        className="w-full bg-gray-800 text-white py-3 rounded-xl font-bold shadow-lg hover:bg-gray-900 transition-transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Kaydediliyor...' : 'Kayıt Ol'}
                    </button>

                    <div className="relative flex py-2 items-center">
                        <div className="flex-grow border-t border-gray-200"></div>
                        <span className="flex-shrink mx-4 text-gray-400 text-xs">VEYA</span>
                        <div className="flex-grow border-t border-gray-200"></div>
                    </div>

                    <button
                        type="button"
                        onClick={handleFacebookLogin}
                        className="w-full bg-[#1877F2] hover:bg-[#166fe5] text-white py-3 rounded-xl font-bold shadow-md transition-all flex items-center justify-center gap-2 text-sm"
                    >
                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                        </svg>
                        Facebook ile Otomatik Kayıt Ol
                    </button>

                    <p className="text-center text-sm text-gray-500 mt-4">
                        Zaten üye misin? <button type="button" onClick={() => setView('login')} className="text-chef-600 font-bold hover:underline">Giriş Yap</button>
                    </p>
                </form>
            )}
        </div>

        {/* DEMO GİRİŞİ BUTTON AT THE VERY BOTTOM */}
        <div className="px-8 pb-8 pt-2 bg-gray-50/80 border-t border-gray-100 text-center">
            <button
                type="button"
                onClick={handleDemoLogin}
                className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md transition-all text-sm flex items-center justify-center gap-2"
            >
                🚀 Demo Girişi (Üye Olmadan Hemen İncele)
            </button>
            <p className="text-[11px] text-gray-400 mt-2">Canlı ortama geçene kadar uygulamayı test edebilirsiniz.</p>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
