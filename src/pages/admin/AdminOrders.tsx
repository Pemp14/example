import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Eye, X, Plus, Trash2, Phone, Clock, User } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  pickup_time: string;
  total_amount: number;
  comments: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  language: string;
  created_at: string;
}

interface OrderItem {
  id: string;
  order_id: string;
  dish_id: string | null;
  dish_name: string;
  dish_price: number;
  quantity: number;
}

interface Dish {
  id: string;
  name_ro: string;
  name_ru: string;
  name_en: string;
  price: number;
}

export function AdminOrders() {
  const { t } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [showAddDish, setShowAddDish] = useState(false);
  const [selectedDishId, setSelectedDishId] = useState('');
  const [dishQuantity, setDishQuantity] = useState(1);

  useEffect(() => {
    loadOrders();
    loadDishes();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) setOrders(data);
    setLoading(false);
  };

  const loadDishes = async () => {
    const { data } = await supabase
      .from('dishes')
      .select('id, name_ro, name_ru, name_en, price')
      .eq('is_active', true);

    if (data) setDishes(data);
  };

  const loadOrderItems = async (orderId: string) => {
    const { data } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', orderId);

    if (data) setOrderItems(data);
  };

  const viewOrderDetails = async (order: Order) => {
    setSelectedOrder(order);
    await loadOrderItems(order.id);
  };

  const updateOrderStatus = async (id: string, status: string) => {
    // @ts-expect-error - Supabase type inference issue
    await supabase.from('orders').update({ status }).eq('id', id);
    loadOrders();
    if (selectedOrder?.id === id) {
      setSelectedOrder({ ...selectedOrder, status: status as any });
    }
  };

  const deleteOrder = async (id: string) => {
    if (!confirm('Вы уверены, что хотите удалить этот заказ?')) return;

    await supabase.from('order_items').delete().eq('order_id', id);
    await supabase.from('orders').delete().eq('id', id);

    loadOrders();
    if (selectedOrder?.id === id) {
      setSelectedOrder(null);
    }
  };

  const deleteOrderItem = async (itemId: string) => {
    if (!confirm(t.admin.confirmDeleteItem)) return;

    await supabase.from('order_items').delete().eq('id', itemId);

    const newItems = orderItems.filter(item => item.id !== itemId);
    setOrderItems(newItems);

    const newTotal = newItems.reduce((sum, item) => sum + item.dish_price * item.quantity, 0);
    // @ts-expect-error - Supabase type inference issue
    await supabase.from('orders').update({ total_amount: newTotal }).eq('id', selectedOrder!.id);

    if (selectedOrder) {
      setSelectedOrder({ ...selectedOrder, total_amount: newTotal });
    }

    loadOrders();
  };

  const addDishToOrder = async () => {
    if (!selectedDishId || !selectedOrder) return;

    const dish = dishes.find(d => d.id === selectedDishId);
    if (!dish) return;

    // @ts-expect-error - Supabase type inference issue
    const { error } = await supabase.from('order_items').insert([{
      order_id: selectedOrder.id,
      dish_id: dish.id,
      dish_name: dish.name_ru,
      dish_price: dish.price,
      quantity: dishQuantity,
    }]);

    if (error) {
      alert('Ошибка при добавлении блюда');
      return;
    }

    await loadOrderItems(selectedOrder.id);

    const newTotal = [...orderItems, {
      id: '',
      order_id: selectedOrder.id,
      dish_id: dish.id,
      dish_name: dish.name_ru,
      dish_price: dish.price,
      quantity: dishQuantity,
    }].reduce((sum, item) => sum + item.dish_price * item.quantity, 0);

    // @ts-expect-error - Supabase type inference issue
    await supabase.from('orders').update({ total_amount: newTotal }).eq('id', selectedOrder.id);
    setSelectedOrder({ ...selectedOrder, total_amount: newTotal });

    setShowAddDish(false);
    setSelectedDishId('');
    setDishQuantity(1);
    loadOrders();
  };

  const updateItemQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;

    // @ts-expect-error - Supabase type inference issue
    await supabase.from('order_items').update({ quantity: newQuantity }).eq('id', itemId);

    const updatedItems = orderItems.map(item =>
      item.id === itemId ? { ...item, quantity: newQuantity } : item
    );
    setOrderItems(updatedItems);

    const newTotal = updatedItems.reduce((sum, item) => sum + item.dish_price * item.quantity, 0);
    // @ts-expect-error - Supabase type inference issue
    await supabase.from('orders').update({ total_amount: newTotal }).eq('id', selectedOrder!.id);

    if (selectedOrder) {
      setSelectedOrder({ ...selectedOrder, total_amount: newTotal });
    }

    loadOrders();
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    confirmed: 'bg-blue-100 text-blue-800 border-blue-300',
    cancelled: 'bg-red-100 text-red-800 border-red-300',
    completed: 'bg-green-100 text-green-800 border-green-300',
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return t.admin.pending;
      case 'confirmed': return t.admin.confirmed;
      case 'cancelled': return t.admin.cancelled;
      case 'completed': return t.admin.completed;
      default: return status;
    }
  };

  if (loading) {
    return <div className="p-8">{t.common.loading}</div>;
  }

  return (
    <div>
      <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-4 sm:mb-6">{t.admin.ordersManagement}</h1>

      {/* Desktop Table */}
      <div className="hidden lg:block bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t.admin.orderNumber}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t.admin.customer}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t.admin.phone}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t.admin.time}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t.admin.amount}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t.admin.status}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t.admin.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-mono text-sm">{order.order_number}</td>
                <td className="px-6 py-4">{order.customer_name}</td>
                <td className="px-6 py-4">{order.customer_phone}</td>
                <td className="px-6 py-4">{order.pickup_time}</td>
                <td className="px-6 py-4 font-semibold">{order.total_amount.toFixed(2)} MDL</td>
                <td className="px-6 py-4">
                  <select
                    value={order.status}
                    onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                    className={`px-3 py-1 rounded-full text-sm font-semibold border-2 ${statusColors[order.status]}`}
                  >
                    <option value="pending">{t.admin.pending}</option>
                    <option value="confirmed">{t.admin.confirmed}</option>
                    <option value="cancelled">{t.admin.cancelled}</option>
                    <option value="completed">{t.admin.completed}</option>
                  </select>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => viewOrderDetails(order)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      onClick={() => deleteOrder(order.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {orders.length === 0 && (
          <div className="text-center py-12 text-gray-500">
{t.admin.noOrders}
          </div>
        )}
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="bg-white rounded-xl shadow p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="font-mono text-sm font-semibold text-gray-900">{order.order_number}</div>
                <div className="text-sm text-gray-600 mt-1">{order.customer_name}</div>
              </div>
              <select
                value={order.status}
                onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                className={`px-2 py-1 rounded-full text-xs font-semibold border-2 ${statusColors[order.status]}`}
              >
                <option value="pending">В ожидании</option>
                <option value="confirmed">Подтверждено</option>
                <option value="cancelled">Отменено</option>
                <option value="completed">Завершено</option>
              </select>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <Phone size={16} />
                <span>{order.customer_phone}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Clock size={16} />
                <span>{order.pickup_time}</span>
              </div>
            </div>

            <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-200">
              <span className="text-lg font-bold text-gray-900">{order.total_amount.toFixed(2)} MDL</span>
              <div className="flex gap-2">
                <button
                  onClick={() => viewOrderDetails(order)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <Eye size={18} />
                  <span className="text-sm font-medium">{t.admin.details}</span>
                </button>
                <button
                  onClick={() => deleteOrder(order.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {orders.length === 0 && (
          <div className="text-center py-12 text-gray-500">
{t.admin.noOrders}
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-4 sm:p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <h2 className="text-lg sm:text-2xl font-bold">{t.admin.orderDetails} {selectedOrder.order_number}</h2>
              <button onClick={() => setSelectedOrder(null)} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4 sm:mb-6 p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2">
                <User size={18} className="text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">{t.admin.customer}</p>
                  <p className="font-semibold">{selectedOrder.customer_name}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={18} className="text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">{t.admin.phone}</p>
                  <p className="font-semibold">{selectedOrder.customer_phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={18} className="text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">{t.admin.time}</p>
                  <p className="font-semibold">{selectedOrder.pickup_time}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className={`px-3 py-1 rounded-full text-sm font-semibold border-2 ${statusColors[selectedOrder.status]}`}>
                  {getStatusLabel(selectedOrder.status)}
                </div>
              </div>
            </div>

            {selectedOrder.comments && (
              <div className="mb-6 p-4 bg-blue-50 rounded-xl">
                <p className="text-sm text-gray-600 mb-1">Комментарий:</p>
                <p className="text-gray-900">{selectedOrder.comments}</p>
              </div>
            )}

            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold">Состав заказа</h3>
              <button
                onClick={() => setShowAddDish(true)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Plus size={18} />
                {t.admin.addDishToOrder}
              </button>
            </div>

            {showAddDish && (
              <div className="mb-4 p-4 bg-gray-50 rounded-xl">
                <h4 className="font-semibold mb-3">Добавить новое блюдо</h4>
                <div className="flex gap-3">
                  <select
                    value={selectedDishId}
                    onChange={(e) => setSelectedDishId(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">{t.admin.selectDish}</option>
                    {dishes.map((dish) => (
                      <option key={dish.id} value={dish.id}>
                        {dish.name_ru} - {dish.price.toFixed(2)} MDL
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={dishQuantity}
                    onChange={(e) => setDishQuantity(parseInt(e.target.value))}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <button
                    onClick={addDishToOrder}
                    disabled={!selectedDishId}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    Добавить
                  </button>
                  <button
                    onClick={() => {
                      setShowAddDish(false);
                      setSelectedDishId('');
                      setDishQuantity(1);
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                  >
                    Отмена
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3 mb-6">
              {orderItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div className="flex-1">
                    <h4 className="font-semibold">{item.dish_name}</h4>
                    <p className="text-sm text-gray-600">{item.dish_price.toFixed(2)} MDL</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-lg">
                      <button
                        onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                        className="text-gray-600 hover:text-gray-900"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                        className="text-gray-600 hover:text-gray-900"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-bold w-24 text-right">
                      {(item.dish_price * item.quantity).toFixed(2)} MDL
                    </span>
                    <button
                      onClick={() => deleteOrderItem(item.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center">
                <span className="text-xl font-bold">{t.admin.total}:</span>
                <span className="text-2xl font-bold text-amber-600">
                  {selectedOrder.total_amount.toFixed(2)} MDL
                </span>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              {selectedOrder.status === 'pending' && (
                <button
                  onClick={() => updateOrderStatus(selectedOrder.id, 'confirmed')}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700"
                >
                  Подтвердить заказ
                </button>
              )}
              {selectedOrder.status !== 'cancelled' && selectedOrder.status !== 'completed' && (
                <button
                  onClick={() => updateOrderStatus(selectedOrder.id, 'cancelled')}
                  className="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700"
                >
                  Отменить заказ
                </button>
              )}
              {selectedOrder.status === 'confirmed' && (
                <button
                  onClick={() => updateOrderStatus(selectedOrder.id, 'completed')}
                  className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700"
                >
                  Завершить заказ
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
