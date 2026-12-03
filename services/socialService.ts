import { RecipePost, Challenge, PantryItem, ShoppingListItem, AppNotification, ReportItem, Badge, UserBadge, AuditLogItem, FeatureFlagConfig, RatingRecord, QuickReactionRecord } from '../types';

const POSTS_KEY = 'kitchen_social_posts_v2';
const CHALLENGES_KEY = 'kitchen_challenges_v2';
const PANTRY_KEY = 'kitchen_pantry_v2';
const SHOPPING_KEY = 'kitchen_shopping_v2';
const NOTIFICATIONS_KEY = 'kitchen_notifications_v2';
const REPORTS_KEY = 'kitchen_reports_v2';
const BADGES_KEY = 'kitchen_badges_v2';
const USER_BADGES_KEY = 'kitchen_user_badges_v2';
const AUDIT_LOGS_KEY = 'kitchen_audit_logs_v2';
const FEATURE_FLAGS_KEY = 'kitchen_feature_flags_v2';
const SAVED_POSTS_KEY = 'kitchen_saved_posts_v2';

// --- INITIAL SEED DATA ---

const INITIAL_CHALLENGES: Challenge[] = [
  {
    id: 'c1',
    title: 'Bugün Ne Pişirsem? - Evde Kalanlar',
    description: 'Buzdolabında kalan malzemeleri israf etmeden harika bir akşam yemeğine dönüştür.',
    type: 'daily',
    coverUrl: 'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=800&q=80',
    startDate: '2026-09-01',
    endDate: '2026-09-02',
    maxBudget: 150,
    rules: ['İsraf edilmemiş malzeme kullanımı', 'En az 1 adet ana malzeme değerlendirmesi'],
    participantCount: 142,
    resultDate: '2026-09-03',
    rewardBadge: 'İsraf Önleyici',
    status: 'active'
  },
  {
    id: 'c2',
    title: '30 Dakikada Pratik Akşam Yemeği',
    description: 'Zamanı kısıtlı olanlar için en hızlı, lezzetli ve doyurucu tarifini paylaş.',
    type: 'daily',
    coverUrl: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80',
    startDate: '2026-09-01',
    endDate: '2026-09-05',
    maxBudget: 200,
    rules: ['Hazırlama ve pişirme süresi toplam 30 dakikayı geçmemeli'],
    participantCount: 89,
    resultDate: '2026-09-06',
    rewardBadge: 'Pratik Mutfak',
    status: 'active'
  },
  {
    id: 'c3',
    title: 'Türk Mutfağı Haftası',
    description: 'Anadolu’nun geleneksel lezzetlerini modern sunumlar veya orijinal reçetelerle yaşat.',
    type: 'weekly',
    coverUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
    startDate: '2026-09-01',
    endDate: '2026-09-08',
    maxBudget: 350,
    mandatoryIngredients: ['Zeytinyağı veya Tereyağı'],
    rules: ['Geleneksel Türk yemeği veya yöresel tarif', 'Adım adım anlatım'],
    participantCount: 310,
    resultDate: '2026-09-09',
    rewardBadge: 'Yerel Lezzet',
    status: 'active'
  }
];

const INITIAL_POSTS: RecipePost[] = [
  {
    id: 'p1',
    userId: '05325554433',
    userName: 'Zeynep Şef',
    userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    mediaUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    mediaType: 'image',
    title: 'Avokadolu ve Poşe Yumurtalı sourdough Tost',
    description: 'Güne enerjik ve sağlıklı başlamak için birebir, ev yapımı ekşi mayalı ekmekle harika bir kahvaltı alternatifi.',
    category: 'Kahvaltı',
    prepTimeMinutes: 10,
    cookTimeMinutes: 5,
    difficulty: 'Kolay',
    portions: 2,
    basePortions: 2,
    ingredients: [
      { id: 'i1', name: 'Ekşi Mayalı Ekmek', amount: 2, unit: 'Adet', price: 20, brand: 'Ev Yapımı' },
      { id: 'i2', name: 'Olgun Avokado', amount: 1, unit: 'Adet', price: 35 },
      { id: 'i3', name: 'Yumurta', amount: 2, unit: 'Adet', price: 10 },
      { id: 'i4', name: 'Limon Suyu', amount: 1, unit: 'Tatlı kaşığı', price: 2 }
    ],
    steps: [
      { stepNumber: 1, description: 'Ekşi mayalı ekmek dilimlerini kızartın.' },
      { stepNumber: 2, description: 'Avokadoyu ezip limon suyu, tuz ve karabiberle karıştırın.' },
      { stepNumber: 3, description: 'Yumurtaları sirkeli suda poşe yapın ve tostların üzerine yerleştirin.' }
    ],
    totalCost: 67,
    costPerPortion: 33.50,
    allergens: ['Yumurta', 'Glüten'],
    dietaryPreferences: ['Vejetaryen'],
    conceptTag: 'Sağlıklı Kahvaltı',
    visibility: 'public',
    status: 'published',
    ratings: [
      { id: 'r1', userId: 'u2', userName: 'Ahmet Yılmaz', dimensions: { presentation: 5, clarity: 5, ingredientHarmony: 4, applicability: 5, budgetFit: 4, general: 5 }, quickRating: 'Çok beğendim', createdAt: '2026-09-01' }
    ],
    averageRating: 4.8,
    reactions: [
      { id: 'rx1', userId: 'u2', userName: 'Ahmet Yılmaz', text: 'Sunum harika', type: 'positive', createdAt: '2026-09-01' },
      { id: 'rx2', userId: 'u3', userName: 'Merve Demir', text: 'Bunu deneyeceğim', type: 'positive', createdAt: '2026-09-01' }
    ],
    likesCount: 24,
    savesCount: 12,
    viewsCount: 156,
    createdAt: '2026-09-01T10:00:00Z'
  },
  {
    id: 'p2',
    userId: '05443332211',
    userName: 'Burak Usta',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    mediaUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
    mediaType: 'image',
    title: 'Fırında Sebzeli Tavuk But',
    description: 'Tek tepside hazırlanan, nefis baharatlı ve sebzeli akşam yemeği çözümü.',
    category: 'Ana Yemek',
    prepTimeMinutes: 15,
    cookTimeMinutes: 45,
    difficulty: 'Kolay',
    portions: 4,
    basePortions: 4,
    ingredients: [
      { id: 'pi1', name: 'Tavuk But', amount: 4, unit: 'Adet', price: 120 },
      { id: 'pi2', name: 'Patates', amount: 3, unit: 'Adet', price: 15 },
      { id: 'pi3', name: 'Havuç', amount: 2, unit: 'Adet', price: 10 },
      { id: 'pi4', name: 'Zeytinyağı', amount: 3, unit: 'Yemek kaşığı', price: 15 }
    ],
    steps: [
      { stepNumber: 1, description: 'Sebzeleri iri küpler halinde doğrayın.' },
      { stepNumber: 2, description: 'Tavukları zeytinyağı ve baharatlarla soslayın.' },
      { stepNumber: 3, description: 'Fırın tepsisine dizip 200 derecede 45 dakika pişirin.' }
    ],
    totalCost: 160,
    costPerPortion: 40,
    allergens: [],
    dietaryPreferences: ['Helal'],
    conceptTag: '30 Dakikada Akşam Yemeği',
    visibility: 'public',
    status: 'published',
    ratings: [
      { id: 'r2', userId: 'u1', userName: 'Zeynep Şef', dimensions: { presentation: 4, clarity: 5, ingredientHarmony: 5, applicability: 5, budgetFit: 5, general: 5 }, quickRating: 'Çok beğendim', createdAt: '2026-09-01' }
    ],
    averageRating: 4.9,
    reactions: [
      { id: 'rx3', userId: 'u1', userName: 'Zeynep Şef', text: 'Pratik ve güzel', type: 'positive', createdAt: '2026-09-01' }
    ],
    likesCount: 42,
    savesCount: 19,
    viewsCount: 230,
    createdAt: '2026-09-01T09:30:00Z'
  }
];

const INITIAL_BADGES: Badge[] = [
  { id: 'b1', name: 'İlk Tarif', description: 'İlk yemek tarifini başarıyla paylaştın.', icon: 'ChefHat', condition: '1 post' },
  { id: 'b2', name: 'İlk Konsept', description: 'Günün veya haftanın konseptine ilk katılımını gerçekleştirdin.', icon: 'Award', condition: '1 challenge' },
  { id: 'b3', name: 'Pratik Mutfak', description: 'Hızlı ve pratik tariflerin öncüsü.', icon: 'Zap', condition: '5 fast recipes' },
  { id: 'b4', name: 'İsraf Önleyici', description: 'Buzdolabındaki malzemeleri değerlendiren duyarlı kullanıcı.', icon: 'Leaf', condition: 'Pantry used' },
  { id: 'b5', name: 'Yerel Lezzet', description: 'Türk mutfağı konseptine özel katkı sağladı.', icon: 'Utensils', condition: 'Turkish recipe' }
];

// --- SOCIAL SERVICE IMPLEMENTATION ---

export const socialService = {
  // Posts
  getPosts: (): RecipePost[] => {
    const data = localStorage.getItem(POSTS_KEY);
    return data ? JSON.parse(data) : INITIAL_POSTS;
  },
  savePosts: (posts: RecipePost[]) => {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  },
  addPost: (post: RecipePost) => {
    const posts = socialService.getPosts();
    posts.unshift(post);
    socialService.savePosts(posts);
  },
  
  // Challenges
  getChallenges: (): Challenge[] => {
    const data = localStorage.getItem(CHALLENGES_KEY);
    return data ? JSON.parse(data) : INITIAL_CHALLENGES;
  },
  saveChallenges: (challenges: Challenge[]) => {
    localStorage.setItem(CHALLENGES_KEY, JSON.stringify(challenges));
  },

  // Pantry
  getPantry: (userId: string): PantryItem[] => {
    const data = localStorage.getItem(`${PANTRY_KEY}_${userId}`);
    return data ? JSON.parse(data) : [
      { id: 'pn1', userId, name: 'Yumurta', quantity: 6, unit: 'Adet', expiryDate: '2026-09-10', storageLocation: 'Buzdolabı', status: 'Açılmamış', minStock: 2 },
      { id: 'pn2', userId, name: 'Süt', quantity: 1, unit: 'Litre', expiryDate: '2026-09-04', storageLocation: 'Buzdolabı', status: 'Açılmış', minStock: 1 },
      { id: 'pn3', userId, name: 'Domates', quantity: 4, unit: 'Adet', expiryDate: '2026-09-03', storageLocation: 'Buzdolabı', status: 'Açılmamış', minStock: 3 }
    ];
  },
  savePantry: (userId: string, items: PantryItem[]) => {
    localStorage.setItem(`${PANTRY_KEY}_${userId}`, JSON.stringify(items));
  },

  // Shopping List
  getShoppingList: (userId: string): ShoppingListItem[] => {
    const data = localStorage.getItem(`${SHOPPING_KEY}_${userId}`);
    return data ? JSON.parse(data) : [
      { id: 'sh1', userId, name: 'Zeytinyağı', quantity: 1, unit: 'Paket', checked: false, category: 'Temel Gıda' },
      { id: 'sh2', userId, name: 'Ekmek', quantity: 2, unit: 'Adet', checked: true, category: 'Unlu Mamül' }
    ];
  },
  saveShoppingList: (userId: string, items: ShoppingListItem[]) => {
    localStorage.setItem(`${SHOPPING_KEY}_${userId}`, JSON.stringify(items));
  },

  // Saved Posts
  getSavedPosts: (userId: string): string[] => {
    const data = localStorage.getItem(`${SAVED_POSTS_KEY}_${userId}`);
    return data ? JSON.parse(data) : [];
  },
  toggleSavePost: (userId: string, postId: string): boolean => {
    const saved = socialService.getSavedPosts(userId);
    const index = saved.indexOf(postId);
    let newSaved;
    if (index >= 0) {
      newSaved = saved.filter(id => id !== postId);
    } else {
      newSaved = [...saved, postId];
    }
    localStorage.setItem(`${SAVED_POSTS_KEY}_${userId}`, JSON.stringify(newSaved));
    return index < 0; // true if now saved
  },

  // Notifications
  getNotifications: (userId: string): AppNotification[] => {
    const data = localStorage.getItem(`${NOTIFICATIONS_KEY}_${userId}`);
    return data ? JSON.parse(data) : [
      { id: 'not1', userId, title: 'Hoş Geldiniz!', message: 'Akıllı Mutfak sosyal platformuna katıldığınız için teşekkürler.', type: 'system', read: false, createdAt: '2026-09-01T08:00:00Z' }
    ];
  },
  saveNotifications: (userId: string, notifs: AppNotification[]) => {
    localStorage.setItem(`${NOTIFICATIONS_KEY}_${userId}`, JSON.stringify(notifs));
  },

  // Reports
  getReports: (): ReportItem[] => {
    const data = localStorage.getItem(REPORTS_KEY);
    return data ? JSON.parse(data) : [];
  },
  addReport: (report: ReportItem) => {
    const reports = socialService.getReports();
    reports.unshift(report);
    localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
  },

  // Badges
  getBadges: (): Badge[] => INITIAL_BADGES,
  getUserBadges: (userId: string): UserBadge[] => {
    const data = localStorage.getItem(`${USER_BADGES_KEY}_${userId}`);
    return data ? JSON.parse(data) : [{ userId, badgeId: 'b1', earnedAt: '2026-09-01' }];
  },

  // Admin Audit Logs & Feature Flags
  getAuditLogs: (): AuditLogItem[] => {
    const data = localStorage.getItem(AUDIT_LOGS_KEY);
    return data ? JSON.parse(data) : [
      { id: 'al1', adminName: 'Süper Yönetici', action: 'Sistem Başlatıldı', target: 'Genel', timestamp: '2026-09-01 08:00' }
    ];
  },
  addAuditLog: (adminName: string, action: string, target: string) => {
    const logs = socialService.getAuditLogs();
    logs.unshift({
      id: 'al_' + Date.now(),
      adminName,
      action,
      target,
      timestamp: new Date().toLocaleString('tr-TR')
    });
    localStorage.setItem(AUDIT_LOGS_KEY, JSON.stringify(logs));
  },

  getFeatureFlagConfig: (): FeatureFlagConfig => {
    const data = localStorage.getItem(FEATURE_FLAGS_KEY);
    return data ? JSON.parse(data) : {
      affiliateLinksEnabled: false,
      sponsoredRecipesEnabled: false,
      premiumMembershipEnabled: false,
      brandChallengesEnabled: false,
      chefCollectionsEnabled: false,
      groceryIntegrationEnabled: false
    };
  },
  saveFeatureFlagConfig: (config: FeatureFlagConfig) => {
    localStorage.setItem(FEATURE_FLAGS_KEY, JSON.stringify(config));
  }
};
