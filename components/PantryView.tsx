import React, { useState } from 'react';
import { User, PantryItem, MeasurementUnit, Recipe } from '../types';
import { socialService } from '../services/socialService';
import { LOCAL_RECIPE_DB, recommendRecipes } from '../services/geminiService';
import { Package, Plus, Trash2, AlertTriangle, Sparkles, Clock, Check } from 'lucide-react';

interface PantryViewProps {
  currentUser: User;
}

const UNITS: MeasurementUnit[] = [
  'Gram', 'Kilogram', 'Mililitre', 'Litre', 'Adet', 
  'Yemek kaşığı', 'Tatlı kaşığı', 'Çay kaşığı', 'Su bardağı', 
  'Çay bardağı', 'Tutam', 'Paket'
];

export const PantryView: React.FC<PantryViewProps> = ({ currentUser }) => {
  const [pantryItems, setPantryItems] = useState<PantryItem[]>(socialService.getPantry(currentUser.phoneNumber));
  const [newName, setNewName] = useState('');
  const [newQuantity, setNewQuantity] = useState(1);
  const [newUnit, setNewUnit] = useState<MeasurementUnit>('Adet');
  const [newExpiry, setNewExpiry] = useState('2026-09-15');
  const [newLocation, setNewLocation] = useState<'Buzdolabı' | 'Dondurucu' | 'Kiler' | 'Baharatlık' | 'Tezgâh' | 'Diğer'>('Buzdolabı');

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newItem: PantryItem = {
      id: 'pantry_' + Date.now(),
      userId: currentUser.phoneNumber,
      name: newName,
      quantity: newQuantity,
      unit: newUnit,
      expiryDate: newExpiry,
      storageLocation: newLocation,
      status: 'Açılmamış',
      minStock: 1
    };

    const updated = [newItem, ...pantryItems];
    setPantryItems(updated);
    socialService.savePantry(currentUser.phoneNumber, updated);
    setNewName('');
  };

  const handleDeleteItem = (id: string) => {
    const updated = pantryItems.filter(i => i.id !== id);
    setPantryItems(updated);
    socialService.savePantry(currentUser.phoneNumber, updated);
  };

  // Match recipes with pantry items
  const itemNames = pantryItems.map(i => i.name);
  const matchedRecipes = recommendRecipes(itemNames);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-6 text-white shadow-lg">
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Package className="w-8 h-8" /> Mutfak Envanteri & Kiler
        </h1>
        <p className="text-emerald-100 text-sm mt-1">Evdeki malzemelerini takip et, son kullanma tarihi yaklaşanları öncelikle değerlendir ve akıllı motorumuzla tarif önerileri al.</p>
      </div>

      {/* Add Item Form */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
        <h3 className="font-bold text-gray-900 text-base">Envantar Malzemesi Ekle</h3>
        <form onSubmit={handleAddItem} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Malzeme adı (Örn: Süt)"
            className="p-3 border border-gray-200 rounded-xl text-sm"
          />
          <input
            type="number"
            value={newQuantity}
            onChange={(e) => setNewQuantity(Number(e.target.value))}
            placeholder="Miktar"
            className="p-3 border border-gray-200 rounded-xl text-sm"
          />
          <select
            value={newUnit}
            onChange={(e) => setNewUnit(e.target.value as MeasurementUnit)}
            className="p-3 border border-gray-200 rounded-xl text-sm bg-white"
          >
            {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
          <input
            type="date"
            value={newExpiry}
            onChange={(e) => setNewExpiry(e.target.value)}
            className="p-3 border border-gray-200 rounded-xl text-sm"
          />
          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-1 shadow-sm"
          >
            <Plus className="w-5 h-5" /> Ekle
          </button>
        </form>
      </div>

      {/* Pantry List & Recipes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Inventory Items */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
          <h3 className="font-bold text-gray-900 text-base flex items-center justify-between">
            <span>Mevcut Envanter</span>
            <span className="text-xs bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full font-semibold">{pantryItems.length} Ürün</span>
          </h3>

          <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-1">
            {pantryItems.map(item => (
              <div key={item.id} className="flex items-center justify-between bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                <div>
                  <h4 className="font-bold text-gray-900 text-sm">{item.name}</h4>
                  <p className="text-xs text-gray-500">{item.quantity} {item.unit} • SKT: {item.expiryDate} ({item.storageLocation})</p>
                </div>
                <button onClick={() => handleDeleteItem(item.id)} className="text-red-500 hover:text-red-700 p-2">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* “What can I make?” Engine */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
          <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-chef-600" /> Elimdekilerle Ne Yapabilirim?
          </h3>

          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            {matchedRecipes.map((recipe, idx) => (
              <div key={idx} className="bg-orange-50/50 p-4 rounded-2xl border border-orange-100 space-y-2">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-gray-900 text-sm">{recipe.name}</h4>
                  <span className="text-xs bg-chef-100 text-chef-800 font-bold px-2 py-0.5 rounded-md">{recipe.caloris}</span>
                </div>
                <p className="text-xs text-gray-600">
                  <strong>Kullanılan:</strong> {recipe.ingredients_used.join(', ')}
                </p>
                {recipe.missing_ingredients.length > 0 && (
                  <p className="text-xs text-amber-700">
                    <strong>Eksik:</strong> {recipe.missing_ingredients.join(', ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
