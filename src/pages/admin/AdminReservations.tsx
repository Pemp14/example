import { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { supabase } from '../../lib/supabase';
import { Calendar, Clock, Users, Phone, MessageSquare, Trash2 } from 'lucide-react';

interface Reservation {
  id: string;
  customer_name: string;
  customer_phone: string;
  reservation_date: string;
  reservation_time: string;
  guests_count: number;
  status: string;
  special_requests: string;
}

export function AdminReservations() {
  const { t } = useLanguage();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReservations();
  }, []);

  const loadReservations = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('reservations')
      .select('*')
      .order('reservation_date', { ascending: false });

    if (data) {
      setReservations(data);
    }
    setLoading(false);
  };

  const updateStatus = async (id: string, status: string) => {
    // @ts-expect-error - Supabase type inference issue
    await supabase.from('reservations').update({ status }).eq('id', id);
    loadReservations();
  };

  const deleteReservation = async (id: string) => {
    if (!confirm('Вы уверены, что хотите удалить эту бронь?')) return;

    await supabase.from('reservations').delete().eq('id', id);
    loadReservations();
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    completed: 'bg-gray-100 text-gray-800',
  };

  if (loading) {
    return <div className="text-center py-12">{t.common.loading}</div>;
  }

  return (
    <div>
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">
        {t.admin.reservations}
      </h2>

      {/* Desktop Table */}
      <div className="hidden lg:block bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                  Customer
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                  Date & Time
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                  Guests
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                  {t.admin.status}
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                  {t.admin.actions}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {reservations.map((reservation) => (
                <tr key={reservation.id} className="hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">
                      {reservation.customer_name}
                    </div>
                    <div className="flex items-center gap-1 text-sm font-semibold text-orange-600 mt-1">
                      <Phone size={14} />
                      {reservation.customer_phone}
                    </div>
                    {reservation.special_requests && (
                      <div className="flex items-start gap-1 mt-2 text-xs bg-yellow-50 text-yellow-800 p-2 rounded-lg border border-yellow-200">
                        <MessageSquare size={12} className="mt-0.5 flex-shrink-0" />
                        <span className="font-medium">{reservation.special_requests}</span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {new Date(reservation.reservation_date).toLocaleDateString()}
                    </div>
                    <div className="text-sm text-gray-500">
                      {reservation.reservation_time}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {reservation.guests_count}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        statusColors[reservation.status]
                      }`}
                    >
                      {reservation.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <select
                        value={reservation.status}
                        onChange={(e) => updateStatus(reservation.id, e.target.value)}
                        className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="completed">Completed</option>
                      </select>
                      <button
                        onClick={() => deleteReservation(reservation.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-4">
        {reservations.map((reservation) => (
          <div key={reservation.id} className="bg-white rounded-xl shadow p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="font-semibold text-gray-900">{reservation.customer_name}</div>
                <div className="flex items-center gap-1 text-sm font-semibold text-orange-600 mt-1">
                  <Phone size={14} />
                  <span>{reservation.customer_phone}</span>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  statusColors[reservation.status]
                }`}
              >
                {reservation.status}
              </span>
            </div>

            {reservation.special_requests && (
              <div className="flex items-start gap-2 mb-3 text-xs bg-yellow-50 text-yellow-800 p-3 rounded-lg border border-yellow-200">
                <MessageSquare size={14} className="mt-0.5 flex-shrink-0" />
                <span className="font-medium">{reservation.special_requests}</span>
              </div>
            )}

            <div className="space-y-2 text-sm mb-3">
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar size={16} />
                <span>{new Date(reservation.reservation_date).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Clock size={16} />
                <span>{reservation.reservation_time}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Users size={16} />
                <span>{reservation.guests_count} guests</span>
              </div>
            </div>

            <div className="flex gap-2">
              <select
                value={reservation.status}
                onChange={(e) => updateStatus(reservation.id, e.target.value)}
                className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
                <option value="completed">Completed</option>
              </select>
              <button
                onClick={() => deleteReservation(reservation.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
