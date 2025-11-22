import { useEffect, useState } from 'react';
import { ShoppingBag, Calendar, TrendingUp, Clock } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { supabase } from '../../lib/supabase';

export function AdminDashboard() {
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalReservations: 0,
    pendingOrders: 0,
    todayReservations: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const today = new Date().toISOString().split('T')[0];

    const [orders, reservations, pending, todayRes] = await Promise.all([
      supabase.from('orders').select('id', { count: 'exact', head: true }),
      supabase.from('reservations').select('id', { count: 'exact', head: true }),
      supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('reservations').select('id', { count: 'exact', head: true }).eq('reservation_date', today),
    ]);

    setStats({
      totalOrders: orders.count || 0,
      totalReservations: reservations.count || 0,
      pendingOrders: pending.count || 0,
      todayReservations: todayRes.count || 0,
    });
  };

  const statCards = [
    {
      title: t.admin.totalOrders,
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: 'bg-blue-500',
    },
    {
      title: t.admin.totalReservations,
      value: stats.totalReservations,
      icon: Calendar,
      color: 'bg-green-500',
    },
    {
      title: t.admin.pendingOrders,
      value: stats.pendingOrders,
      icon: Clock,
      color: 'bg-orange-500',
    },
    {
      title: t.admin.todayReservations,
      value: stats.todayReservations,
      icon: TrendingUp,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div>
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">
        {t.admin.dashboard}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm hover:shadow-lg transition-all duration-250"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
            <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
