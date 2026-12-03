import React, { useEffect, useState } from 'react';
import { 
    LayoutDashboard, Users, Activity, BarChart3, PieChart, 
    Download, LogOut, ArrowUp, ArrowDown, MousePointer2, 
    FileText, Zap 
} from 'lucide-react';
import { User, AnalyticsData } from '../types';
import { authService } from '../services/authService';

interface AdminDashboardProps {
    user: User;
    onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, onLogout }) => {
    const [data, setData] = useState<AnalyticsData | null>(null);

    useEffect(() => {
        // Verileri yükle
        const analytics = authService.getAnalyticsData();
        setData(analytics);
    }, []);

    if (!data) return <div className="min-h-screen flex items-center justify-center">Yükleniyor...</div>;

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans flex">
            
            {/* Sidebar */}
            <aside className="w-64 bg-gray-800 border-r border-gray-700 hidden md:flex flex-col">
                <div className="p-6 border-b border-gray-700">
                    <div className="flex items-center space-x-2 text-chef-500">
                        <LayoutDashboard className="w-8 h-8" />
                        <h1 className="text-xl font-bold text-white">Admin<span className="text-chef-500">Panel</span></h1>
                    </div>
                </div>
                <nav className="flex-grow p-4 space-y-2">
                    <div className="flex items-center px-4 py-3 bg-gray-700 rounded-xl text-white font-medium cursor-pointer">
                        <Activity className="w-5 h-5 mr-3" />
                        Genel Bakış
                    </div>
                    <div className="flex items-center px-4 py-3 text-gray-400 hover:bg-gray-700/50 hover:text-white rounded-xl cursor-pointer transition-colors">
                        <Users className="w-5 h-5 mr-3" />
                        Kullanıcılar
                    </div>
                    <div className="flex items-center px-4 py-3 text-gray-400 hover:bg-gray-700/50 hover:text-white rounded-xl cursor-pointer transition-colors">
                        <FileText className="w-5 h-5 mr-3" />
                        Raporlar
                    </div>
                    <div className="flex items-center px-4 py-3 text-gray-400 hover:bg-gray-700/50 hover:text-white rounded-xl cursor-pointer transition-colors">
                        <PieChart className="w-5 h-5 mr-3" />
                        Analitik
                    </div>
                </nav>
                <div className="p-4 border-t border-gray-700">
                    <button onClick={onLogout} className="flex items-center w-full px-4 py-2 text-red-400 hover:bg-red-900/20 rounded-lg transition-colors">
                        <LogOut className="w-5 h-5 mr-3" />
                        Çıkış Yap
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto">
                {/* Header (Mobile & Desktop) */}
                <header className="bg-gray-800/50 backdrop-blur-md border-b border-gray-700 p-6 flex justify-between items-center sticky top-0 z-20">
                    <h2 className="text-2xl font-bold">Panel Özeti</h2>
                    <div className="flex items-center space-x-4">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm text-gray-400">Hoşgeldin,</p>
                            <p className="font-bold">{user.name} {user.surname}</p>
                        </div>
                        <div className="w-10 h-10 bg-chef-600 rounded-full flex items-center justify-center font-bold">
                            {user.name.charAt(0)}
                        </div>
                    </div>
                </header>

                <div className="p-6 md:p-8 space-y-8">
                    
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard 
                            title="Toplam Kullanıcı" 
                            value={data.totalUsers} 
                            icon={<Users className="w-6 h-6 text-blue-400" />} 
                            trend="+12%" 
                            trendUp={true} 
                        />
                        <StatCard 
                            title="Günlük Aktif" 
                            value={data.activeUsersToday} 
                            icon={<Zap className="w-6 h-6 text-yellow-400" />} 
                            trend="+5%" 
                            trendUp={true} 
                        />
                        <StatCard 
                            title="Toplam Analiz" 
                            value={data.totalScans} 
                            icon={<Activity className="w-6 h-6 text-green-400" />} 
                            trend="+28%" 
                            trendUp={true} 
                        />
                        <StatCard 
                            title="İndirilen Veriler" 
                            value="1.2 GB" 
                            icon={<Download className="w-6 h-6 text-purple-400" />} 
                            trend="-2%" 
                            trendUp={false} 
                        />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* Weekly Activity Chart (Simple CSS Bar Chart) */}
                        <div className="lg:col-span-2 bg-gray-800 rounded-2xl p-6 border border-gray-700 shadow-xl">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold flex items-center">
                                    <BarChart3 className="w-5 h-5 mr-2 text-chef-500" />
                                    Haftalık Etkileşim Grafiği
                                </h3>
                                <select className="bg-gray-700 border-none rounded-lg text-sm px-3 py-1">
                                    <option>Son 7 Gün</option>
                                    <option>Son 30 Gün</option>
                                </select>
                            </div>
                            <div className="h-64 flex items-end justify-between space-x-2">
                                {data.weeklyActivity.map((d, i) => {
                                    const height = Math.max(10, (d.scans / 350) * 100);
                                    return (
                                        <div key={i} className="flex flex-col items-center flex-1 group">
                                            <div className="relative w-full max-w-[40px] bg-gray-700 rounded-t-md hover:bg-chef-600 transition-all duration-300" style={{ height: `${height}%` }}>
                                                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-white text-gray-900 text-xs font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                                    {d.scans}
                                                </div>
                                            </div>
                                            <span className="text-xs text-gray-400 mt-2">{d.day}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Button Usage Stats */}
                        <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700 shadow-xl">
                            <h3 className="text-lg font-bold flex items-center mb-6">
                                <MousePointer2 className="w-5 h-5 mr-2 text-pink-500" />
                                En Çok Tıklananlar
                            </h3>
                            <div className="space-y-4">
                                {data.buttonClicks.map((btn, idx) => {
                                    const max = Math.max(...data.buttonClicks.map(b => b.count));
                                    const percent = (btn.count / max) * 100;
                                    return (
                                        <div key={idx}>
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="text-gray-300">{btn.name}</span>
                                                <span className="font-bold text-gray-400">{btn.count}</span>
                                            </div>
                                            <div className="w-full bg-gray-700 rounded-full h-2.5">
                                                <div className={`${btn.color} h-2.5 rounded-full`} style={{ width: `${percent}%` }}></div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Recent Logs Table */}
                    <div className="bg-gray-800 rounded-2xl border border-gray-700 shadow-xl overflow-hidden">
                        <div className="p-6 border-b border-gray-700">
                            <h3 className="text-lg font-bold">Son Sistem Hareketleri</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-gray-400">
                                <thead className="bg-gray-700/50 text-gray-200 uppercase text-xs">
                                    <tr>
                                        <th className="px-6 py-3">Zaman</th>
                                        <th className="px-6 py-3">İşlem</th>
                                        <th className="px-6 py-3">Kullanıcı</th>
                                        <th className="px-6 py-3">Durum</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-700">
                                    {data.recentLogs.map((log, i) => (
                                        <tr key={i} className="hover:bg-gray-700/30 transition-colors">
                                            <td className="px-6 py-4 font-mono">{log.time}</td>
                                            <td className="px-6 py-4 text-white font-medium">{log.action}</td>
                                            <td className="px-6 py-4">{log.user}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded text-xs font-bold ${log.action.includes('Hatalı') ? 'bg-red-900/50 text-red-400' : 'bg-green-900/50 text-green-400'}`}>
                                                    {log.action.includes('Hatalı') ? 'Başarısız' : 'Başarılı'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

// Helper Component for Stats
const StatCard = ({ title, value, icon, trend, trendUp }: any) => (
    <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 shadow-lg relative overflow-hidden group hover:border-gray-600 transition-all">
        <div className="flex justify-between items-start mb-4">
            <div>
                <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
                <h3 className="text-3xl font-bold text-white">{value}</h3>
            </div>
            <div className="p-3 bg-gray-700/50 rounded-xl group-hover:scale-110 transition-transform">
                {icon}
            </div>
        </div>
        <div className="flex items-center text-sm">
            <span className={`flex items-center font-bold ${trendUp ? 'text-green-400' : 'text-red-400'}`}>
                {trendUp ? <ArrowUp className="w-4 h-4 mr-1" /> : <ArrowDown className="w-4 h-4 mr-1" />}
                {trend}
            </span>
            <span className="text-gray-500 ml-2">geçen haftaya göre</span>
        </div>
    </div>
);

export default AdminDashboard;