import React, { useState } from 'react';
import { User, ShoppingListItem, MeasurementUnit } from '../types';
import { socialService } from '../services/socialService';
import { ShoppingBag, Plus, Trash2, Check, ArrowRight } from 'lucide-react';

interface ShoppingListViewProps {
  currentUser: User;
}

const UNITS: MeasurementUnit[] = [
  'Gram', 'Kilogram', 'Mililitre', 'Litre', 'Adet', 
  'Yemek kaşığı', 'Tatlı kaşığı', 'Çay kaşığı', 'Su bardağı', 
  'Çay bardağı', 'Tutam', 'Paket'
];

export const ShoppingListView: React.FC<ShoppingListViewProps> = ({ currentUser }) => {
  const [items, setItems] = useState<ShoppingListItem[]>(socialService.getShoppingList(currentUser.phoneNumber));
  const [newName, setNewName] = useState('');
  const [newQuantity, setNewQuantity] = useState(1);
  const [newUnit, setNewUnit] = useState<MeasurementUnit>('Adet');
  const [newCategory, setNewCategory] = useState('Genel');

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newItem: ShoppingListItem = {
      id: 'sh_' + Date.now(),
      userId: currentUser.phoneNumber,
      name: newName,
      quantity: newQuantity,
      unit: newUnit,
      checked: false,
      category: newCategory
    };

    const updated = [newItem, ...items];
    setItems(updated);
    socialService.saveShoppingList(currentUser.phoneNumber, updated);
    setNewName('');
  };

  const handleToggleCheck = (id: string) => {
    const updated = items.map(i => i.id === id ? { ...i, checked: !i.checked } : i);
    setItems(updated);
    socialService.saveShoppingList(currentUser.phoneNumber, updated);
  };

  const handleDeleteItem = (id: string) => {
    const updated = items.filter(i => i.id !== id);
    setItems(updated);
    socialService.saveShoppingList(currentUser.phoneNumber, updated);
  };

  const handleTransferToPantry = () => {
    const checkedItems = items.filter(i => i.checked);
    if (checkedItems.length === 0) {
      alert("Lütfen envantere aktarılacak işaretli ürünleri seçin.");
      return;
    }

    const pantry = socialService.getPantry(currentUser.phoneNumber);
    const newPantryItems = checkedItems.map(ci => ({
      id: 'pantry_' + Math.random(),
      userId: currentUser.phoneNumber,
      name: ci.name,
      quantity: ci.quantity,
      unit: ci.unit,
      expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      storageLocation: 'Kiler' as const,
      status: 'Açılmamış' as const,
      minStock: 1
    }));

    socialService.savePantry(currentUser.phoneNumber, [...newPantryItems, ...pantry]);
    const remaining = items.filter(i => !i.checked);
    setItems(remaining);
    socialService.saveShoppingList(currentUser.phoneNumber, remaining);
    alert("Seçilen ürünler mutfak envanterinize başarıyla aktarıldı!");
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-6 text-white shadow-lg flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <ShoppingBag className="w-8 h-8" /> Alışveriş Listesi
          </h1>
          <p className="text-blue-100 text-sm mt-1">Eksik malzemeleri birleştir, tek tıkla mutfak envanterine aktar.</p>
        </div>
        <button
          onClick={handleTransferToPantry}
          className="bg-white text-blue-700 hover:bg-blue-50 font-semibold px-4 py-2.5 rounded-xl shadow-md transition-all text-xs sm:text-sm flex items-center gap-1.5"
        >
          <span>Envantere Aktar</span> <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Add Item Form */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
        <h3 className="font-bold text-gray-900 text-base">Alışveriş Listesine Ürün Ekle</h3>
        <form onSubmit={handleAddItem} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Ürün adı (Örn: Zeytinyağı)"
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
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-1 shadow-sm"
          >
            <Plus className="w-5 h-5" /> Ekle
          </button>
        </form>
      </div>

      {/* Shopping List Items */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
        <h3 className="font-bold text-gray-900 text-base flex justify-between items-center">
          <span>Alışveriş Sepeti</span>
          <span className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-semibold">{items.length} Kalem</span>
        </h3>

        <div className="space-y-2.5">
          {items.map(item => (
            <div 
              key={item.id} 
              className={`flex items-center justify-between p-4 rounded-2xl border transition-colors ${
                item.checked ? 'bg-gray-50 border-gray-200 opacity-60' : 'bg-white border-gray-100 shadow-sm'
              }`}
            >
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => handleToggleCheck(item.id)}
                  className="w-5 h-5 text-chef-600 rounded border-gray-300 focus:ring-chef-500 cursor-pointer"
                />
                <div>
                  <h4 className={`font-bold text-sm ${item.checked ? 'line-through text-gray-500' : 'text-gray-900'}`}>{item.name}</h4>
                  <p className="text-xs text-gray-500">{item.quantity} {item.unit} {item.sourceRecipeName ? `• (${item.sourceRecipeName})` : ''}</p>
                </div>
              </div>
              <button onClick={() => handleDeleteItem(item.id)} className="text-red-500 hover:text-red-700 p-2">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
