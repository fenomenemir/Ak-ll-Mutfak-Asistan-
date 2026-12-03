import React, { useState, useRef, useEffect } from 'react';
import { 
    Camera, Upload, RefreshCw, AlertTriangle, ChefHat, Utensils, ReceiptText, 
    Sparkles, Heart, Plus, Check, LogOut, User as UserIcon, Droplet, Wheat, 
    Carrot, Bean, ShoppingBag, Activity, FileText, Home, Compass, Award, Package
} from 'lucide-react';
import { analyzeKitchenImage, recommendRecipes } from './services/geminiService';
import { authService } from './services/authService';
import { KitchenResponse, Recipe, User } from './types';
import RecipeCard from './components/RecipeCard';
import ReceiptView from './components/ReceiptView';
import AuthScreen from './components/AuthScreen';
import AdminDashboard from './components/AdminDashboard';
import DietPlanner from './components/DietPlanner';
import FoodRecognition from './components/FoodRecognition';
import { SocialFeed } from './components/SocialFeed';
import { ExploreShorts } from './components/ExploreShorts';
import { CreatePostModal } from './components/CreatePostModal';
import { ConceptsView } from './components/ConceptsView';
import { ProfileView } from './components/ProfileView';
import { PantryView } from './components/PantryView';
import { ShoppingListView } from './components/ShoppingListView';
import { ChefNetworkView } from './components/ChefNetworkView';

const App: React.FC = () => {
  // Auth State
  const [user, setUser] = useState<User | null>(null);

  // Navigation State
  const [activeTab, setActiveTab] = useState<'social' | 'explore' | 'concepts' | 'kitchen' | 'diet' | 'pantry' | 'shopping' | 'profile' | 'chefs'>('social');
  const [showCreatePostModal, setShowCreatePostModal] = useState<boolean>(false);

  // App State
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<KitchenResponse | null>(null);
  const [activeRecipes, setActiveRecipes] = useState<Recipe[]>([]);
  const [pantryItems, setPantryItems] = useState<string[]>([]);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Recipe[]>([]);
  const [showFavorites, setShowFavorites] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check login status on mount
  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
        setUser(currentUser);
    }
  }, []);

  // Kullanıcı değiştiğinde favorilerini LocalStorage'dan yükle
  useEffect(() => {
    const userIdentifier = user?.phoneNumber || user?.email;
    if (userIdentifier) {
        const storageKey = `kitchen_favs_${userIdentifier}`;
        const saved = localStorage.getItem(storageKey);
        if (saved) {
            try {
                setFavorites(JSON.parse(saved));
            } catch (e) {
                setFavorites([]);
            }
        } else {
            setFavorites([]);
        }
    } else {
        setFavorites([]);
    }
  }, [user]);

  // Logout Handler
  const handleLogout = () => {
      authService.logout();
      setUser(null);
      resetApp();
  };

  const handleManualPantryUpdate = (newItems: string[]) => {
      setPantryItems(newItems);
      const detected = response?.detected_items || [];
      const combined = Array.from(new Set([...detected, ...newItems]));
      const newRecipes = recommendRecipes(combined);
      setActiveRecipes(newRecipes);
  };

  const toggleFavorite = (recipe: Recipe) => {
    if (!user) return;
    const userIdentifier = user.phoneNumber || user.email;
    if(!userIdentifier) return;

    setFavorites(prev => {
      const exists = prev.find(r => r.name === recipe.name);
      let newFavorites;
      if (exists) {
        newFavorites = prev.filter(r => r.name !== recipe.name);
      } else {
        newFavorites = [...prev, recipe];
      }
      localStorage.setItem(`kitchen_favs_${userIdentifier}`, JSON.stringify(newFavorites));
      return newFavorites;
    });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();

      reader.onload = async (event) => {
        const base64Data = event.target?.result as string;
        setImagePreview(base64Data);
        setLoading(true);
        setResponse(null);
        setActiveRecipes([]);
        setPantryItems([]);
        setShowFavorites(false); 

        try {
          const result = await analyzeKitchenImage(base64Data, file.type);
          setResponse(result);
          if (result.recipes) {
            setActiveRecipes(result.recipes);
          }
        } catch (error) {
          console.error("Error processing image", error);
          setResponse({ 
            image_type: 'error', 
            error_message: 'Bir hata oluştu. Lütfen tekrar deneyin.' 
          });
        } finally {
          setLoading(false);
        }
      };

      reader.readAsDataURL(file);
    }
  };

  // Fotoğraf yüklemeden manuel giriş modu
  const enableManualMode = () => {
      setResponse({
          image_type: 'fridge',
          detected_items: [],
          recipes: [],
          waste_alert: "Malzemelerinizi aşağıdan manuel olarak ekleyin."
      });
      setShowFavorites(false);
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  const resetApp = () => {
    setResponse(null);
    setImagePreview(null);
    setActiveRecipes([]);
    setPantryItems([]);
    setShowFavorites(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (!user) return <AuthScreen onLogin={(loggedInUser) => setUser(loggedInUser)} />;
  if (user.role === 'admin') return <AdminDashboard user={user} onLogout={handleLogout} />;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans pb-24 md:pb-12">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-chef-600 cursor-pointer" onClick={() => setActiveTab('social')}>
            <ChefHat className="w-8 h-8" />
            <h1 className="text-xl font-bold tracking-tight text-gray-900">
              Akıllı <span className="text-chef-600">Mutfak</span>
            </h1>
          </div>
          
          {/* Desktop Quick Nav */}
          <nav className="hidden lg:flex items-center space-x-1">
            {[
              { id: 'social', label: 'Ana Sayfa', icon: Home },
              { id: 'explore', label: 'Keşfet', icon: Compass },
              { id: 'concepts', label: 'Konseptler', icon: Award },
              { id: 'chefs', label: 'Şefler & Puan', icon: ChefHat },
              { id: 'kitchen', label: 'Mutfak Scanner', icon: Utensils },
              { id: 'pantry', label: 'Kiler', icon: Package },
              { id: 'shopping', label: 'Alışveriş', icon: ShoppingBag },
              { id: 'diet', label: 'Diyet', icon: Activity },
              { id: 'profile', label: 'Profil', icon: UserIcon }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    activeTab === tab.id ? 'bg-chef-50 text-chef-700 font-bold' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center space-x-3">
             <button
               onClick={() => setShowCreatePostModal(true)}
               className="bg-chef-600 hover:bg-chef-700 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-1.5"
             >
               <Plus className="w-4 h-4" /> Paylaş
             </button>

             <button 
                onClick={handleLogout}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors border border-transparent hover:border-red-100"
                title="Çıkış Yap"
             >
                <LogOut className="w-5 h-5" />
             </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-4 md:p-8">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {activeTab === 'social' && <SocialFeed currentUser={user} onOpenCreatePost={() => setShowCreatePostModal(true)} />}
          {activeTab === 'explore' && <ExploreShorts currentUser={user} />}
          {activeTab === 'concepts' && <ConceptsView currentUser={user} />}
          {activeTab === 'chefs' && <ChefNetworkView currentUser={user} />}
          {activeTab === 'pantry' && <PantryView currentUser={user} />}
          {activeTab === 'shopping' && <ShoppingListView currentUser={user} />}
          {activeTab === 'profile' && <ProfileView currentUser={user} onLogout={handleLogout} />}
          {activeTab === 'diet' && (
              <DietPlanner 
                pantryItems={pantryItems} 
                onPantryUpdate={handleManualPantryUpdate} 
              />
          )}

          {activeTab === 'kitchen' && (
            <>
                {showFavorites ? (
                    <div className="animate-fade-in space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                                <Heart className="w-6 h-6 mr-3 text-red-500 fill-current" />
                                Favori Tariflerim
                            </h2>
                            <button onClick={() => setShowFavorites(false)} className="text-sm text-gray-500 hover:text-chef-600 underline">Taramaya Dön</button>
                        </div>
                        {favorites.length === 0 ? (
                            <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
                                <Heart className="w-10 h-10 text-red-300 mx-auto mb-6" />
                                <h3 className="text-xl font-semibold text-gray-800 mb-2">Listeniz Boş</h3>
                                <p className="text-gray-500 mb-6 max-w-sm mx-auto">Henüz favori tarifiniz yok.</p>
                                <button onClick={() => setShowFavorites(false)} className="px-6 py-3 bg-chef-600 text-white rounded-xl hover:bg-chef-700">Tarif Keşfet</button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {favorites.map((recipe, index) => (
                                    <RecipeCard key={`fav-${index}`} recipe={recipe} isFavorite={true} onToggleFavorite={() => toggleFavorite(recipe)}/>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <>
                    {!response && !loading && (
                        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-6 animate-fade-in">
                        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 max-w-md w-full relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-chef-400 to-chef-600"></div>
                            <div className="w-20 h-20 bg-chef-100 text-chef-600 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                            <Camera className="w-10 h-10" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">Buzdolabı & Fiş Analizi</h2>
                            <p className="text-gray-500 mb-8 leading-relaxed text-sm">
                            Buzdolabının fotoğrafını çek veya malzemeleri manuel ekle.
                            </p>
                            
                            <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*" className="hidden" />
                            
                            <div className="space-y-3">
                                <button 
                                onClick={triggerUpload}
                                className="w-full py-3.5 bg-chef-600 hover:bg-chef-700 text-white rounded-xl font-bold shadow-lg shadow-chef-200 transition-all transform hover:-translate-y-1 flex items-center justify-center space-x-2"
                                >
                                <Upload className="w-5 h-5" />
                                <span>Fotoğraf Yükle</span>
                                </button>
                                
                                <button 
                                onClick={enableManualMode}
                                className="w-full py-3.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl font-bold transition-all flex items-center justify-center space-x-2"
                                >
                                <FileText className="w-5 h-5" />
                                <span>Manuel Giriş Yap</span>
                                </button>
                            </div>
                        </div>
                        </div>
                    )}

                    {loading && (
                        <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
                        <div className="relative w-24 h-24">
                            <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-chef-500 rounded-full border-t-transparent animate-spin"></div>
                            <Utensils className="absolute inset-0 m-auto text-chef-600 w-8 h-8 animate-pulse" />
                        </div>
                        <p className="text-lg font-medium text-gray-600 animate-pulse">Analiz yapılıyor...</p>
                        </div>
                    )}

                    {response && (
                        <div className="animate-fade-in-up space-y-8">
                        
                        {response.image_type === 'error' && (
                            <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-r-xl shadow-sm">
                                <h3 className="font-bold text-red-800">Analiz Hatası</h3>
                                <p className="text-red-700 mt-1">{response.error_message}</p>
                            </div>
                        )}

                        {response.image_type === 'fridge' && (
                            <>
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                <div className="mb-6">
                                    <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
                                        <Utensils className="w-5 h-5 mr-2 text-chef-500" />
                                        Mutfak Envanteri
                                    </h2>
                                    <div className="flex flex-wrap gap-2">
                                        {response.detected_items?.map((item, idx) => (
                                            <span key={idx} className="bg-green-100 text-green-800 px-3 py-1.5 rounded-lg text-sm font-bold border border-green-200 flex items-center">
                                                <Check className="w-3 h-3 mr-1" />
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="border-t border-gray-100 pt-5">
                                    <FoodRecognition 
                                        items={pantryItems} 
                                        onItemsChange={handleManualPantryUpdate} 
                                        title="Manuel Malzeme Ekle"
                                        placeholder="Örn: Un, Şeker, Tuz..."
                                    />
                                </div>

                                {response.waste_alert && (
                                    <div className="mt-4 bg-yellow-50 text-yellow-800 p-4 rounded-xl flex items-start text-sm border border-yellow-100 animate-slide-in">
                                        <AlertTriangle className="w-5 h-5 mr-3 flex-shrink-0 text-yellow-600" />
                                        {response.waste_alert}
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {activeRecipes.length > 0 ? (
                                    activeRecipes.map((recipe, index) => {
                                        const isFav = favorites.some(f => f.name === recipe.name);
                                        return <RecipeCard key={`${recipe.name}-${index}`} recipe={recipe} isFavorite={isFav} onToggleFavorite={() => toggleFavorite(recipe)}/>;
                                    })
                                ) : (
                                    <div className="col-span-full py-12 text-center text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
                                        <Utensils className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                        <p>Bu malzemelerle eşleşen tarif bulunamadı.</p>
                                    </div>
                                )}
                            </div>
                            </>
                        )}

                        {response.image_type === 'receipt' && response.receipt_data && (
                            <div className="flex justify-center">
                            <div className="w-full max-w-lg">
                                <ReceiptView data={response.receipt_data} />
                            </div>
                            </div>
                        )}
                        </div>
                    )}
                    </>
                )}
            </>
          )}

        </div>
      </main>

      {/* MOBILE Bottom Navigation Footer */}
      <div className="lg:hidden fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 z-50 px-4 py-2">
        <div className="flex justify-around items-center">
            {[
              { id: 'social', label: 'Ana Sayfa', icon: Home },
              { id: 'explore', label: 'Keşfet', icon: Compass },
              { id: 'concepts', label: 'Konsept', icon: Award },
              { id: 'chefs', label: 'Şefler', icon: ChefHat },
              { id: 'kitchen', label: 'Mutfak', icon: Utensils },
              { id: 'pantry', label: 'Kiler', icon: Package },
              { id: 'profile', label: 'Profil', icon: UserIcon }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex flex-col items-center p-1.5 rounded-xl transition-colors ${
                    activeTab === tab.id ? 'text-chef-600 font-bold' : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <Icon className="w-5 h-5 mb-0.5" />
                  <span className="text-[10px]">{tab.label}</span>
                </button>
              );
            })}
        </div>
      </div>

      {/* Create Post Modal */}
      {showCreatePostModal && (
        <CreatePostModal 
          currentUser={user} 
          onClose={() => setShowCreatePostModal(false)} 
          onPostCreated={() => {
            setShowCreatePostModal(false);
            setActiveTab('social');
          }} 
        />
      )}

      {/* DESKTOP Signature Footer */}
      <footer className="hidden md:flex flex-col items-center justify-center py-10 mt-12 bg-[#0f172a] w-full">
         <div className="group cursor-default transition-transform duration-300 hover:scale-110">
            <p className="text-[#f59e0b] text-[10px] tracking-[0.4em] font-bold text-center mb-1 font-sans opacity-80 group-hover:opacity-100 transition-opacity">FOUNDER ARCHITECT</p>
            <h3 className="text-5xl font-signature text-white text-center transition-all duration-300 group-hover:drop-shadow-[0_0_15px_rgba(255,255,255,0.6)]">
                Emirhan İşlek
            </h3>
         </div>
         <p className="text-gray-600 text-[10px] mt-6">&copy; {new Date().getFullYear()} Akıllı Mutfak</p>
      </footer>
    </div>
  );
};

export default App;
