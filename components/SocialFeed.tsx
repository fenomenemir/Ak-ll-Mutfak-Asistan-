import React, { useState } from 'react';
import { RecipePost, User, QuickRatingType } from '../types';
import { socialService } from '../services/socialService';
import { 
  Heart, Bookmark, Star, MessageCircle, Share2, AlertTriangle, 
  Clock, Flame, DollarSign, Users, ChevronRight, Check, X, ShieldAlert, Sparkles, Filter
} from 'lucide-react';

interface SocialFeedProps {
  currentUser: User;
  onOpenCreatePost: () => void;
  onOpenRecipeDetail?: (post: RecipePost) => void;
}

export const POSITIVE_REACTIONS = [
  "Sunum harika", "Çok iştah açıcı", "Bunu deneyeceğim", "Malzeme uyumu çok iyi", 
  "Uygun bütçeli olmuş", "Tarif çok anlaşılır", "Pratik ve güzel", "Çocuklar için güzel fikir", 
  "Davet sofrasına çok uygun", "İlham verdi", "Sağlıklı bir seçenek", "Porsiyon dengesi iyi"
];

const CONSTRUCTIVE_FEEDBACK = [
  "Daha az yağla denenebilir", "Farklı bir baharat yakışabilir", "Pişirme süresi biraz açıklanabilir", 
  "Alternatif malzeme eklenebilir", "Porsiyon bilgisi geliştirilebilir", "Fırın seçeneği de eklenebilir", 
  "Sunum farklılaştırılabilir", "Alerjen bilgisi eklenebilir"
];

export const SocialFeed: React.FC<SocialFeedProps> = ({ currentUser, onOpenCreatePost }) => {
  const [posts, setPosts] = useState<RecipePost[]>(socialService.getPosts());
  const [savedPostIds, setSavedPostIds] = useState<string[]>(socialService.getSavedPosts(currentUser.phoneNumber));
  const [activeCategory, setActiveCategory] = useState<string>('Tümü');
  
  // Modal states for interaction
  const [activeRatingPostId, setActiveRatingPostId] = useState<string | null>(null);
  const [activeReactionPostId, setActiveReactionPostId] = useState<string | null>(null);
  const [activeReportPostId, setActiveReportPostId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState<string>('');

  // Rating state
  const [presentationScore, setPresentationScore] = useState<number>(5);
  const [clarityScore, setClarityScore] = useState<number>(5);
  const [harmonyScore, setHarmonyScore] = useState<number>(5);
  const [applicabilityScore, setApplicabilityScore] = useState<number>(5);
  const [budgetScore, setBudgetScore] = useState<number>(5);
  const [quickRatingOption, setQuickRatingOption] = useState<'Çok beğendim' | 'Beğendim' | 'Kararsızım' | 'Bana göre değil'>('Çok beğendim');

  // Portion slider state per post
  const [portionMultipliers, setPortionMultipliers] = useState<Record<string, number>>({});

  const handleLike = (postId: string) => {
    const updated = posts.map(p => {
      if (p.id === postId) {
        return { ...p, likesCount: p.likesCount + 1 };
      }
      return p;
    });
    setPosts(updated);
    socialService.savePosts(updated);
  };

  const handleSave = (postId: string) => {
    const isNowSaved = socialService.toggleSavePost(currentUser.phoneNumber, postId);
    setSavedPostIds(socialService.getSavedPosts(currentUser.phoneNumber));
  };

  const handleNotForMe = (postId: string) => {
    const updated = posts.filter(p => p.id !== postId);
    setPosts(updated);
    socialService.savePosts(updated);
  };

  const handleAddRating = (postId: string) => {
    const avg = (presentationScore + clarityScore + harmonyScore + applicabilityScore + budgetScore) / 5;
    const newRating = {
      id: 'r_' + Date.now(),
      userId: currentUser.phoneNumber,
      userName: `${currentUser.name} ${currentUser.surname}`,
      dimensions: {
        presentation: presentationScore,
        clarity: clarityScore,
        ingredientHarmony: harmonyScore,
        applicability: applicabilityScore,
        budgetFit: budgetScore,
        general: avg
      },
      quickRating: quickRatingOption,
      createdAt: new Date().toISOString()
    };

    const updated = posts.map(p => {
      if (p.id === postId) {
        const filteredRatings = p.ratings.filter(r => r.userId !== currentUser.phoneNumber);
        const newRatings = [...filteredRatings, newRating];
        const totalAvg = newRatings.reduce((sum, r) => sum + r.dimensions.general, 0) / newRatings.length;
        return {
          ...p,
          ratings: newRatings,
          averageRating: Number(totalAvg.toFixed(1))
        };
      }
      return p;
    });

    setPosts(updated);
    socialService.savePosts(updated);
    setActiveRatingPostId(null);
  };

  const handleAddReaction = (postId: string, text: string, type: 'positive' | 'constructive') => {
    const newReaction = {
      id: 'rx_' + Date.now(),
      userId: currentUser.phoneNumber,
      userName: `${currentUser.name} ${currentUser.surname}`,
      text,
      type,
      createdAt: new Date().toISOString()
    };

    const updated = posts.map(p => {
      if (p.id === postId) {
        return { ...p, reactions: [newReaction, ...p.reactions] };
      }
      return p;
    });

    setPosts(updated);
    socialService.savePosts(updated);
    setActiveReactionPostId(null);
  };

  const handleReport = (postId: string) => {
    if (!reportReason.trim()) return;
    socialService.addReport({
      id: 'rep_' + Date.now(),
      targetType: 'post',
      targetId: postId,
      reporterId: currentUser.phoneNumber,
      reason: reportReason,
      status: 'pending',
      createdAt: new Date().toISOString()
    });
    alert("Bildiriminiz incelenmek üzere moderasyon kuyruğuna alındı.");
    setActiveReportPostId(null);
    setReportReason('');
  };

  const categories = ['Tümü', 'Kahvaltı', 'Ana Yemek', 'Tatlı', 'Salata', 'Sağlıklı', 'Bütçe Dostu'];

  const filteredPosts = posts.filter(p => {
    if (activeCategory === 'Tümü') return true;
    if (activeCategory === 'Sağlıklı') return p.dietaryPreferences.length > 0;
    if (activeCategory === 'Bütçe Dostu') return p.costPerPortion < 50;
    return p.category === activeCategory;
  });

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      {/* Top Banner / Create Post Trigger */}
      <div className="bg-gradient-to-r from-chef-500 to-orange-600 rounded-2xl p-5 text-white shadow-lg flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Sparkles className="w-6 h-6" /> Mutfak İlhamını Paylaş
          </h2>
          <p className="text-orange-100 text-sm mt-1">Bugün ne pişirdin? Tarifini, bütçeni ve sunumunu milyonlarla buluştur.</p>
        </div>
        <button
          onClick={onOpenCreatePost}
          className="bg-white text-orange-600 hover:bg-orange-50 font-semibold px-5 py-3 rounded-xl shadow-md transition-all whitespace-nowrap"
        >
          Tarif Paylaş
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              activeCategory === cat 
                ? 'bg-chef-600 text-white shadow-sm' 
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Posts Stream */}
      <div className="space-y-6">
        {filteredPosts.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
            <p className="text-gray-500">Bu kategoride henüz gönderi bulunmuyor.</p>
          </div>
        ) : (
          filteredPosts.map(post => {
            const isSaved = savedPostIds.includes(post.id);
            const userMultiplier = portionMultipliers[post.id] || post.portions;

            return (
              <article key={post.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {/* Header */}
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img 
                      src={post.userAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'} 
                      alt={post.userName}
                      className="w-10 h-10 rounded-full object-cover border border-gray-200" 
                    />
                    <div>
                      <h3 className="font-semibold text-gray-900">{post.userName}</h3>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <span className="bg-orange-50 text-chef-700 px-2 py-0.5 rounded-md font-medium">{post.category}</span>
                        {post.conceptTag && (
                          <span className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded-md font-medium">• {post.conceptTag}</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center text-amber-500 font-bold text-sm bg-amber-50 px-2.5 py-1 rounded-full">
                      <Star className="w-4 h-4 fill-current mr-1" />
                      {post.averageRating} ({post.ratings.length})
                    </span>
                  </div>
                </div>

                {/* Media */}
                <div className="relative aspect-video bg-gray-100">
                  <img 
                    src={post.mediaUrl} 
                    alt={post.title}
                    className="w-full h-full object-cover" 
                  />
                  <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-lg flex items-center gap-3">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {post.prepTimeMinutes + post.cookTimeMinutes} dk</span>
                    <span className="flex items-center gap-1"><Flame className="w-3.5 h-3.5" /> {post.difficulty}</span>
                    <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> {post.costPerPortion}₺ / porsiyon</span>
                  </div>
                </div>

                {/* Content Details */}
                <div className="p-5 space-y-4">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">{post.title}</h2>
                    <p className="text-gray-600 text-sm mt-1">{post.description}</p>
                  </div>

                  {/* Portions & Ingredients Scaler */}
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-chef-600" /> Porsiyon Miktarı:
                      </span>
                      <div className="flex items-center gap-2">
                        {[1, 2, 4, 6].map(num => (
                          <button
                            key={num}
                            onClick={() => setPortionMultipliers({ ...portionMultipliers, [post.id]: num })}
                            className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${
                              userMultiplier === num 
                                ? 'bg-chef-600 text-white' 
                                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-gray-200/60 pt-3">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Malzemeler ({userMultiplier} Porsiyon):</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {post.ingredients.map(ing => {
                          const calculatedAmount = Number((ing.amount * userMultiplier / post.basePortions).toFixed(1));
                          return (
                            <div key={ing.id} className="text-xs flex justify-between bg-white px-3 py-2 rounded-lg border border-gray-100">
                              <span className="font-medium text-gray-800">{ing.name}</span>
                              <span className="text-gray-600">{calculatedAmount} {ing.unit}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Steps */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Tarif Adımları:</p>
                    <div className="space-y-2">
                      {post.steps.map(step => (
                        <div key={step.stepNumber} className="text-sm flex gap-3 text-gray-700 bg-orange-50/40 p-3 rounded-xl border border-orange-100/50">
                          <span className="font-bold text-chef-600">{step.stepNumber}.</span>
                          <p>{step.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Safe Reactions / Feedback List */}
                  {post.reactions.length > 0 && (
                    <div className="pt-2 border-t border-gray-100 flex flex-wrap gap-2">
                      {post.reactions.map(rx => (
                        <span key={rx.id} className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full font-medium flex items-center gap-1">
                          💬 <strong className="text-gray-900">{rx.userName}:</strong> {rx.text}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Action Bar */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-gray-600">
                    <div className="flex items-center space-x-1 sm:space-x-3">
                      <button 
                        onClick={() => handleLike(post.id)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-red-50 hover:text-red-600 transition-colors text-sm font-medium"
                      >
                        <Heart className="w-5 h-5" />
                        <span>{post.likesCount}</span>
                      </button>

                      <button 
                        onClick={() => setActiveReactionPostId(post.id)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-orange-50 hover:text-chef-600 transition-colors text-sm font-medium"
                      >
                        <MessageCircle className="w-5 h-5" />
                        <span>Tepki Ver</span>
                      </button>

                      <button 
                        onClick={() => setActiveRatingPostId(post.id)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-amber-50 hover:text-amber-600 transition-colors text-sm font-medium"
                      >
                        <Star className="w-5 h-5" />
                        <span>Puanla</span>
                      </button>
                    </div>

                    <div className="flex items-center space-x-1">
                      <button 
                        onClick={() => handleNotForMe(post.id)}
                        className="p-2.5 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors text-xs font-medium"
                        title="Bana Göre Değil"
                      >
                        Gizle
                      </button>
                      <button 
                        onClick={() => handleSave(post.id)}
                        className={`p-2.5 rounded-xl transition-colors ${isSaved ? 'text-red-500 bg-red-50' : 'text-gray-500 hover:bg-gray-100'}`}
                        title="Kaydet"
                      >
                        <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
                      </button>
                      <button 
                        onClick={() => setActiveReportPostId(post.id)}
                        className="p-2.5 rounded-xl hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors"
                        title="Bildir"
                      >
                        <ShieldAlert className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* --- RATING MODAL --- */}
      {activeRatingPostId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl animate-fade-in-up">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">Yemeği Puanla & Değerlendir</h3>
              <button onClick={() => setActiveRatingPostId(null)} className="p-2 text-gray-400 hover:text-gray-600 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-600">Hızlı Değerlendirme</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  {(['Çok beğendim', 'Beğendim', 'Kararsızım', 'Bana göre değil'] as const).map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setQuickRatingOption(opt)}
                      className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all ${
                        quickRatingOption === opt 
                          ? 'bg-chef-600 text-white border-chef-600 shadow-sm' 
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dimension sliders (1-5) */}
              {[
                { label: 'Sunum', val: presentationScore, set: setPresentationScore },
                { label: 'Tarif Açıklığı', val: clarityScore, set: setClarityScore },
                { label: 'Malzeme Uyumu', val: harmonyScore, set: setHarmonyScore },
                { label: 'Uygulanabilirlik', val: applicabilityScore, set: setApplicabilityScore },
                { label: 'Bütçe Uygunluğu', val: budgetScore, set: setBudgetScore }
              ].map(dim => (
                <div key={dim.label} className="flex items-center justify-between bg-gray-50 p-2.5 rounded-xl">
                  <span className="text-xs font-medium text-gray-700">{dim.label}</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => dim.set(star)}
                        className={`w-7 h-7 rounded-lg text-xs font-bold transition-colors ${
                          dim.val >= star ? 'bg-amber-500 text-white' : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {star}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => handleAddRating(activeRatingPostId)}
              className="w-full bg-chef-600 hover:bg-chef-700 text-white font-semibold py-3 rounded-xl shadow-md transition-colors mt-2"
            >
              Değerlendirmeyi Kaydet
            </button>
          </div>
        </div>
      )}

      {/* --- QUICK REACTION MODAL --- */}
      {activeReactionPostId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl animate-fade-in-up">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">Güvenli Hazır Tepki Gönder</h3>
              <button onClick={() => setActiveReactionPostId(null)} className="p-2 text-gray-400 hover:text-gray-600 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-gray-500">Platformumuzda hakaret ve tartışmayı önlemek için yalnız hazır ve yapıcı ifadeler kullanılabilir.</p>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              <div>
                <p className="text-xs font-bold text-chef-600 mb-2 uppercase">Olumlu Tepkiler</p>
                <div className="flex flex-wrap gap-1.5">
                  {POSITIVE_REACTIONS.map(text => (
                    <button
                      key={text}
                      onClick={() => handleAddReaction(activeReactionPostId, text, 'positive')}
                      className="text-xs bg-orange-50 text-chef-800 hover:bg-chef-100 px-3 py-1.5 rounded-lg border border-orange-200 transition-colors font-medium"
                    >
                      {text}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-amber-600 mb-2 uppercase">Yapıcı Geri Bildirimler</p>
                <div className="flex flex-wrap gap-1.5">
                  {CONSTRUCTIVE_FEEDBACK.map(text => (
                    <button
                      key={text}
                      onClick={() => handleAddReaction(activeReactionPostId, text, 'constructive')}
                      className="text-xs bg-amber-50 text-amber-800 hover:bg-amber-100 px-3 py-1.5 rounded-lg border border-amber-200 transition-colors font-medium"
                    >
                      {text}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- REPORT MODAL --- */}
      {activeReportPostId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl animate-fade-in-up">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-500" /> Gönderiyi Bildir
              </h3>
              <button onClick={() => setActiveReportPostId(null)} className="p-2 text-gray-400 hover:text-gray-600 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600">Bildirim Sebebi</label>
              <textarea
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Lütfen uygunsuzluk nedenini açıklayın (Telif, yanlış bilgi, hijyen sorunu vb.)..."
                className="w-full mt-1 p-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-chef-500 focus:outline-none h-28 resize-none"
              />
            </div>
            <button
              onClick={() => handleReport(activeReportPostId)}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-xl shadow-md transition-colors"
            >
              Şikâyeti Gönder
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
