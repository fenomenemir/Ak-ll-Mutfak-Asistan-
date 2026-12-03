import React, { useState } from 'react';
import { Recipe } from '../types';
import { 
  ChefHat, Flame, ShoppingBasket, Heart, 
  Milk, Carrot, Beef, Wheat, Droplet, Fish, Drumstick, Leaf, Utensils,
  Egg, Apple, Bean, Candy, Coffee, Wine, Salad, Cherry, Nut, Sparkles,
  Cookie, Soup, Citrus, Sandwich, Croissant, Eye, ChevronUp, ChevronDown
} from 'lucide-react';

interface RecipeCardProps {
  recipe: Recipe;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, isFavorite = false, onToggleFavorite }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Determine color theme based on recipe type
  const isDessert = recipe.type.toLowerCase().includes('tatlı');
  const isSnack = recipe.type.toLowerCase().includes('atıştırmalık');
  
  let headerColor = "from-orange-500 to-red-600";
  let badgeColor = "bg-orange-100 text-orange-700";
  
  if (isDessert) {
    headerColor = "from-pink-500 to-rose-600";
    badgeColor = "bg-pink-100 text-pink-700";
  } else if (isSnack) {
    headerColor = "from-amber-400 to-orange-500";
    badgeColor = "bg-amber-100 text-amber-800";
  }

  // Parse instructions into steps
  const steps = recipe.instructions
    .split('\n')
    .filter(step => step.trim().length > 0)
    .map(step => step.replace(/^(\d+[\.\)]|\*|\-)\s*/, '').trim());

  // Helper to determine ingredient icon and style
  const getIngredientDetails = (name: string) => {
    const lower = name.toLowerCase();
    
    // Default Style
    let icon = <Utensils className="w-3.5 h-3.5 mr-1.5 opacity-60" />;
    let colorClass = "bg-slate-100 text-slate-700 ring-1 ring-slate-200";

    // 1. Dairy & Cheese (Blue)
    if (lower.includes('süt') || lower.includes('peynir') || lower.includes('yoğurt') || lower.includes('krema') || lower.includes('tereyağ') || lower.includes('kaymak') || lower.includes('ayran')) {
        icon = <Milk className="w-3.5 h-3.5 mr-1.5" />;
        colorClass = "bg-blue-50 text-blue-700 ring-1 ring-blue-200";
    }
    // 2. Eggs (Yellow)
    else if (lower.includes('yumurta')) {
        icon = <Egg className="w-3.5 h-3.5 mr-1.5" />;
        colorClass = "bg-yellow-50 text-yellow-700 ring-1 ring-yellow-200";
    }
    // 3. Meat (Red)
    else if (lower.includes('et') || lower.includes('kıyma') || lower.includes('sucuk') || lower.includes('salam') || lower.includes('pastırma') || lower.includes('sosis') || lower.includes('bonfile') || lower.includes('köfte')) {
        icon = <Beef className="w-3.5 h-3.5 mr-1.5" />;
        colorClass = "bg-red-50 text-red-700 ring-1 ring-red-200";
    }
    // 4. Poultry (Orange)
    else if (lower.includes('tavuk') || lower.includes('hindi') || lower.includes('kanat') || lower.includes('göğüs')) {
        icon = <Drumstick className="w-3.5 h-3.5 mr-1.5" />;
        colorClass = "bg-orange-50 text-orange-700 ring-1 ring-orange-200";
    }
    // 5. Seafood (Indigo)
    else if (lower.includes('balık') || lower.includes('ton') || lower.includes('hamsi') || lower.includes('karides') || lower.includes('somon') || lower.includes('levrek')) {
        icon = <Fish className="w-3.5 h-3.5 mr-1.5" />;
        colorClass = "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200";
    }
    // 6. Grains & Bakery (Amber/Wheat)
    else if (lower.includes('un') || lower.includes('ekmek') || lower.includes('pirinç') || lower.includes('makarna') || lower.includes('bulgur') || lower.includes('yulaf') || lower.includes('hamur') || lower.includes('bisküvi') || lower.includes('galeta') || lower.includes('bazlama')) {
        icon = lower.includes('ekmek') || lower.includes('sandviç') ? <Sandwich className="w-3.5 h-3.5 mr-1.5" /> : 
               lower.includes('bisküvi') || lower.includes('hamur') ? <Croissant className="w-3.5 h-3.5 mr-1.5" /> :
               <Wheat className="w-3.5 h-3.5 mr-1.5" />;
        colorClass = "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
    }
    // 7. Legumes (Stone/Brown)
    else if (lower.includes('nohut') || lower.includes('fasulye') || lower.includes('mercimek') || lower.includes('bezelye') || lower.includes('bakla')) {
        icon = <Bean className="w-3.5 h-3.5 mr-1.5" />;
        colorClass = "bg-stone-100 text-stone-700 ring-1 ring-stone-200";
    }
    // 8. Oils & Sauces (Teal)
    else if (lower.includes('yağ') || lower.includes('sirke') || lower.includes('sos') || lower.includes('salça') || lower.includes('mayonez') || lower.includes('ketçap') || lower.includes('hardal')) {
        icon = <Droplet className="w-3.5 h-3.5 mr-1.5" />;
        colorClass = "bg-teal-50 text-teal-700 ring-1 ring-teal-200";
    }
    // 9. Fruits (Rose/Pink)
    else if (lower.includes('muz') || lower.includes('elma') || lower.includes('çilek') || lower.includes('portakal') || lower.includes('limon') || lower.includes('üzüm') || lower.includes('kiraz') || lower.includes('vişne') || lower.includes('armut') || lower.includes('mandalina')) {
        icon = lower.includes('limon') || lower.includes('portakal') || lower.includes('mandalina') ? <Citrus className="w-3.5 h-3.5 mr-1.5" /> : 
               lower.includes('kiraz') || lower.includes('vişne') ? <Cherry className="w-3.5 h-3.5 mr-1.5" /> : 
               <Apple className="w-3.5 h-3.5 mr-1.5" />;
        colorClass = "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
    }
    // 10. Herbs & Greens (Emerald)
    else if (lower.includes('maydanoz') || lower.includes('dereotu') || lower.includes('nane') || lower.includes('kekik') || lower.includes('marul') || lower.includes('ıspanak') || lower.includes('fesleğen') || lower.includes('roka') || lower.includes('biberiye') || lower.includes('pazı')) {
        icon = <Leaf className="w-3.5 h-3.5 mr-1.5" />;
        colorClass = "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    }
    // 11. Sweets (Fuchsia)
    else if (lower.includes('şeker') || lower.includes('bal') || lower.includes('çikolata') || lower.includes('kakao') || lower.includes('vanilya') || lower.includes('reçel') || lower.includes('pudra') || lower.includes('krema')) {
        icon = <Cookie className="w-3.5 h-3.5 mr-1.5" />;
        colorClass = "bg-fuchsia-50 text-fuchsia-700 ring-1 ring-fuchsia-200";
    }
    // 12. Spices & Seasonings (Violet)
    else if (lower.includes('tuz') || lower.includes('baharat') || lower.includes('karabiber') || lower.includes('pul biber') || lower.includes('kimyon') || lower.includes('tarçın') || lower.includes('susam')) {
        icon = <Sparkles className="w-3.5 h-3.5 mr-1.5" />;
        colorClass = "bg-violet-50 text-violet-700 ring-1 ring-violet-200";
    }
    // 13. Nuts (Orange/Brown)
    else if (lower.includes('ceviz') || lower.includes('fındık') || lower.includes('fıstık') || lower.includes('badem') || lower.includes('kaju')) {
        icon = <Nut className="w-3.5 h-3.5 mr-1.5" />;
        colorClass = "bg-orange-50 text-orange-800 ring-1 ring-orange-200";
    }
    // 14. Liquids/Soup (Cyan)
    else if (lower.includes('su') || lower.includes('et suyu') || lower.includes('tavuk suyu')) {
        icon = <Soup className="w-3.5 h-3.5 mr-1.5" />;
        colorClass = "bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200";
    }
    // 15. Vegetables (Green) - General + Aromatics
    else if (lower.includes('domates') || lower.includes('biber') || lower.includes('havuç') || lower.includes('patates') || lower.includes('mantar') || lower.includes('soğan') || lower.includes('sarımsak') || lower.includes('kabak') || lower.includes('patlıcan') || lower.includes('brokoli') || lower.includes('karnabahar')) {
        // Aromatics specific style
        if (lower.includes('soğan') || lower.includes('sarımsak')) {
             icon = <Salad className="w-3.5 h-3.5 mr-1.5" />;
             colorClass = "bg-lime-50 text-lime-700 ring-1 ring-lime-200";
        } else {
             icon = lower.includes('havuç') ? <Carrot className="w-3.5 h-3.5 mr-1.5" /> : <Salad className="w-3.5 h-3.5 mr-1.5" />;
             colorClass = "bg-green-50 text-green-700 ring-1 ring-green-200";
        }
    }

    return { icon, colorClass };
  };

  return (
    <div className={`group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 overflow-hidden flex flex-col h-full border ${isFavorite ? 'border-red-400 ring-2 ring-red-50' : 'border-gray-100'}`}>
      
      {/* Visual Badge for Favorites */}
      {isFavorite && (
          <div className="absolute top-0 left-0 z-40 bg-red-600 text-white text-[10px] font-bold px-3 py-1 rounded-br-xl shadow-md flex items-center animate-fade-in-up">
              <Heart className="w-3 h-3 mr-1 fill-current" />
              FAVORİ
          </div>
      )}

      {/* Header Banner */}
      <div className={`h-24 bg-gradient-to-r ${headerColor} p-4 relative overflow-hidden`}>
        <div className="absolute top-0 right-0 p-4 opacity-10 transform rotate-12 scale-150">
           <ChefHat className="w-24 h-24 text-white" />
        </div>
        
        {/* Favorite Button */}
        <button 
            onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite?.();
            }}
            className={`absolute top-3 right-3 z-30 p-2.5 rounded-full backdrop-blur-md transition-all duration-300 shadow-sm flex items-center justify-center ${
                isFavorite 
                ? 'bg-white text-red-500 shadow-md scale-110' 
                : 'bg-white/20 text-white hover:bg-white/30 hover:scale-105'
            }`}
            title={isFavorite ? "Favorilerden Çıkar" : "Favorilere Ekle"}
        >
            <Heart 
                className={`w-5 h-5 transition-all duration-300 ${isFavorite ? 'fill-current' : ''}`} 
            />
        </button>

        <div className="relative z-10 flex justify-between items-start pr-12">
          <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full shadow-sm ${badgeColor} backdrop-blur-sm bg-opacity-90`}>
            {recipe.type}
          </span>
          <div className="flex items-center text-white bg-black/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold border border-white/20">
            <Flame className="w-3.5 h-3.5 mr-1 text-orange-200" />
            {recipe.caloris}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 pt-2 flex-grow flex flex-col relative">
        <h3 className="text-xl font-extrabold text-gray-800 mb-4 group-hover:text-chef-600 transition-colors line-clamp-2">
            {recipe.name}
        </h3>
        
        <div className="space-y-6 flex-grow">
          {/* Ingredients Section */}
          <div>
            <h4 className="flex items-center text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
              <ShoppingBasket className="w-4 h-4 mr-2" />
              Malzemeler
            </h4>
            <div className="flex flex-wrap gap-2">
              {/* Used Ingredients - Colorful */}
              {recipe.ingredients_used.map((ing, idx) => {
                const { icon, colorClass } = getIngredientDetails(ing);
                return (
                    <span key={`used-${idx}`} className={`inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors hover:scale-105 ${colorClass}`}>
                      {icon}
                      {ing}
                    </span>
                );
              })}
              
              {/* Missing Ingredients - Always Red/Warning Style but with their Icon */}
              {recipe.missing_ingredients.map((ing, idx) => {
                const { icon } = getIngredientDetails(ing);
                return (
                    <span key={`missing-${idx}`} className="inline-flex items-center px-2.5 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-medium ring-1 ring-red-100 transition-colors hover:bg-red-100 animate-pulse grayscale-[0.3]">
                      {icon}
                      {ing} (Eksik)
                    </span>
                );
              })}
            </div>
          </div>

          {/* Instructions Section (Collapsible) */}
          {isExpanded && (
            <div className="bg-gray-50 rounded-xl p-4 border-l-4 border-chef-400 relative animate-fade-in-up">
              <div className="absolute top-4 right-4 opacity-5">
                  <ChefHat className="w-8 h-8" />
              </div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Hazırlanışı</h4>
              <ul className="space-y-3">
                {steps.map((step, idx) => (
                  <li 
                    key={idx} 
                    className="flex items-start text-gray-600 text-sm leading-relaxed font-medium"
                  >
                    <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-white border border-chef-200 rounded-full text-chef-600 text-[10px] font-bold mr-3 shadow-sm mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="mt-0.5">{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Floating Quick View Button */}
        <button
          onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
          }}
          className="absolute bottom-2 right-2 bg-white text-chef-600 border border-chef-100 hover:bg-chef-50 px-4 py-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0 z-20 flex items-center gap-2 text-xs font-bold"
        >
          {isExpanded ? (
              <>
                  <ChevronUp className="w-4 h-4" />
                  Gizle
              </>
          ) : (
              <>
                  <Eye className="w-4 h-4" />
                  Hızlı Gözat
              </>
          )}
        </button>
      </div>

      {/* Footer Action (Visual only) */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center text-xs text-gray-400 font-medium">
         <span>Mutfak Asistanı Önerisi</span>
         <span className="text-chef-600 hover:text-chef-700 transition-colors cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
            {isExpanded ? 'Kapat' : 'Detaylar'} &rarr;
         </span>
      </div>
    </div>
  );
};

export default RecipeCard;