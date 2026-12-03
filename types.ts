export interface Recipe {
  name: string;
  type: string;
  caloris: string;
  ingredients_used: string[];
  missing_ingredients: string[];
  instructions: string;
}

export interface ReceiptItem {
  item: string;
  price: number;
  kategori: string;
}

export interface ReceiptData {
  store_name: string;
  items: ReceiptItem[];
  total_spent: number;
}

export interface KitchenResponse {
  image_type: 'fridge' | 'receipt' | 'unknown' | 'error';
  detected_items?: string[];
  recipes?: Recipe[];
  waste_alert?: string;
  receipt_data?: ReceiptData;
  error_message?: string;
}

export interface User {
  phoneNumber: string; // Primary ID
  email?: string;
  password?: string;
  name: string;
  surname: string;
  isVerified: boolean;
  role?: 'user' | 'admin';
  avatar?: string;
  bio?: string;
  interests?: string[];
  followersCount?: number;
  followingCount?: number;
}

// --- SOSYAL PLATFORM TİPLERİ ---

export type MeasurementUnit = 
  | 'Gram' | 'Kilogram' | 'Mililitre' | 'Litre' | 'Adet' 
  | 'Yemek kaşığı' | 'Tatlı kaşığı' | 'Çay kaşığı' | 'Su bardağı' 
  | 'Çay bardağı' | 'Tutam' | 'Paket';

export interface PostIngredient {
  id: string;
  name: string;
  amount: number;
  unit: MeasurementUnit;
  price: number; // Kuruş bazlı veya kuruş float
  brand?: string;
  alternative?: string;
  allergen?: string;
}

export interface PostStep {
  stepNumber: number;
  description: string;
  imageUrl?: string;
}

export interface PostRatingDimensions {
  presentation: number; // 1-5
  clarity: number; // 1-5
  ingredientHarmony: number; // 1-5
  applicability: number; // 1-5
  budgetFit: number; // 1-5
  general: number; // 1-5
}

export interface RatingRecord {
  id: string;
  userId: string;
  userName: string;
  dimensions: PostRatingDimensions;
  quickRating?: 'Çok beğendim' | 'Beğendim' | 'Kararsızım' | 'Bana göre değil';
  createdAt: string;
}

export interface QuickReactionRecord {
  id: string;
  userId: string;
  userName: string;
  text: string;
  type: 'positive' | 'constructive' | 'reply';
  createdAt: string;
}

export interface RecipePost {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  title: string;
  description: string;
  category: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  difficulty: 'Kolay' | 'Orta' | 'Zor';
  portions: number;
  basePortions: number; // For automatic ratio calculation
  ingredients: PostIngredient[];
  steps: PostStep[];
  totalCost: number;
  costPerPortion: number;
  allergens: string[];
  dietaryPreferences: string[];
  conceptTag?: string;
  visibility: 'public' | 'followers' | 'private';
  status: 'draft' | 'processing' | 'pending_review' | 'published' | 'limited' | 'rejected' | 'removed' | 'appealed';
  ratings: RatingRecord[];
  averageRating: number;
  reactions: QuickReactionRecord[];
  likesCount: number;
  savesCount: number;
  viewsCount: number;
  createdAt: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly';
  coverUrl: string;
  startDate: string;
  endDate: string;
  maxBudget?: number;
  mandatoryIngredients?: string[];
  rules: string[];
  participantCount: number;
  resultDate: string;
  rewardBadge: string;
  status: 'active' | 'upcoming' | 'ended';
}

export interface ChallengeEntry {
  id: string;
  challengeId: string;
  postId: string;
  userId: string;
  userName: string;
  score: number;
  rank?: number;
  categoryRank?: string;
  createdAt: string;
}

export interface PantryItem {
  id: string;
  userId: string;
  name: string;
  quantity: number;
  unit: MeasurementUnit;
  expiryDate: string;
  storageLocation: 'Buzdolabı' | 'Dondurucu' | 'Kiler' | 'Baharatlık' | 'Tezgâh' | 'Diğer';
  status: 'Açılmış' | 'Açılmamış';
  minStock: number;
  note?: string;
}

export interface ShoppingListItem {
  id: string;
  userId: string;
  name: string;
  quantity: number;
  unit: MeasurementUnit;
  checked: boolean;
  category: string;
  sourceRecipeName?: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'like' | 'rating' | 'reaction' | 'challenge' | 'pantry' | 'system';
  read: boolean;
  createdAt: string;
  linkId?: string;
}

export interface ReportItem {
  id: string;
  targetType: 'post' | 'user' | 'comment';
  targetId: string;
  reporterId: string;
  reason: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: string;
}

export interface UserBadge {
  userId: string;
  badgeId: string;
  earnedAt: string;
}

export interface AuditLogItem {
  id: string;
  adminName: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface FeatureFlagConfig {
  affiliateLinksEnabled: boolean;
  sponsoredRecipesEnabled: boolean;
  premiumMembershipEnabled: boolean;
  brandChallengesEnabled: boolean;
  chefCollectionsEnabled: boolean;
  groceryIntegrationEnabled: boolean;
}

// --- DİYET VE ANALİTİK TİPLERİ ---

export type Gender = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type DietGoal = 'lose' | 'maintain' | 'gain';

export interface UserProfile {
  age: number;
  height: number;
  weight: number;
  gender: Gender;
  activity: ActivityLevel;
  goal: DietGoal;
}

export interface DietPlan {
  name: string;
  description: string;
  totalCalories: number;
  macros: {
    protein: number;
    fats: number;
    carbs: number;
  };
  recommended_foods: string[];
  colorTheme: string;
}

export interface AnalyticsData {
  totalUsers: number;
  activeUsersToday: number;
  totalScans: number;
  recipesSaved: number;
  buttonClicks: { name: string; count: number; color: string }[];
  weeklyActivity: { day: string; scans: number }[];
  recentLogs: { time: string; action: string; user: string }[];
}
