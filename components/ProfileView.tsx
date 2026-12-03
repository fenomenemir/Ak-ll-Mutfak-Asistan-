import React, { useState } from 'react';
import { User, RecipePost } from '../types';
import { socialService } from '../services/socialService';
import { User as UserIcon, Award, Bookmark, Settings, LogOut, Shield, Download, Trash2, CheckCircle, ChefHat } from 'lucide-react';

interface ProfileViewProps {
  currentUser: User;
  onLogout: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ currentUser, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'posts' | 'saved' | 'badges' | 'settings'>('posts');
  const posts = socialService.getPosts().filter(p => p.userId === currentUser.phoneNumber);
  const savedIds = socialService.getSavedPosts(currentUser.phoneNumber);
  const allPosts = socialService.getPosts();
  const savedPosts = allPosts.filter(p => savedIds.includes(p.id));
  const badges = socialService.getBadges();
  const userBadges = socialService.getUserBadges(currentUser.phoneNumber);

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ currentUser, posts, savedPosts }));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `akilli_mutfak_veri_${currentUser.phoneNumber}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleDeleteAccount = () => {
    if (window.confirm("Hesabınızı kalıcı olarak silmek istediğinize emin misiniz? Bu işlem geri alınamaz.")) {
      authService.logout();
      window.location.reload();
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      {/* Profile Header */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col sm:flex-row items-center gap-6">
        <img 
          src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'} 
          alt={currentUser.name}
          className="w-24 h-24 rounded-full object-cover border-4 border-chef-100 shadow-inner" 
        />
        <div className="text-center sm:text-left flex-1">
          <h1 className="text-2xl font-extrabold text-gray-900">{currentUser.name} {currentUser.surname}</h1>
          <p className="text-xs text-gray-500 mt-0.5">Tel: {currentUser.phoneNumber}</p>
          <p className="text-sm text-gray-600 mt-2">Mutfak tutkunu, pratik tarif üreticisi ve sağlıklı beslenme, israf önleme savunucusu.</p>
          
          <div className="flex justify-center sm:justify-start gap-6 mt-4 text-sm">
            <div><strong className="text-gray-900">{posts.length}</strong> <span className="text-gray-500">Tarif</span></div>
            <div><strong className="text-gray-900">{userBadges.length}</strong> <span className="text-gray-500">Rozet</span></div>
            <div><strong className="text-gray-900">{savedPosts.length}</strong> <span className="text-gray-500">Kaydedilen</span></div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white rounded-2xl p-1.5 border border-gray-100 shadow-sm gap-1">
        {[
          { id: 'posts', label: 'Tariflerim', icon: ChefHat },
          { id: 'saved', label: 'Kaydedilenler', icon: Bookmark },
          { id: 'badges', label: 'Rozetlerim', icon: Award },
          { id: 'settings', label: 'Ayarlar', icon: Settings }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === tab.id ? 'bg-chef-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      {activeTab === 'posts' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {posts.length === 0 ? (
            <div className="col-span-2 bg-white rounded-2xl p-12 text-center border border-gray-100">
              <p className="text-gray-500">Henüz tarif paylaşmadınız.</p>
            </div>
          ) : (
            posts.map(p => (
              <div key={p.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                <img src={p.mediaUrl} alt={p.title} className="w-full h-40 object-cover" />
                <div className="p-4 space-y-1">
                  <h3 className="font-bold text-gray-900 text-sm">{p.title}</h3>
                  <p className="text-xs text-gray-500">{p.category} • {p.prepTimeMinutes + p.cookTimeMinutes} dk</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'saved' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {savedPosts.length === 0 ? (
            <div className="col-span-2 bg-white rounded-2xl p-12 text-center border border-gray-100">
              <p className="text-gray-500">Henüz kaydedilen tarif yok.</p>
            </div>
          ) : (
            savedPosts.map(p => (
              <div key={p.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                <img src={p.mediaUrl} alt={p.title} className="w-full h-40 object-cover" />
                <div className="p-4 space-y-1">
                  <h3 className="font-bold text-gray-900 text-sm">{p.title}</h3>
                  <p className="text-xs text-gray-500">Şef: {p.userName}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'badges' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {badges.map(b => {
            const earned = userBadges.some(ub => ub.badgeId === b.id);
            return (
              <div key={b.id} className={`bg-white rounded-2xl p-5 border text-center space-y-2 ${earned ? 'border-amber-300 bg-amber-50/20 shadow-sm' : 'border-gray-200 opacity-60'}`}>
                <div className={`w-12 h-12 mx-auto rounded-2xl flex items-center justify-center ${earned ? 'bg-amber-500 text-white shadow' : 'bg-gray-200 text-gray-500'}`}>
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-gray-900 text-sm">{b.name}</h3>
                <p className="text-xs text-gray-500">{b.description}</p>
                {earned && <span className="inline-block text-xs bg-amber-100 text-amber-800 font-bold px-2.5 py-0.5 rounded-full">Kazanıldı</span>}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6">
          <h3 className="font-bold text-gray-900 text-base">Hesap & Veri Yönetimi</h3>
          
          <div className="space-y-4">
            <button
              onClick={handleExportData}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-sm font-semibold text-gray-800 transition-colors"
            >
              <span className="flex items-center gap-2"><Download className="w-5 h-5 text-chef-600" /> Verilerimi İndir (GDPR)</span>
              <span>JSON</span>
            </button>

            <button
              onClick={handleDeleteAccount}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-red-50 hover:bg-red-100 border border-red-200 text-sm font-semibold text-red-700 transition-colors"
            >
              <span className="flex items-center gap-2"><Trash2 className="w-5 h-5 text-red-600" /> Hesabımı Tamamen Sil</span>
              <span>Kalıcı</span>
            </button>

            <button
              onClick={onLogout}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-gray-900 hover:bg-black text-white text-sm font-semibold transition-colors"
            >
              <span className="flex items-center gap-2"><LogOut className="w-5 h-5" /> Oturumu Kapat</span>
              <span>Çıkış</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
