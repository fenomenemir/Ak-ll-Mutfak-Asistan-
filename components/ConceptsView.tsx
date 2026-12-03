import React, { useState } from 'react';
import { Challenge, User, RecipePost } from '../types';
import { socialService } from '../services/socialService';
import { Award, Calendar, Users, Trophy, Sparkles, Clock, CheckCircle } from 'lucide-react';

interface ConceptsViewProps {
  currentUser: User;
}

export const ConceptsView: React.FC<ConceptsViewProps> = ({ currentUser }) => {
  const [challenges, setChallenges] = useState<Challenge[]>(socialService.getChallenges());
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(challenges[0] || null);
  const posts = socialService.getPosts();

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-700 rounded-3xl p-6 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <Award className="w-10 h-10 text-amber-300" />
          <div>
            <h1 className="text-2xl font-extrabold">Günlük & Haftalık Mutfak Konseptleri</h1>
            <p className="text-purple-100 text-sm mt-1">Konseptlere katıl, tarifini sergile, rozetler kazan ve topluluk sıralamasında zirveye çık!</p>
          </div>
        </div>
      </div>

      {/* Challenges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {challenges.map(ch => (
          <div 
            key={ch.id} 
            onClick={() => setSelectedChallenge(ch)}
            className={`bg-white rounded-2xl border transition-all cursor-pointer overflow-hidden shadow-sm hover:shadow-md flex flex-col justify-between ${
              selectedChallenge?.id === ch.id ? 'border-purple-500 ring-2 ring-purple-200' : 'border-gray-100'
            }`}
          >
            <div>
              <div className="relative h-40 bg-gray-100">
                <img src={ch.coverUrl} alt={ch.title} className="w-full h-full object-cover" />
                <span className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white text-xs px-3 py-1 rounded-full uppercase font-bold tracking-wider">
                  {ch.type === 'daily' ? 'Günün Konsepti' : 'Haftanın Konsepti'}
                </span>
              </div>
              <div className="p-5 space-y-2">
                <h3 className="font-bold text-gray-900 text-base">{ch.title}</h3>
                <p className="text-xs text-gray-600 line-clamp-2">{ch.description}</p>
              </div>
            </div>

            <div className="p-5 pt-0 flex items-center justify-between text-xs text-gray-500 border-t border-gray-100 mt-2">
              <span className="flex items-center gap-1 font-medium"><Users className="w-4 h-4 text-purple-600" /> {ch.participantCount} Katılımcı</span>
              <span className="flex items-center gap-1 font-medium"><Clock className="w-4 h-4 text-amber-600" /> Bitiş: {ch.endDate}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Selected Challenge Details & Leaderboard */}
      {selectedChallenge && (
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <span className="bg-purple-50 text-purple-700 text-xs font-bold px-3 py-1 rounded-full uppercase">
                Aktif Konsept Detayı
              </span>
              <h2 className="text-xl font-extrabold text-gray-900 mt-2">{selectedChallenge.title}</h2>
              <p className="text-sm text-gray-600 mt-1">{selectedChallenge.description}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-2xl border border-purple-100 text-center min-w-[160px]">
              <span className="text-xs text-purple-600 font-semibold uppercase">Ödül Rozet</span>
              <p className="text-sm font-extrabold text-purple-900 mt-1">{selectedChallenge.rewardBadge}</p>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-6">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" /> Konsept Liderlik Sıralaması (Çoklu Sinyal Puanlama)
            </h3>

            <div className="space-y-3">
              {posts.map((post, idx) => (
                <div key={post.id} className="flex items-center justify-between bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <div className="flex items-center space-x-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      idx === 0 ? 'bg-amber-400 text-white shadow' : idx === 1 ? 'bg-gray-300 text-gray-800' : idx === 2 ? 'bg-amber-700 text-white' : 'bg-gray-200 text-gray-600'
                    }`}>
                      #{idx + 1}
                    </div>
                    <img src={post.mediaUrl} alt={post.title} className="w-12 h-12 rounded-xl object-cover" />
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">{post.title}</h4>
                      <p className="text-xs text-gray-500">Şef: {post.userName} • Puan: {post.averageRating} ⭐</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs bg-green-50 text-green-700 px-3 py-1 rounded-full font-semibold">
                      Konsept Uyumlu
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
