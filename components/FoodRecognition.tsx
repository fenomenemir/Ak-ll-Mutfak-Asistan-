import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
    Search, Plus, X, Check, Droplet, Sparkles, Utensils, 
    Carrot, Wheat, ShoppingBag, Bean, Milk, Egg, Beef, 
    Drumstick, Fish, Leaf, Coffee, Sandwich, Cookie, Citrus
} from 'lucide-react';

// Ortak malzeme listesi ve ikon eşleştirmeleri
export const COMMON_PANTRY_ITEMS = [
    { name: "Sıvı Yağ", icon: <Droplet className="w-4 h-4" />, category: "Temel" },
    { name: "Zeytinyağı", icon: <Droplet className="w-4 h-4" />, category: "Temel" },
    { name: "Tuz", icon: <Sparkles className="w-4 h-4" />, category: "Baharat" },
    { name: "Karabiber", icon: <Sparkles className="w-4 h-4" />, category: "Baharat" },
    { name: "Salça", icon: <Utensils className="w-4 h-4" />, category: "Temel" },
    { name: "Soğan", icon: <Carrot className="w-4 h-4" />, category: "Sebze" },
    { name: "Sarımsak", icon: <Carrot className="w-4 h-4" />, category: "Sebze" },
    { name: "Pirinç", icon: <Wheat className="w-4 h-4" />, category: "Bakliyat" },
    { name: "Makarna", icon: <Wheat className="w-4 h-4" />, category: "Bakliyat" },
    { name: "Un", icon: <Wheat className="w-4 h-4" />, category: "Temel" },
    { name: "Şeker", icon: <ShoppingBag className="w-4 h-4" />, category: "Temel" },
    { name: "Patates", icon: <Carrot className="w-4 h-4" />, category: "Sebze" },
    { name: "Kuru Fasulye", icon: <Bean className="w-4 h-4" />, category: "Bakliyat" },
    { name: "Nohut", icon: <Bean className="w-4 h-4" />, category: "Bakliyat" },
    { name: "Mercimek", icon: <Bean className="w-4 h-4" />, category: "Bakliyat" },
    { name: "Süt", icon: <Milk className="w-4 h-4" />, category: "Süt Ürünü" },
    { name: "Yoğurt", icon: <Milk className="w-4 h-4" />, category: "Süt Ürünü" },
    { name: "Peynir", icon: <Milk className="w-4 h-4" />, category: "Süt Ürünü" },
    { name: "Yumurta", icon: <Egg className="w-4 h-4" />, category: "Protein" },
    { name: "Tavuk", icon: <Drumstick className="w-4 h-4" />, category: "Et" },
    { name: "Kıyma", icon: <Beef className="w-4 h-4" />, category: "Et" },
    { name: "Domates", icon: <Carrot className="w-4 h-4" />, category: "Sebze" },
    { name: "Biber", icon: <Carrot className="w-4 h-4" />, category: "Sebze" },
    { name: "Havuç", icon: <Carrot className="w-4 h-4" />, category: "Sebze" },
    { name: "Limon", icon: <Citrus className="w-4 h-4" />, category: "Meyve" },
    { name: "Ekmek", icon: <Sandwich className="w-4 h-4" />, category: "Unlu Mamül" },
    { name: "Tereyağı", icon: <Milk className="w-4 h-4" />, category: "Süt Ürünü" }
];

interface FoodRecognitionProps {
    items: string[];
    onItemsChange: (items: string[]) => void;
    placeholder?: string;
    title?: string;
}

const FoodRecognition: React.FC<FoodRecognitionProps> = ({ 
    items, 
    onItemsChange, 
    placeholder = "Malzeme adı yazın...",
    title = "Malzeme Ekle"
}) => {
    const [inputValue, setInputValue] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const suggestionsRef = useRef<HTMLDivElement>(null);

    // Dışarı tıklayınca önerileri kapat
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node) &&
                inputRef.current && !inputRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleAddItem = (itemName: string) => {
        const trimmed = itemName.trim();
        if (trimmed && !items.some(i => i.toLowerCase() === trimmed.toLowerCase())) {
            onItemsChange([...items, trimmed]);
        }
        setInputValue('');
        setShowSuggestions(false);
        inputRef.current?.focus();
    };

    const handleRemoveItem = (itemToRemove: string) => {
        onItemsChange(items.filter(i => i !== itemToRemove));
    };

    const toggleCommonItem = (itemName: string) => {
        const exists = items.some(i => i.toLowerCase() === itemName.toLowerCase());
        if (exists) {
            handleRemoveItem(itemName);
        } else {
            handleAddItem(itemName);
        }
    };

    // Filtrelenmiş Öneriler
    const filteredSuggestions = useMemo(() => {
        if (!inputValue.trim()) return [];
        const lowerInput = inputValue.toLowerCase();
        return COMMON_PANTRY_ITEMS.filter(item => 
            item.name.toLowerCase().includes(lowerInput) && 
            !items.some(i => i.toLowerCase() === item.name.toLowerCase())
        );
    }, [inputValue, items]);

    return (
        <div className="w-full space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center">
                    <Plus className="w-4 h-4 mr-2" />
                    {title}
                </h3>

                {/* Arama / Ekleme Inputu */}
                <div className="relative mb-6">
                    <div className="relative flex items-center">
                        <Search className="absolute left-3 w-5 h-5 text-gray-400" />
                        <input
                            ref={inputRef}
                            type="text"
                            value={inputValue}
                            onChange={(e) => {
                                setInputValue(e.target.value);
                                setShowSuggestions(true);
                            }}
                            onFocus={() => setShowSuggestions(true)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddItem(inputValue);
                                }
                            }}
                            placeholder={placeholder}
                            className="w-full pl-10 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-chef-500 focus:ring-2 focus:ring-chef-100 outline-none transition-all"
                        />
                        <button
                            onClick={() => handleAddItem(inputValue)}
                            disabled={!inputValue.trim()}
                            className="absolute right-2 p-1.5 bg-chef-600 text-white rounded-lg hover:bg-chef-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Otomatik Tamamlama Listesi */}
                    {showSuggestions && filteredSuggestions.length > 0 && (
                        <div 
                            ref={suggestionsRef}
                            className="absolute z-20 w-full mt-1 bg-white border border-gray-100 rounded-xl shadow-xl max-h-60 overflow-y-auto animate-fade-in-up"
                        >
                            {filteredSuggestions.map((item, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleAddItem(item.name)}
                                    className="w-full text-left px-4 py-3 hover:bg-chef-50 flex items-center transition-colors group"
                                >
                                    <span className="w-8 h-8 rounded-full bg-gray-100 text-chef-500 flex items-center justify-center mr-3 group-hover:bg-white group-hover:shadow-sm transition-all">
                                        {item.icon}
                                    </span>
                                    <div>
                                        <p className="font-medium text-gray-800">{item.name}</p>
                                        <p className="text-xs text-gray-400">{item.category}</p>
                                    </div>
                                    <Plus className="w-4 h-4 ml-auto text-gray-300 group-hover:text-chef-600" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Hızlı Ekleme Grid'i */}
                <div className="mb-2">
                    <p className="text-xs font-bold text-gray-400 mb-3">HIZLI SEÇİM</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                        {COMMON_PANTRY_ITEMS.slice(0, 12).map((item) => {
                            const isSelected = items.some(i => i.toLowerCase() === item.name.toLowerCase());
                            return (
                                <button
                                    key={item.name}
                                    onClick={() => toggleCommonItem(item.name)}
                                    className={`flex items-center justify-center px-3 py-2.5 rounded-xl border text-xs font-medium transition-all duration-200 ${
                                        isSelected 
                                        ? 'bg-chef-600 text-white border-chef-600 shadow-md ring-2 ring-chef-100' 
                                        : 'bg-white text-gray-600 border-gray-200 hover:border-chef-300 hover:text-chef-600 hover:bg-chef-50'
                                    }`}
                                >
                                    <span className={`mr-2 ${isSelected ? 'text-white' : 'text-chef-500'}`}>
                                        {React.cloneElement(item.icon, { className: 'w-3.5 h-3.5' })}
                                    </span>
                                    <span className="truncate">{item.name}</span>
                                    {isSelected && <Check className="w-3.5 h-3.5 ml-1.5 flex-shrink-0 animate-fade-in" />}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Eklenen Malzemeler Listesi */}
            {items.length > 0 && (
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                    <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center justify-between">
                        <span>Seçili Malzemeler ({items.length})</span>
                        <button 
                            onClick={() => onItemsChange([])}
                            className="text-xs text-red-500 hover:text-red-700 underline"
                        >
                            Tümünü Temizle
                        </button>
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        {items.map((item, idx) => {
                            // Find icon if exists in common list
                            const common = COMMON_PANTRY_ITEMS.find(c => c.name.toLowerCase() === item.toLowerCase());
                            return (
                                <span 
                                    key={idx} 
                                    className="inline-flex items-center px-3 py-1.5 rounded-lg bg-chef-50 text-chef-700 border border-chef-100 text-sm font-medium shadow-sm transition-all hover:bg-chef-100 hover:border-chef-200 group"
                                >
                                    {common && <span className="mr-1.5 opacity-70">{React.cloneElement(common.icon, { className: 'w-3.5 h-3.5' })}</span>}
                                    {item}
                                    <button
                                        onClick={() => handleRemoveItem(item)}
                                        className="ml-2 p-0.5 rounded-full hover:bg-red-100 hover:text-red-600 transition-colors"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </span>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default FoodRecognition;