import { User, AnalyticsData } from "../types";

const USERS_KEY = 'kitchen_users_db';
const CURRENT_USER_KEY = 'kitchen_current_user';

// --- YEREL VERİTABANI YARDIMCILARI ---

const getUsers = (): User[] => {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : [];
};

const saveUsers = (users: User[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// --- AUTH SERVİSLERİ ---

export const authService = {
  // Kayıt Ol (Cep Numarası ile)
  register: (name: string, surname: string, phoneNumber: string, password: string, email?: string): { success: boolean; message: string } => {
    const users = getUsers();
    
    if (users.find(u => u.phoneNumber === phoneNumber)) {
      return { success: false, message: "Bu cep numarası zaten kayıtlı." };
    }

    const newUser: User = {
      name,
      surname,
      phoneNumber,
      email, // Opsiyonel
      password,
      isVerified: true, // Demo için otomatik onaylandı
      role: 'user'
    };

    users.push(newUser);
    saveUsers(users);

    return { success: true, message: "Kayıt başarılı! Giriş yapabilirsiniz." };
  },

  // Eski fonksiyonlar uyumluluk için tutuldu ancak kullanılmıyor
  resendCode: (email: string): { success: boolean; message: string } => {
    return { success: true, message: "Demo modunda doğrulama kodu gerekmez." };
  },

  verifyEmail: (email: string, code: string): { success: boolean; message: string } => {
    return { success: true, message: "Hesap doğrulandı." };
  },

  // Giriş Yap (Cep Numarası ile)
  login: (phoneNumber: string, password: string): { success: boolean; user?: User; message: string } => {
    
    // 1. ADMIN KONTROLÜ (Admin kullanıcı adı veya özel numara)
    if ((phoneNumber === 'admin' || phoneNumber === '5555555555') && password === '1') {
        const adminUser: User = {
            name: 'Süper',
            surname: 'Yönetici',
            phoneNumber: '5555555555',
            email: 'admin@system.com',
            isVerified: true,
            role: 'admin'
        };
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(adminUser));
        return { success: true, user: adminUser, message: "Yönetici paneline yönlendiriliyorsunuz..." };
    }

    // 2. NORMAL KULLANICI KONTROLÜ
    const users = getUsers();
    const user = users.find(u => u.phoneNumber === phoneNumber && u.password === password);

    if (!user) {
      return { success: false, message: "Cep numarası veya şifre hatalı." };
    }

    const safeUser = { ...user, role: user.role || 'user' };
    delete safeUser.password;
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
    return { success: true, user: safeUser, message: "Giriş başarılı." };
  },

  logout: () => {
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  demoLogin: (): User => {
    const demoUser: User = {
      name: 'Misafir',
      surname: 'Kullanıcı',
      phoneNumber: '05000000000',
      email: 'demo@akillimutfak.app',
      isVerified: true,
      role: 'user'
    };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(demoUser));
    return demoUser;
  },

  facebookLogin: (): User => {
    const fbUsers = getUsers();
    const fbPhone = '05329998877';
    let user = fbUsers.find(u => u.phoneNumber === fbPhone);
    if (!user) {
      user = {
        name: 'Can',
        surname: 'Demir',
        phoneNumber: fbPhone,
        email: 'can.demir@facebook.com',
        isVerified: true,
        role: 'user'
      };
      fbUsers.push(user);
      saveUsers(fbUsers);
    }
    const safeUser = { ...user };
    delete safeUser.password;
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
    return safeUser;
  },

  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem(CURRENT_USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  },

  // --- ANALİZ VERİLERİ (MOCK) ---
  getAnalyticsData: (): AnalyticsData => {
      return {
          totalUsers: getUsers().length + 142,
          activeUsersToday: 24,
          totalScans: 1893,
          recipesSaved: 456,
          buttonClicks: [
              { name: "Fotoğraf Yükle", count: 850, color: "bg-blue-500" },
              { name: "Tarif Oluştur", count: 720, color: "bg-green-500" },
              { name: "Favorilere Ekle", count: 450, color: "bg-red-500" },
              { name: "Kiler Ekleme", count: 310, color: "bg-purple-500" },
              { name: "Fiş Analizi", count: 120, color: "bg-yellow-500" }
          ],
          weeklyActivity: [
              { day: "Pzt", scans: 120 },
              { day: "Sal", scans: 145 },
              { day: "Çar", scans: 132 },
              { day: "Per", scans: 190 },
              { day: "Cum", scans: 240 },
              { day: "Cmt", scans: 310 },
              { day: "Paz", scans: 285 },
          ],
          recentLogs: [
              { time: "10:42", action: "Yeni Üyelik", user: "0532 *** ** 12" },
              { time: "10:38", action: "Buzdolabı Analizi", user: "0555 *** ** 99" },
              { time: "10:35", action: "Tarif Kaydetme", user: "0544 *** ** 34" },
              { time: "10:12", action: "Hatalı Giriş", user: "bilinmeyen_ip" },
              { time: "09:55", action: "Fiş Yükleme", user: "0533 *** ** 77" }
          ]
      };
  }
};
