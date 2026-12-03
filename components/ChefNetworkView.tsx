import React, { useState } from 'react';
import { User, RecipePost, Recipe } from '../types';
import { socialService } from '../services/socialService';
import { Award, Star, ChefHat, Flame, Utensils, Heart, CheckCircle2, TrendingUp, Calendar, Clock, DollarSign, Activity } from 'lucide-react';

interface ChefNetworkViewProps {
  currentUser: User;
}

interface ChefProfile {
  id: string;
  name: string;
  title: string;
  avatar: string;
  bio: string;
  specialty: string;
  rating: number;
  totalRecipes: number;
  followers: number;
  badge: string;
  historicalScores: { date: string; score: number; review: string }[];
  dietaryPlan: {
    title: string;
    calories: number;
    description: string;
    meals: string[];
  };
}

const FEATURED_CHEFS: ChefProfile[] = [
  {
    id: 'chef_1',
    name: 'Zeynep Şef',
    title: 'Executive Pastry & Sağlıklı Yaşam Uzmanı',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    bio: '12 yıllık gastronomi deneyimi. Sürdürülebilir mutfak ve ekşi maya üzerine uzmanlaşmıştır.',
    specialty: 'Sağlıklı Kahvaltı & Fırıncılık',
    rating: 4.9,
    totalRecipes: 34,
    followers: 1420,
    badge: 'Haftanın Şefi (26. Hafta)',
    historicalScores: [
      { date: 'Ağustos 2026', score: 4.95, review: 'Mükemmel sunum ve kusursuz lezzet dengesi.' },
      { date: 'Temmuz 2026', score: 4.88, review: 'Evde kolay uygulanabilir pratik reçeteler.' },
      { date: 'Haziran 2026', score: 4.90, review: 'Yaratıcı atıksız mutfak konseptleri.' }
    ],
    dietaryPlan: {
      title: 'Zeynep Şef’ten Dengeli Metabolizma Diyyeti',
      calories: 1650,
      description: 'Kas kaybı yaşamadan yağ yakımını destekleyen, yüksek proteinli ve lifli kahvaltı & öğle menüsü.',
      meals: ['Avokadolu Poşe Yumurta', 'Zeytinyağlı Kinoa Salatası', 'Fırında Somon ve Kuşkonmaz']
    }
  },
  {
    id: 'chef_2',
    name: 'Burak Usta',
    title: 'Anadolu Mutfağı Araştırmacısı',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    bio: 'Geleneksel Türk lezzetlerini modern tekniklerle buluşturan ödüllü şef.',
    specialty: 'Et Yemekleri & Yöresel Reçeteler',
    rating: 4.85,
    totalRecipes: 48,
    followers: 2150,
    badge: 'Kıdemli Ustalar Birliği',
    historicalScores: [
      { date: 'Ağustos 2026', score: 4.85, review: 'Geleneksel tatlara sadık kalınmış.' },
      { date: 'Temmuz 2026', score: 4.80, review: 'Bütçe dostu porsiyon hesaplamaları başarılı.' }
    ],
    dietaryPlan: {
      title: 'Burak Usta’dan Yüksek Proteinli Kas Gelişim Diyyeti',
      calories: 2200,
      description: 'Antrenman sonrası toparlanmayı hızlandıran geleneksel protein kaynakları.',
      meals: ['Fırında Sebzeli Tavuk But', 'Ev Yapımı Yoğurtlu Bulgur Pilavı', 'Kemik Suyu Çorbası']
    }
  }
];

export const ChefNetworkView: React.FC<ChefNetworkViewProps> = ({ currentUser }) => {
  const [selectedChef, setSelectedChef] = useState<ChefProfile>(FEATURED_CHEFS[0]);
  const posts: RecipePost[] = socialService.getPosts();
  const chefPosts = posts.filter(p => p.userName.includes(selectedChef.name.split(' ')[0]));

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase flex items-center gap-1.5 w-fit">
              <Award className="w-4 h-4 text-amber-200" /> Haftanın Şefi & Uzman Küratörlüğü
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight">Şefler Ağı & Puanlama Sistemi</h1>
            <p className="text-amber-100 text-sm max-w-xl">
              Platformumuzun en yüksek puanlı şeflerinin paylaşımlarını inceleyin, geçmiş değerlendirmelerini görün ve özel diyet önerilerini keşfedin.
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-md border border-white/20 px-4 py-3 rounded-2xl flex items-center gap-3">
            <ChefHat className="w-10 h-10 text-amber-200" />
            <div>
              <p className="text-xs text-amber-200 font-semibold">Aktif Şef Sayısı</p>
              <p className="text-xl font-bold">12 Uzman</p>
            </div>
          </div>
        </div>
      </div>

      {/* Chef Selection Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {FEATURED_CHEFS.map(chef => (
          <div
            key={chef.id}
            onClick={() => setSelectedChef(chef)}
            className={`cursor-pointer bg-white rounded-3xl p-5 border transition-all duration-300 flex items-center gap-4 ${
              selectedChef.id === chef.id 
                ? 'border-amber-500 shadow-lg ring-2 ring-amber-500/20 bg-gradient-to-br from-amber-50/50 to-white' 
                : 'border-gray-100 shadow-sm hover:border-gray-200'
            }`}
          >
            <img src={chef.avatar} alt={chef.name} className="w-16 h-16 rounded-2xl object-cover shadow-md" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-gray-900 truncate">{chef.name}</h3>
                <CheckCircle2 className="w-4 h-4 text-blue-500 flex-shrink-0" />
              </div>
              <p className="text-xs text-amber-600 font-semibold">{chef.badge}</p>
              <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 text-yellow-500 fill-current" /> {chef.rating}</span>
                <span>•</span>
                <span>{chef.totalRecipes} Tarif</span>
                <span>•</span>
                <span>{chef.followers} Takipçi</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Selected Chef Detailed Profile & Highlights */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-gray-100">
          <div className="flex items-center gap-4">
            <img src={selectedChef.avatar} alt={selectedChef.name} className="w-20 h-20 rounded-2xl object-cover shadow-lg" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold text-gray-900">{selectedChef.name}</h2>
                <span className="bg-amber-100 text-amber-800 text-xs px-2.5 py-1 rounded-full font-bold">{selectedChef.specialty}</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">{selectedChef.title}</p>
              <p className="text-xs text-gray-500 mt-1 max-w-lg">{selectedChef.bio}</p>
            </div>
          </div>
          <button 
            onClick={() => alert(`${selectedChef.name} başarıyla takip ediliyor!`)}
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-6 py-2.5 rounded-xl shadow-md transition-all text-sm"
          >
            Takip Et
          </button>
        </div>

        {/* Section 1: Dietary Recommendations */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Activity className="w-5 h-5 text-amber-600" /> Şefin Özel Diyet & Beslenme Planı
          </h3>
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-100">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="font-extrabold text-amber-900 text-base">{selectedChef.dietaryPlan.title}</h4>
                <p className="text-xs text-amber-700 mt-0.5">{selectedChef.dietaryPlan.description}</p>
              </div>
              <span className="bg-amber-600 text-white font-bold text-xs px-3 py-1 rounded-full">
                {selectedChef.dietaryPlan.calories} kcal / gün
              </span>
            </div>
            <div className="mt-4 pt-4 border-t border-amber-200/60">
              <p className="text-xs font-bold text-amber-900 mb-2">Önerilen Öğün Örnekleri:</p>
              <div className="flex flex-wrap gap-2">
                {selectedChef.dietaryPlan.meals.map((meal, idx) => (
                  <span key={idx} className="bg-white text-amber-900 px-3 py-1.5 rounded-xl text-xs font-semibold shadow-sm border border-amber-200">
                    ✨ {meal}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Historical Ratings & Scorecards */}
        <div className="space-y-4 pt-4">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-amber-600" /> Geçmiş Puanlamalar & Şef Performansı
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {selectedChef.historicalScores.map((hs, idx) => (
              <div key={idx} className="bg-gray-50 rounded-2xl p-4 border border-gray-200 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-gray-500 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {hs.date}
                  </span>
                  <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <Star className="w-3 h-3 text-amber-600 fill-current" /> {hs.score}
                  </span>
                </div>
                <p className="text-xs text-gray-700 italic">"{hs.review}"</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Chef's Shared Posts & Recipes */}
        <div className="space-y-4 pt-4">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Utensils className="w-5 h-5 text-amber-600" /> {selectedChef.name} Tarafından Paylaşılan Tarifler
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {chefPosts.length > 0 ? (
              chefPosts.map(post => (
                <div key={post.id} className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm flex flex-col">
                  <img src={post.mediaUrl} alt={post.title} className="w-full h-40 object-cover" />
                  <div className="p-4 flex flex-col flex-grow justify-between space-y-3">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] bg-amber-50 text-amber-700 font-bold px-2 py-0.5 rounded-md">{post.category}</span>
                        <span className="text-xs text-gray-500 flex items-center gap-1"><Heart className="w-3.5 h-3.5 text-red-500 fill-current" /> {post.likesCount}</span>
                      </div>
                      <h4 className="font-bold text-sm text-gray-900 mt-1">{post.title}</h4>
                      <p className="text-xs text-gray-500 line-clamp-2 mt-1">{post.description}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {post.prepTimeMinutes + post.cookTimeMinutes} dk</span>
                      <span className="font-bold text-gray-900">{post.costPerPortion}₺ / porsiyon</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full py-8 text-center text-gray-400 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <p className="text-xs">Bu şefe ait henüz özel reçete akışı bulunmuyor.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
