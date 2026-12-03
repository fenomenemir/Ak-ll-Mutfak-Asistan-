import React, { useState } from 'react';
import { RecipePost, User } from '../types';
import { socialService } from '../services/socialService';
import { Heart, Bookmark, Star, MessageCircle, Share2, ShieldAlert, ChevronUp, ChevronDown, DollarSign, Clock, Flame, Plus } from 'lucide-react';
import { POSITIVE_REACTIONS } from './SocialFeed';

interface ExploreShortsProps {
  currentUser: User;
}

export const ExploreShorts: React.FC<ExploreShortsProps> = ({ currentUser }) => {
  const [posts, setPosts] = useState<RecipePost[]>(socialService.getPosts());
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [savedPostIds, setSavedPostIds] = useState<string[]>(socialService.getSavedPosts(currentUser.phoneNumber));
  const [showReactionModal, setShowReactionModal] = useState<boolean>(false);

  const currentPost = posts[currentIndex];

  const handleNext = () => {
    if (currentIndex < posts.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCurrentIndex(0); // Loop
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleLike = () => {
    if (!currentPost) return;
    const updated = posts.map((p, idx) => idx === currentIndex ? { ...p, likesCount: p.likesCount + 1 } : p);
    setPosts(updated);
    socialService.savePosts(updated);
  };

  const handleSave = () => {
    if (!currentPost) return;
    socialService.toggleSavePost(currentUser.phoneNumber, currentPost.id);
    setSavedPostIds(socialService.getSavedPosts(currentUser.phoneNumber));
  };

  const handleNotForMe = () => {
    const updated = posts.filter((_, idx) => idx !== currentIndex);
    setPosts(updated);
    socialService.savePosts(updated);
    if (currentIndex >= updated.length) {
      setCurrentIndex(Math.max(0, updated.length - 1));
    }
  };

  const handleAddToShoppingList = () => {
    if (!currentPost) return;
    const currentList = socialService.getShoppingList(currentUser.phoneNumber);
    const newItems = currentPost.ingredients.map(ing => ({
      id: 'sh_' + Math.random(),
      userId: currentUser.phoneNumber,
      name: ing.name,
      quantity: ing.amount,
      unit: ing.unit,
      checked: false,
      category: 'Tarif Listesi',
      sourceRecipeName: currentPost.title
    }));
    socialService.saveShoppingList(currentUser.phoneNumber, [...currentList, ...newItems]);
    alert(`"${currentPost.title}" tarifinin malzemeleri alışveriş listenize eklendi!`);
  };

  if (!currentPost) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6 text-center">
        <div>
          <p className="text-gray-500 font-medium">Gösterilecek dikey içerik kalmadı.</p>
          <button 
            onClick={() => setPosts(socialService.getPosts())}
            className="mt-3 bg-chef-600 text-white px-4 py-2 rounded-xl text-sm font-semibold"
          >
            Yenile
          </button>
        </div>
      </div>
    );
  }

  const isSaved = savedPostIds.includes(currentPost.id);

  return (
    <div className="max-w-md mx-auto px-4 py-4 h-[calc(100vh-140px)] flex flex-col justify-center">
      <div className="relative bg-black rounded-3xl overflow-hidden shadow-2xl h-full flex flex-col justify-end text-white">
        {/* Media Background */}
        <div className="absolute inset-0 z-0">
          <img 
            src={currentPost.mediaUrl} 
            alt={currentPost.title}
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/20" />
        </div>

        {/* Top Indicator */}
        <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-center">
          <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold">
            {currentIndex + 1} / {posts.length} Keşfet
          </span>
          <div className="flex gap-1">
            <button 
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="p-2 bg-white/20 backdrop-blur-md rounded-full disabled:opacity-30"
            >
              <ChevronUp className="w-5 h-5" />
            </button>
            <button 
              onClick={handleNext}
              disabled={currentIndex === posts.length - 1}
              className="p-2 bg-white/20 backdrop-blur-md rounded-full disabled:opacity-30"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Right Action Floating Bar */}
        <div className="absolute right-4 bottom-24 z-20 flex flex-col items-center space-y-4">
          <button 
            onClick={handleLike}
            className="flex flex-col items-center text-white group"
          >
            <div className="p-3 bg-black/40 backdrop-blur-md rounded-full group-hover:bg-red-500 transition-colors">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <span className="text-xs font-bold mt-1">{currentPost.likesCount}</span>
          </button>

          <button 
            onClick={handleSave}
            className="flex flex-col items-center text-white group"
          >
            <div className={`p-3 backdrop-blur-md rounded-full transition-colors ${isSaved ? 'bg-red-500 text-white' : 'bg-black/40'}`}>
              <Bookmark className={`w-6 h-6 ${isSaved ? 'fill-current' : ''}`} />
            </div>
            <span className="text-xs font-bold mt-1">Kaydet</span>
          </button>

          <button 
            onClick={handleAddToShoppingList}
            className="flex flex-col items-center text-white group"
            title="Alışveriş Listesine Ekle"
          >
            <div className="p-3 bg-black/40 backdrop-blur-md rounded-full group-hover:bg-chef-500 transition-colors">
              <Plus className="w-6 h-6 text-white" />
            </div>
            <span className="text-xs font-bold mt-1">Alışveriş</span>
          </button>

          <button 
            onClick={handleNotForMe}
            className="p-3 bg-black/40 backdrop-blur-md rounded-full hover:bg-gray-700 transition-colors"
            title="Bana Göre Değil"
          >
            <ShieldAlert className="w-6 h-6" />
          </button>
        </div>

        {/* Bottom Details */}
        <div className="relative z-20 p-6 space-y-3">
          <div className="flex items-center space-x-3">
            <img 
              src={currentPost.userAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'} 
              alt={currentPost.userName}
              className="w-10 h-10 rounded-full object-cover border-2 border-white/50" 
            />
            <div>
              <h3 className="font-bold text-base text-white">{currentPost.userName}</h3>
              <p className="text-xs text-orange-200 font-medium">{currentPost.category}</p>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-white">{currentPost.title}</h2>
            <p className="text-xs text-gray-200 line-clamp-2 mt-1">{currentPost.description}</p>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {currentPost.prepTimeMinutes + currentPost.cookTimeMinutes} dk
            </span>
            <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" /> {currentPost.difficulty}
            </span>
            <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5" /> {currentPost.costPerPortion}₺
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
