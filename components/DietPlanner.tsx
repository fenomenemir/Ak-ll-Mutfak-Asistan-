import React, { useState, useEffect } from 'react';
import { 
  Activity, Scale, Ruler, User as UserIcon, 
  ChevronRight, Zap, Flame, Target, 
  RotateCcw, Droplet, Info, Plus, X, Check, AlertCircle, ShoppingBag, AlertTriangle,
  Sparkles, Utensils, Carrot, Wheat, Bean
} from 'lucide-react';
import { UserProfile, DietPlan } from '../types';
import FoodRecognition from './FoodRecognition';

interface DietPlannerProps {
    pantryItems?: string[];
    onPantryUpdate?: (items: string[]) => void;
}

const DietPlanner: React.FC<DietPlannerProps> = ({ pantryItems = [], onPantryUpdate }) => {
  const [step, setStep] = useState<'form' | 'result'>('form');
  const [isCalculating, setIsCalculating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form State
  const [profile, setProfile] = useState<UserProfile>({
    age: 30,
    height: 175,
    weight: 75,
    gender: 'female',
    activity: 'moderate',
    goal: 'lose'
  });

  const [plans, setPlans] = useState<DietPlan[]>([]);
  const [bmi, setBmi] = useState<number>(0);
  const [bmiStatus, setBmiStatus] = useState<{label: string, color: string}>({ label: '', color: '' });
  const [waterNeed, setWaterNeed] = useState<number>(0);

  // LocalStorage'dan son veriyi çek
  useEffect(() => {
    const saved = localStorage.getItem('user_diet_profile');
    if (saved) {
        try {
            setProfile(JSON.parse(saved));
        } catch(e) {}
    }
  }, []);

  // Validasyon Fonksiyonu
  const validateInputs = (): boolean => {
      if (profile.age < 10 || profile.age > 100) {
          setError("Yaş değeri 10 ile 100 arasında olmalıdır.");
          return false;
      }
      if (profile.height < 100 || profile.height > 250) {
          setError("Boy değeri 100cm ile 250cm arasında olmalıdır.");
          return false;
      }
      if (profile.weight < 30 || profile.weight > 300) {
          setError("Kilo değeri 30kg ile 300kg arasında olmalıdır.");
          return false;
      }
      return true;
  };

  const calculateDiet = () => {
    setError(null);
    
    if (!validateInputs()) {
        return;
    }

    setIsCalculating(true);

    // İşlem hissiyatı vermek için kısa bir gecikme
    setTimeout(() => {
        // 1. BMI Hesaplama
        const heightM = profile.height / 100;
        const calculatedBmi = profile.weight / (heightM * heightM);
        setBmi(parseFloat(calculatedBmi.toFixed(1)));

        let status = { label: 'Normal', color: 'text-green-600 bg-green-100' };
        if (calculatedBmi < 18.5) status = { label: 'Zayıf', color: 'text-yellow-600 bg-yellow-100' };
        else if (calculatedBmi >= 25 && calculatedBmi < 30) status = { label: 'Fazla Kilolu', color: 'text-orange-600 bg-orange-100' };
        else if (calculatedBmi >= 30) status = { label: 'Obez', color: 'text-red-600 bg-red-100' };
        setBmiStatus(status);

        // 2. Su İhtiyacı (kg * 33ml)
        setWaterNeed(parseFloat((profile.weight * 0.033).toFixed(1)));

        // 3. BMR Hesaplama (Mifflin-St Jeor)
        let bmr = (10 * profile.weight) + (6.25 * profile.height) - (5 * profile.age);
        if (profile.gender === 'male') {
            bmr += 5;
        } else {
            bmr -= 161;
        }

        // 4. TDEE Hesaplama
        const multipliers: Record<string, number> = {
            'sedentary': 1.2,
            'light': 1.375,
            'moderate': 1.55,
            'active': 1.725,
            'very_active': 1.9
        };
        const tdee = bmr * (multipliers[profile.activity] || 1.2);

        // 5. Hedef Kalori
        let targetCalories = tdee;
        if (profile.goal === 'lose') targetCalories -= 500;
        if (profile.goal === 'gain') targetCalories += 500;

        if (targetCalories < 1200) targetCalories = 1200;

        // 6. Plan Oluşturma
        const generatedPlans: DietPlan[] = [
            {
                name: "Akdeniz Dengesi",
                description: "Kalp dostu, sebze ve sağlıklı yağ ağırlıklı.",
                totalCalories: Math.round(targetCalories),
                colorTheme: "bg-green-50 border-green-200 text-green-800",
                macros: {
                    protein: Math.round((targetCalories * 0.20) / 4),
                    fats: Math.round((targetCalories * 0.35) / 9),
                    carbs: Math.round((targetCalories * 0.45) / 4)
                },
                recommended_foods: ["Zeytinyağı", "Balık", "Tam Tahıllar", "Baklagiller", "Ceviz", "Domates", "Peynir"]
            },
            {
                name: "Yüksek Protein (Fit)",
                description: "Kas gelişimi ve yağ yakımı için ideal.",
                totalCalories: Math.round(targetCalories),
                colorTheme: "bg-blue-50 border-blue-200 text-blue-800",
                macros: {
                    protein: Math.round((targetCalories * 0.40) / 4),
                    fats: Math.round((targetCalories * 0.30) / 9),
                    carbs: Math.round((targetCalories * 0.30) / 4)
                },
                recommended_foods: ["Tavuk Göğsü", "Yumurta", "Lor Peyniri", "Kinoa", "Badem", "Hindi", "Yoğurt"]
            },
            {
                name: "Düşük Karbonhidrat",
                description: "Hızlı ödem atmak ve kan şekerini dengelemek için.",
                totalCalories: Math.round(targetCalories),
                colorTheme: "bg-rose-50 border-rose-200 text-rose-800",
                macros: {
                    protein: Math.round((targetCalories * 0.30) / 4),
                    fats: Math.round((targetCalories * 0.50) / 9),
                    carbs: Math.round((targetCalories * 0.20) / 4)
                },
                recommended_foods: ["Avokado", "Et/Balık", "Yeşil Sebzeler", "Tereyağı", "Zeytin", "Fındık", "Kabak"]
            }
        ];

        setPlans(generatedPlans);
        setStep('result');
        localStorage.setItem('user_diet_profile', JSON.stringify(profile));
        setIsCalculating(false);
    }, 800);
  };

  const handleInputChange = (field: keyof UserProfile, value: any) => {
    setProfile(prev => ({ ...prev, [field]: value }));
    if(error) setError(null); // Clear error on change
  };

  const checkIngredientStatus = (ingredient: string): boolean => {
      const lowerIng = ingredient.toLowerCase();
      return pantryItems.some(pantryItem => {
          const lowerPantry = pantryItem.toLowerCase();
          return lowerPantry.includes(lowerIng) || lowerIng.includes(lowerPantry);
      });
  };

  const handlePantryUpdate = (newItems: string[]) => {
      if(onPantryUpdate) onPantryUpdate(newItems);
  };

  // --- FORM VIEW ---
  if (step === 'form') {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden animate-fade-in-up">
        <div className="bg-chef-600 p-6 text-white text-center relative overflow-hidden">
            <Activity className="w-12 h-12 mx-auto mb-2 opacity-90" />
            <h2 className="text-2xl font-bold">Vücut Analizi & Diyet</h2>
            <p className="text-chef-100 text-sm">Size özel beslenme programı oluşturalım.</p>
        </div>

        <div className="p-8 space-y-6">
            
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center animate-wiggle">
                    <AlertTriangle className="w-5 h-5 mr-2" />
                    {error}
                </div>
            )}

            {/* Cinsiyet */}
            <div className="grid grid-cols-2 gap-4">
                <button 
                    onClick={() => handleInputChange('gender', 'female')}
                    className={`p-4 rounded-xl border-2 flex flex-col items-center transition-all ${profile.gender === 'female' ? 'border-chef-500 bg-chef-50 text-chef-700' : 'border-gray-100 text-gray-400 hover:border-chef-200'}`}
                >
                    <span className="text-2xl mb-1">👩</span>
                    <span className="font-bold text-sm">Kadın</span>
                </button>
                <button 
                    onClick={() => handleInputChange('gender', 'male')}
                    className={`p-4 rounded-xl border-2 flex flex-col items-center transition-all ${profile.gender === 'male' ? 'border-chef-500 bg-chef-50 text-chef-700' : 'border-gray-100 text-gray-400 hover:border-chef-200'}`}
                >
                    <span className="text-2xl mb-1">👨</span>
                    <span className="font-bold text-sm">Erkek</span>
                </button>
            </div>

            {/* Fiziksel Ölçüler */}
            <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase flex items-center"><UserIcon className="w-3 h-3 mr-1"/> Yaş</label>
                    <input 
                        type="number" 
                        min="10" max="100"
                        value={profile.age} 
                        onChange={(e) => handleInputChange('age', Number(e.target.value))}
                        className="w-full p-3 rounded-xl border border-gray-200 focus:border-chef-500 outline-none font-bold text-center text-lg"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase flex items-center"><Ruler className="w-3 h-3 mr-1"/> Boy (cm)</label>
                    <input 
                        type="number" 
                        min="100" max="250"
                        value={profile.height} 
                        onChange={(e) => handleInputChange('height', Number(e.target.value))}
                        className="w-full p-3 rounded-xl border border-gray-200 focus:border-chef-500 outline-none font-bold text-center text-lg"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase flex items-center"><Scale className="w-3 h-3 mr-1"/> Kilo (kg)</label>
                    <input 
                        type="number" 
                        min="30" max="300"
                        value={profile.weight} 
                        onChange={(e) => handleInputChange('weight', Number(e.target.value))}
                        className="w-full p-3 rounded-xl border border-gray-200 focus:border-chef-500 outline-none font-bold text-center text-lg"
                    />
                </div>
            </div>

            {/* Aktivite Seviyesi */}
            <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase flex items-center"><Zap className="w-3 h-3 mr-1"/> Aktivite Düzeyi</label>
                <select 
                    value={profile.activity}
                    onChange={(e) => handleInputChange('activity', e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 focus:border-chef-500 outline-none bg-white font-medium text-gray-700"
                >
                    <option value="sedentary">Hareketsiz (Masa başı iş)</option>
                    <option value="light">Az Hareketli (Haftada 1-3 gün spor)</option>
                    <option value="moderate">Orta Hareketli (Haftada 3-5 gün spor)</option>
                    <option value="active">Çok Hareketli (Haftada 6-7 gün spor)</option>
                    <option value="very_active">Profesyonel / Ağır İş</option>
                </select>
            </div>

            {/* Hedef */}
            <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase flex items-center"><Target className="w-3 h-3 mr-1"/> Hedefiniz</label>
                <div className="flex bg-gray-100 p-1 rounded-xl">
                    <button 
                        onClick={() => handleInputChange('goal', 'lose')}
                        className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${profile.goal === 'lose' ? 'bg-white text-chef-600 shadow-sm' : 'text-gray-400'}`}
                    >
                        Kilo Ver
                    </button>
                    <button 
                        onClick={() => handleInputChange('goal', 'maintain')}
                        className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${profile.goal === 'maintain' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}
                    >
                        Koru
                    </button>
                    <button 
                        onClick={() => handleInputChange('goal', 'gain')}
                        className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${profile.goal === 'gain' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-400'}`}
                    >
                        Kilo Al
                    </button>
                </div>
            </div>

            <button 
                onClick={calculateDiet}
                disabled={isCalculating}
                className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-black transition-all active:scale-95 flex items-center justify-center shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
            >
                {isCalculating ? (
                    <span className="animate-pulse">Hesaplanıyor...</span>
                ) : (
                    <>Hesapla ve Plan Oluştur <ChevronRight className="w-5 h-5 ml-2" /></>
                )}
            </button>
        </div>
      </div>
    );
  }

  // --- RESULTS VIEW ---
  return (
    <div className="space-y-6 animate-fade-in-up">
        {/* Header Summary */}
        <div className="bg-white rounded-3xl shadow-md border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row items-center justify-between">
                <div className="flex items-center mb-4 md:mb-0">
                    <div className="w-12 h-12 bg-chef-100 text-chef-600 rounded-full flex items-center justify-center mr-4">
                        <Flame className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-800">Günlük Enerji İhtiyacı</h3>
                        <p className="text-gray-500 text-sm">
                            Hedef: <span className="font-semibold text-gray-700">
                                {profile.goal === 'lose' ? 'Kilo Vermek' : profile.goal === 'gain' ? 'Kilo Almak' : 'Formu Korumak'}
                            </span>
                        </p>
                    </div>
                </div>
                <div className="text-center md:text-right">
                    <span className="block text-3xl font-extrabold text-chef-600">{plans[0].totalCalories} kcal</span>
                    <button 
                        onClick={() => setStep('form')} 
                        className="text-xs text-gray-400 hover:text-chef-600 underline flex items-center justify-center md:justify-end mt-1"
                    >
                        <RotateCcw className="w-3 h-3 mr-1" /> Bilgileri Düzenle
                    </button>
                </div>
            </div>

            {/* Extra Stats */}
            <div className="grid grid-cols-2 divide-x divide-gray-100 bg-gray-50/50">
                <div className="p-4 flex flex-col items-center justify-center text-center">
                    <span className="text-xs font-bold text-gray-400 uppercase mb-1">Vücut Kitle İndeksi (BMI)</span>
                    <div className="flex items-center space-x-2">
                        <span className="text-xl font-bold text-gray-800">{bmi}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${bmiStatus.color}`}>
                            {bmiStatus.label}
                        </span>
                    </div>
                </div>
                <div className="p-4 flex flex-col items-center justify-center text-center">
                    <span className="text-xs font-bold text-gray-400 uppercase mb-1">Günlük Su İhtiyacı</span>
                    <div className="flex items-center text-blue-600">
                        <Droplet className="w-5 h-5 mr-1 fill-current" />
                        <span className="text-xl font-bold">{waterNeed} L</span>
                    </div>
                </div>
            </div>
        </div>

        {/* --- MANUAL PANTRY SECTION WITH NEW COMPONENT --- */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 flex items-center mb-4">
                <ShoppingBag className="w-5 h-5 mr-2 text-chef-500" />
                Kiler Envanterim
            </h3>
            <p className="text-sm text-gray-500 mb-6">
                Evde olan malzemelerinizi buraya ekleyin, diyet programınızda eksikleri size söyleyelim.
            </p>
            
            <FoodRecognition 
                items={pantryItems} 
                onItemsChange={handlePantryUpdate} 
                title="Malzeme Ekle"
                placeholder="Örn: Yulaf, Avokado, Yumurta..."
            />
        </div>

        <h3 className="text-xl font-bold text-gray-800 px-2 mt-8">Size Özel Beslenme Programları</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan, idx) => (
                <div key={idx} className={`relative bg-white rounded-2xl shadow-lg border-t-4 overflow-hidden hover:-translate-y-2 transition-transform duration-300 flex flex-col ${plan.colorTheme.replace('bg-', 'border-').split(' ')[1]}`}>
                    <div className={`p-4 ${plan.colorTheme} bg-opacity-20`}>
                        <h4 className="text-lg font-bold">{plan.name}</h4>
                        <p className="text-xs opacity-80 mt-1 h-8">{plan.description}</p>
                    </div>
                    
                    <div className="p-6 space-y-4 flex-grow">
                        {/* Macros Chart */}
                        <div className="flex items-end justify-center space-x-3 h-24 pb-2 border-b border-gray-100">
                            <div className="flex flex-col items-center w-1/3 group">
                                <span className="text-xs text-gray-400 mb-1">Karb.</span>
                                <div className="w-full bg-orange-100 rounded-t-lg relative overflow-hidden" style={{height: `${(plan.macros.carbs / 300) * 100}%`, maxHeight: '100%'}}>
                                    <div className="absolute bottom-0 w-full bg-orange-400 h-full opacity-80"></div>
                                </div>
                                <span className="text-sm font-bold text-gray-700 mt-1">{plan.macros.carbs}g</span>
                            </div>
                            <div className="flex flex-col items-center w-1/3">
                                <span className="text-xs text-gray-400 mb-1">Protein</span>
                                <div className="w-full bg-blue-100 rounded-t-lg relative overflow-hidden" style={{height: `${(plan.macros.protein / 300) * 100}%`, maxHeight: '100%'}}>
                                    <div className="absolute bottom-0 w-full bg-blue-500 h-full opacity-80"></div>
                                </div>
                                <span className="text-sm font-bold text-gray-700 mt-1">{plan.macros.protein}g</span>
                            </div>
                            <div className="flex flex-col items-center w-1/3">
                                <span className="text-xs text-gray-400 mb-1">Yağ</span>
                                <div className="w-full bg-yellow-100 rounded-t-lg relative overflow-hidden" style={{height: `${(plan.macros.fats / 150) * 100}%`, maxHeight: '100%'}}>
                                    <div className="absolute bottom-0 w-full bg-yellow-400 h-full opacity-80"></div>
                                </div>
                                <span className="text-sm font-bold text-gray-700 mt-1">{plan.macros.fats}g</span>
                            </div>
                        </div>

                        {/* Food Recommendations */}
                        <div>
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Önerilen Besinler</span>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {plan.recommended_foods.map((food, i) => {
                                    const inStock = checkIngredientStatus(food);
                                    return (
                                        <span 
                                            key={i} 
                                            className={`px-2.5 py-1.5 text-xs rounded-lg border flex items-center transition-all duration-200 ${
                                                inStock 
                                                ? 'bg-green-50 text-green-700 border-green-200 shadow-sm' 
                                                : 'bg-red-50 text-red-700 border-red-200 shadow-sm'
                                            }`}
                                        >
                                            <span className="truncate max-w-[80px] sm:max-w-none">{food}</span>
                                            {inStock ? (
                                                <Check className="w-3.5 h-3.5 ml-1.5 flex-shrink-0" />
                                            ) : (
                                                <AlertCircle className="w-3.5 h-3.5 ml-1.5 flex-shrink-0 animate-pulse" />
                                            )}
                                        </span>
                                    );
                                })}
                            </div>
                            <p className="text-[10px] text-gray-400 mt-2 text-right italic">
                                *Kırmızı işaretliler kilerinizde eksik görünüyor.
                            </p>
                        </div>
                    </div>
                </div>
            ))}
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 text-blue-800 p-4 rounded-xl text-sm flex items-start border border-blue-100">
            <Info className="w-5 h-5 mr-3 flex-shrink-0" />
            <p className="opacity-90">
                Bu değerler <strong>Mifflin-St Jeor</strong> formülü ve aktivite çarpanları kullanılarak hesaplanmıştır. 
                Herhangi bir diyet programına başlamadan önce doktorunuza veya uzman bir diyetisyene danışmanız önerilir.
            </p>
        </div>
    </div>
  );
};

export default DietPlanner;