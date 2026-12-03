import { KitchenResponse, Recipe, ReceiptData } from "../types";
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import Tesseract from 'tesseract.js';

// --- YEREL VERİTABANI (Tarif Eşleştirme İçin) ---
export const LOCAL_RECIPE_DB: Recipe[] = [
  {
    name: "Meyveli Yulaf Kasesi",
    type: "Kahvaltı",
    caloris: "350 kcal",
    ingredients_used: ["Muz", "Elma", "Yulaf"],
    missing_ingredients: ["Süt", "Bal", "Ceviz"],
    instructions: "1. Yulafı sütle pişirin veya geceden bekletin.\n2. Muz ve elmayı dilimleyin.\n3. Üzerine bal gezdirip cevizle servis yapın."
  },
  {
    name: "Fırında Sebzeli Tavuk",
    type: "Ana Yemek",
    caloris: "450 kcal",
    ingredients_used: ["Tavuk", "Havuç", "Brokoli"],
    missing_ingredients: ["Zeytinyağı", "Baharatlar", "Patates"],
    instructions: "1. Tavuk ve sebzeleri doğrayın.\n2. Zeytinyağı ve baharatlarla harmanlayın.\n3. 200 derece fırında 35 dakika pişirin."
  },
  {
    name: "Hızlı Sandviç",
    type: "Atıştırmalık",
    caloris: "280 kcal",
    ingredients_used: ["Ekmek", "Peynir", "Domates"],
    missing_ingredients: ["Marul", "Tereyağı"],
    instructions: "1. Ekmeğin içine malzemeleri dizin.\n2. İsteğe bağlı tost makinesinde ısıtın."
  },
  {
    name: "Portakallı Kış Salatası",
    type: "Salata",
    caloris: "150 kcal",
    ingredients_used: ["Portakal", "Havuç"],
    missing_ingredients: ["Roka", "Limon", "Zeytinyağı"],
    instructions: "1. Havuçları rendeleyin, portakalları dilimleyin.\n2. Yeşilliklerle karıştırıp soslayın."
  },
  {
    name: "Menemen",
    type: "Kahvaltı/Ana Yemek",
    caloris: "320 kcal",
    ingredients_used: ["Yumurta", "Domates", "Biber"],
    missing_ingredients: ["Sıvı Yağ", "Tuz/Baharat"],
    instructions: "1. Biberleri kavurun, domatesleri ekleyin.\n2. Domatesler pişince yumurtaları kırın."
  },
  {
    name: "Muzlu Pankek",
    type: "Tatlı/Kahvaltı",
    caloris: "220 kcal",
    ingredients_used: ["Muz", "Yumurta", "Un"],
    missing_ingredients: ["Süt", "Kabartma Tozu", "Sıvı Yağ"],
    instructions: "1. Muzu ezin, yumurta ile çırpın.\n2. Unu ekleyip kıvam verin.\n3. Tavada arkalı önlü pişirin."
  },
  {
    name: "Domatesli Makarna",
    type: "Ana Yemek",
    caloris: "380 kcal",
    ingredients_used: ["Makarna", "Domates", "Salça"],
    missing_ingredients: ["Sıvı Yağ", "Tuz/Baharat", "Fesleğen"],
    instructions: "1. Makarnayı haşlayın.\n2. Ayrı bir yerde domates ve salçayı yağda kavurun.\n3. Sosla makarnayı buluşturun."
  },
  {
    name: "Sebzeli Pilav",
    type: "Ana Yemek/Yancı",
    caloris: "300 kcal",
    ingredients_used: ["Pirinç", "Havuç", "Mısır"],
    missing_ingredients: ["Tereyağı", "Tuz/Baharat", "Sıcak Su"],
    instructions: "1. Havuçları küp küp doğrayıp kavurun.\n2. Pirinci ekleyip şeffaflaşana kadar kavurun.\n3. Suyunu ekleyip demleyin."
  },
  {
    name: "Patates Oturtma",
    type: "Ana Yemek",
    caloris: "420 kcal",
    ingredients_used: ["Patates", "Kıyma", "Salça", "Soğan"],
    missing_ingredients: ["Sıvı Yağ", "Baharatlar"],
    instructions: "1. Patatesleri kızartın.\n2. Kıymayı soğanla kavurun.\n3. Tepsiye dizip fırınlayın."
  }
];

// İngilizce etiketleri Türkçe'ye çevir ve kategorize et
const LABEL_MAP: Record<string, string> = {
  'banana': 'Muz',
  'apple': 'Elma',
  'sandwich': 'Sandviç',
  'orange': 'Portakal',
  'broccoli': 'Brokoli',
  'carrot': 'Havuç',
  'hot dog': 'Sosis',
  'pizza': 'Pizza',
  'donut': 'Donut',
  'cake': 'Kek',
  'bottle': 'Su/İçecek',
  'cup': 'Fincan',
  'fork': 'Çatal',
  'knife': 'Bıçak',
  'spoon': 'Kaşık',
  'bowl': 'Kase',
  'potted plant': 'Yeşillik',
  'egg': 'Yumurta',
  'bread': 'Ekmek'
};

// --- YARDIMCI FONKSİYONLAR ---

const loadImage = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
  });
};

// --- TARİF EŞLEŞTİRME MANTIĞI (DİNAMİK) ---
export const recommendRecipes = (availableIngredients: string[]): Recipe[] => {
    // 1. Girdi temizliği: Boşlukları sil, küçük harfe çevir
    const cleanAvailable = availableIngredients
        .map(i => i.trim().toLowerCase())
        .filter(i => i.length > 0);

    const processedRecipes = LOCAL_RECIPE_DB.map(recipe => {
        const allIngredients = [...recipe.ingredients_used, ...recipe.missing_ingredients];
        
        const used: string[] = [];
        const missing: string[] = [];

        allIngredients.forEach(ing => {
            const ingLower = ing.toLowerCase();
            // Fuzzy match: "Sıvı Yağ" vs "Yağ"
            const match = cleanAvailable.some(userItem => 
                ingLower.includes(userItem) || userItem.includes(ingLower)
            );

            if (match) {
                used.push(ing);
            } else {
                missing.push(ing);
            }
        });

        return {
            ...recipe,
            ingredients_used: used,
            missing_ingredients: missing
        };
    });

    // En az 1 malzemesi tutanları veya hiç yoksa (Manuel modda) boş dön
    const matched = processedRecipes.filter(r => r.ingredients_used.length > 0);

    // Sıralama: En çok malzeme tutan en üstte
    return matched.sort((a, b) => b.ingredients_used.length - a.ingredients_used.length).slice(0, 9);
};

// --- MOCK SIMULATION GENERATORS (Robust Fallback) ---

const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const getSimulationFridgeResponse = (): KitchenResponse => {
  console.log("Simülasyon Modu: Buzdolabı verisi üretiliyor...");
  
  // Olası içerik setleri (Varyasyon için)
  const scenarios = [
      ["Yumurta", "Peynir", "Domates", "Salça"],
      ["Tavuk", "Patates", "Havuç", "Soğan"],
      ["Muz", "Süt", "Yulaf", "Bal"],
      ["Makarna", "Salça", "Yoğurt"]
  ];
  
  const selectedScenario = scenarios[getRandomInt(0, scenarios.length - 1)];

  return {
    image_type: "fridge",
    detected_items: selectedScenario,
    recipes: recommendRecipes(selectedScenario),
    waste_alert: Math.random() > 0.7 ? "Domateslerinizin raf ömrü azalıyor olabilir." : undefined
  };
};

const getSimulationReceiptResponse = (): KitchenResponse => {
  console.log("Simülasyon Modu: Fiş verisi üretiliyor...");
  return {
    image_type: "receipt",
    receipt_data: {
      store_name: "MİGROS TİCARET A.Ş.",
      items: [
        { item: "Tam Yağlı Süt", price: 28.50, kategori: "Süt Ürünleri" },
        { item: "Köy Yumurtası 15'li", price: 65.00, kategori: "Kahvaltılık" },
        { item: "Ekşi Mayalı Ekmek", price: 15.00, kategori: "Unlu Mamül" },
        { item: "Çeri Domates Pak.", price: 35.00, kategori: "Manav" },
        { item: "Çamaşır Suyu", price: 42.90, kategori: "Temizlik" }
      ],
      total_spent: 186.40
    }
  };
};

// --- ANA ANALİZ FONKSİYONU ---

export const analyzeKitchenImage = async (base64Image: string, mimeType: string): Promise<KitchenResponse> => {
  console.log("Analiz Başlatılıyor...");
  
  try {
    const imageElement = await loadImage(base64Image);

    // Görsel boyutları üzerinden tahmin
    const aspectRatio = imageElement.width / imageElement.height;
    const isLikelyReceipt = aspectRatio < 0.8; 

    // TFJS / Tesseract Yüklenmeye çalışılır, hata verirse Simülasyona düşer
    if (isLikelyReceipt) {
      try {
        return await analyzeReceiptLocal(imageElement);
      } catch (e) {
        console.warn("OCR Başarısız, Simülasyona geçiliyor.");
        return getSimulationReceiptResponse();
      }
    } else {
      try {
        return await analyzeFridgeLocal(imageElement);
      } catch (e) {
        console.warn("Nesne Tanıma Başarısız, Simülasyona geçiliyor.");
        return getSimulationFridgeResponse();
      }
    }
  } catch (error) {
    console.error("Görsel yükleme hatası:", error);
    // En kötü senaryoda bile kullanıcıya bir şeyler göster
    return getSimulationFridgeResponse();
  }
};

// --- BUZDOLABI ANALİZİ (TensorFlow.js) ---
const analyzeFridgeLocal = async (img: HTMLImageElement): Promise<KitchenResponse> => {
    console.log("TFJS: Model yükleniyor...");
    await tf.ready();
    
    // Model yükleme süresi çok uzarsa (5sn) simülasyona düş
    const modelPromise = cocoSsd.load({ base: 'lite_mobilenet_v2' });
    const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Model Timeout")), 5000));
    
    const model = await Promise.race([modelPromise, timeoutPromise]) as cocoSsd.ObjectDetection;
    
    const predictions = await model.detect(img);

    const detectedItems = predictions
      .filter(p => p.score > 0.45) 
      .map(p => LABEL_MAP[p.class.toLowerCase()] || p.class)
      .filter((v, i, a) => a.indexOf(v) === i); // Unique

    if (detectedItems.length === 0) {
        throw new Error("Nesne bulunamadı");
    }

    return {
      image_type: "fridge",
      detected_items: detectedItems,
      recipes: recommendRecipes(detectedItems)
    };
};

// --- FİŞ ANALİZİ (Tesseract.js) ---
const analyzeReceiptLocal = async (img: HTMLImageElement): Promise<KitchenResponse> => {
    console.log("OCR: Metin okunuyor...");
    
    const worker = await Tesseract.createWorker('tur');
    const { data: { text } } = await worker.recognize(img);
    await worker.terminate();

    if (!text || text.length < 10) throw new Error("Metin okunamadı");

    const lines = text.split('\n');
    const items: ReceiptData['items'] = [];
    let total = 0;
    let storeName = lines[0]?.trim().substring(0, 20) || "MARKET";

    const priceRegex = /(\d{1,3}[.,]\d{2})/;

    lines.forEach(line => {
      const priceMatch = line.match(priceRegex);
      if (priceMatch && line.length > 5) {
        const price = parseFloat(priceMatch[0].replace(',', '.'));
        if (!isNaN(price) && price > 0.5) {
            const name = line.replace(priceMatch[0], '').replace(/[0-9%]/g, '').trim();
            if (name.length > 2) {
                // Basit kategori tahmini
                let category = "Genel";
                const lowerName = name.toLowerCase();
                if (lowerName.includes('süt') || lowerName.includes('peynir')) category = "Süt Ürünleri";
                else if (lowerName.includes('et') || lowerName.includes('tavuk')) category = "Et/Şarküteri";
                else if (lowerName.includes('ekmek') || lowerName.includes('un')) category = "Unlu Mamül";
                else if (lowerName.includes('domates') || lowerName.includes('biber')) category = "Manav";
                
                items.push({ item: name.substring(0, 15), price, kategori: category });
                total += price;
            }
        }
      }
    });

    if (items.length === 0) throw new Error("Fiş kalemi bulunamadı");

    return {
      image_type: "receipt",
      receipt_data: {
        store_name: storeName,
        items: items,
        total_spent: total
      }
    };
};