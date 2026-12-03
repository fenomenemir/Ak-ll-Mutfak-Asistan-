import React, { useState } from 'react';
import { RecipePost, User, MeasurementUnit, PostIngredient, PostStep } from '../types';
import { socialService } from '../services/socialService';
import { X, Plus, Trash2, Camera, Sparkles, Check, ArrowRight, ArrowLeft } from 'lucide-react';

interface CreatePostModalProps {
  currentUser: User;
  onClose: () => void;
  onPostCreated: () => void;
}

const UNITS: MeasurementUnit[] = [
  'Gram', 'Kilogram', 'Mililitre', 'Litre', 'Adet', 
  'Yemek kaşığı', 'Tatlı kaşığı', 'Çay kaşığı', 'Su bardağı', 
  'Çay bardağı', 'Tutam', 'Paket'
];

const CATEGORIES = ['Kahvaltı', 'Ana Yemek', 'Tatlı', 'Salata', 'Çorba', 'Atıştırmalık', 'İçecek'];
const DIFFICULTIES: ('Kolay' | 'Orta' | 'Zor')[] = ['Kolay', 'Orta', 'Zor'];

export const CreatePostModal: React.FC<CreatePostModalProps> = ({ currentUser, onClose, onPostCreated }) => {
  const [step, setStep] = useState<number>(1);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [prepTime, setPrepTime] = useState(15);
  const [cookTime, setCookTime] = useState(20);
  const [difficulty, setDifficulty] = useState<'Kolay' | 'Orta' | 'Zor'>('Kolay');
  const [portions, setPortions] = useState(4);
  const [mediaUrl, setMediaUrl] = useState('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80');
  const [conceptTag, setConceptTag] = useState('30 Dakikada Akşam Yemeği');

  // Ingredients state
  const [ingredients, setIngredients] = useState<PostIngredient[]>([
    { id: 'ing_1', name: 'Domates', amount: 3, unit: 'Adet', price: 15 }
  ]);
  const [newIngName, setNewIngName] = useState('');
  const [newIngAmount, setNewIngAmount] = useState(1);
  const [newIngUnit, setNewIngUnit] = useState<MeasurementUnit>('Adet');
  const [newIngPrice, setNewIngPrice] = useState(10);

  // Steps state
  const [steps, setSteps] = useState<PostStep[]>([
    { stepNumber: 1, description: 'Malzemeleri hazırlayın ve doğrayın.' }
  ]);
  const [newStepDesc, setNewStepDesc] = useState('');

  // Allergens & Dietary
  const [allergensInput, setAllergensInput] = useState('Glüten, Yumurta');
  const [dietaryInput, setDietaryInput] = useState('Vejetaryen');

  const handleAddIngredient = () => {
    if (!newIngName.trim()) return;
    setIngredients([
      ...ingredients,
      {
        id: 'ing_' + Date.now(),
        name: newIngName,
        amount: newIngAmount,
        unit: newIngUnit,
        price: newIngPrice
      }
    ]);
    setNewIngName('');
  };

  const handleRemoveIngredient = (id: string) => {
    setIngredients(ingredients.filter(i => i.id !== id));
  };

  const handleAddStep = () => {
    if (!newStepDesc.trim()) return;
    setSteps([
      ...steps,
      {
        stepNumber: steps.length + 1,
        description: newStepDesc
      }
    ]);
    setNewStepDesc('');
  };

  const handleRemoveStep = (stepNumber: number) => {
    const updated = steps.filter(s => s.stepNumber !== stepNumber).map((s, idx) => ({ ...s, stepNumber: idx + 1 }));
    setSteps(updated);
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      alert("Lütfen yemek adını yazın.");
      return;
    }

    const totalCost = ingredients.reduce((sum, i) => sum + i.price, 0);
    const costPerPortion = Number((totalCost / (portions || 1)).toFixed(2));

    const newPost: RecipePost = {
      id: 'post_' + Date.now(),
      userId: currentUser.phoneNumber,
      userName: `${currentUser.name} ${currentUser.surname}`,
      userAvatar: currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      mediaUrl,
      mediaType: 'image',
      title,
      description,
      category,
      prepTimeMinutes: Number(prepTime),
      cookTimeMinutes: Number(cookTime),
      difficulty,
      portions: Number(portions),
      basePortions: Number(portions),
      ingredients,
      steps,
      totalCost,
      costPerPortion,
      allergens: allergensInput.split(',').map(s => s.trim()).filter(Boolean),
      dietaryPreferences: dietaryInput.split(',').map(s => s.trim()).filter(Boolean),
      conceptTag,
      visibility: 'public',
      status: 'published',
      ratings: [],
      averageRating: 5.0,
      reactions: [],
      likesCount: 0,
      savesCount: 0,
      viewsCount: 1,
      createdAt: new Date().toISOString()
    };

    socialService.addPost(newPost);
    socialService.addAuditLog(`${currentUser.name} ${currentUser.surname}`, 'Tarif Paylaşıldı', title);
    onPostCreated();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-fade-in-up">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-chef-600" />
            <h2 className="text-lg font-bold text-gray-900">Tarif ve Sunum Paylaş (Adım {step} / 4)</h2>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Contents */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-gray-800">1. Temel Bilgiler ve Görsel</h3>
              <div>
                <label className="text-xs font-semibold text-gray-600">Yemek Adı</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Örn: Fırında Kremalı Mantarlı Tavuk"
                  className="w-full mt-1 p-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-chef-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-600">Kısa Açıklama</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Yemeğinizin lezzetinden ve dokusundan bahsedin..."
                  className="w-full mt-1 p-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-chef-500 focus:outline-none h-24 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full mt-1 p-3 border border-gray-200 rounded-xl text-sm bg-white"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600">Zorluk</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as any)}
                    className="w-full mt-1 p-3 border border-gray-200 rounded-xl text-sm bg-white"
                  >
                    {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-600">Görsel URL veya Fotoğraf</label>
                <input
                  type="text"
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  className="w-full mt-1 p-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-chef-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-gray-800">2. Malzemeler ve Miktarlar</h3>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-gray-600">Porsiyon Sayısı</label>
                  <input
                    type="number"
                    value={portions}
                    onChange={(e) => setPortions(Number(e.target.value))}
                    className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600">Konsept Etiketi</label>
                  <input
                    type="text"
                    value={conceptTag}
                    onChange={(e) => setConceptTag(e.target.value)}
                    className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-3">
                <p className="text-xs font-bold text-gray-700 uppercase">Malzeme Ekle</p>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    value={newIngName}
                    onChange={(e) => setNewIngName(e.target.value)}
                    placeholder="Malzeme adı"
                    className="p-2 border border-gray-200 rounded-xl text-sm bg-white"
                  />
                  <input
                    type="number"
                    value={newIngAmount}
                    onChange={(e) => setNewIngAmount(Number(e.target.value))}
                    placeholder="Miktar"
                    className="p-2 border border-gray-200 rounded-xl text-sm bg-white"
                  />
                  <select
                    value={newIngUnit}
                    onChange={(e) => setNewIngUnit(e.target.value as MeasurementUnit)}
                    className="p-2 border border-gray-200 rounded-xl text-sm bg-white"
                  >
                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddIngredient}
                    className="bg-chef-600 text-white rounded-xl font-semibold text-sm py-2 hover:bg-chef-700 transition-colors flex items-center justify-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Ekle
                  </button>
                </div>

                <div className="space-y-2 mt-3">
                  {ingredients.map(ing => (
                    <div key={ing.id} className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-gray-100 text-sm">
                      <span className="font-medium">{ing.name}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-gray-600">{ing.amount} {ing.unit}</span>
                        <button onClick={() => handleRemoveIngredient(ing.id)} className="text-red-500 hover:text-red-700">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-gray-800">3. Tarif Adımları</h3>
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newStepDesc}
                    onChange={(e) => setNewStepDesc(e.target.value)}
                    placeholder="Adım açıklaması (Örn: Soğanları ince doğrayıp pembeleşene kadar kavurun)..."
                    className="flex-1 p-3 border border-gray-200 rounded-xl text-sm bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddStep}
                    className="bg-chef-600 text-white px-5 rounded-xl font-semibold text-sm hover:bg-chef-700 transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Ekle
                  </button>
                </div>

                <div className="space-y-2">
                  {steps.map(s => (
                    <div key={s.stepNumber} className="flex justify-between items-center bg-white p-3 rounded-xl border border-gray-100 text-sm">
                      <div className="flex gap-3 items-center">
                        <span className="font-bold text-chef-600">{s.stepNumber}.</span>
                        <p className="text-gray-700">{s.description}</p>
                      </div>
                      <button onClick={() => handleRemoveStep(s.stepNumber)} className="text-red-500 hover:text-red-700">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-gray-800">4. Süre, Alerjen ve Ön İzleme</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600">Hazırlama Süresi (dk)</label>
                  <input
                    type="number"
                    value={prepTime}
                    onChange={(e) => setPrepTime(Number(e.target.value))}
                    className="w-full mt-1 p-3 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600">Pişirme Süresi (dk)</label>
                  <input
                    type="number"
                    value={cookTime}
                    onChange={(e) => setCookTime(Number(e.target.value))}
                    className="w-full mt-1 p-3 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-600">Alerjenler (virgülle ayırın)</label>
                <input
                  type="text"
                  value={allergensInput}
                  onChange={(e) => setAllergensInput(e.target.value)}
                  className="w-full mt-1 p-3 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-600">Beslenme Tercihleri (virgülle ayırın)</label>
                <input
                  type="text"
                  value={dietaryInput}
                  onChange={(e) => setDietaryInput(e.target.value)}
                  className="w-full mt-1 p-3 border border-gray-200 rounded-xl text-sm"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="px-6 py-4 border-t border-gray-100 flex justify-between bg-gray-50">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold text-sm hover:bg-gray-100 flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Geri
            </button>
          ) : <div />}

          {step < 4 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="px-6 py-2.5 rounded-xl bg-chef-600 text-white font-semibold text-sm hover:bg-chef-700 transition-colors flex items-center gap-1 shadow-sm"
            >
              İleri <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              className="px-6 py-2.5 rounded-xl bg-green-600 text-white font-semibold text-sm hover:bg-green-700 transition-colors flex items-center gap-1 shadow-md"
            >
              <Check className="w-4 h-4" /> Tarifini Paylaş
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
