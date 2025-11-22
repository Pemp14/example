import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import { Clock, User, Phone, MessageSquare, CheckCircle, ShoppingBag, X, ArrowRight } from 'lucide-react';

export function Checkout() {
  const navigate = useNavigate();
  const { items, total, clearCart } = useCart();
  const { language } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    pickupTime: '',
    comments: '',
  });

  const [errors, setErrors] = useState({
    customerName: '',
    customerPhone: '',
    pickupTime: '',
  });

  const validateForm = (): boolean => {
    const newErrors = {
      customerName: '',
      customerPhone: '',
      pickupTime: '',
    };

    if (formData.customerName.trim().length < 3) {
      newErrors.customerName = language === 'ro'
        ? 'Numele trebuie să conțină cel puțin 3 caractere'
        : language === 'ru'
        ? 'Имя должно содержать минимум 3 символа'
        : 'Name must contain at least 3 characters';
    }

    const phoneRegex = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
    if (!phoneRegex.test(formData.customerPhone.replace(/\s/g, ''))) {
      newErrors.customerPhone = language === 'ro'
        ? 'Introduceți un număr de telefon valid'
        : language === 'ru'
        ? 'Введите корректный номер телефона'
        : 'Enter a valid phone number';
    }

    if (!formData.pickupTime) {
      newErrors.pickupTime = language === 'ro'
        ? 'Selectați ora ridicării'
        : language === 'ru'
        ? 'Выберите время получения'
        : 'Select pickup time';
    }

    setErrors(newErrors);
    return !newErrors.customerName && !newErrors.customerPhone && !newErrors.pickupTime;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;
    if (items.length === 0) return;

    setLoading(true);

    try {
      let newOrderNumber = `ORD-${Date.now()}`;

      try {
        const orderNumberResult = await supabase.rpc('generate_order_number') as { data: string | null; error: any };
        if (orderNumberResult.data && typeof orderNumberResult.data === 'string') {
          newOrderNumber = orderNumberResult.data;
        }
      } catch (rpcError) {
        console.log('Using fallback order number generation:', rpcError);
      }

      const orderId = crypto.randomUUID();

      const { error: orderError } = await supabase
        .from('orders')
        // @ts-expect-error - Supabase type inference issue
        .insert([{
          id: orderId,
          order_number: newOrderNumber,
          customer_name: formData.customerName.trim(),
          customer_phone: formData.customerPhone.trim(),
          pickup_time: formData.pickupTime,
          total_amount: total,
          comments: formData.comments.trim(),
          status: 'pending',
          language: language,
        }]);

      if (orderError) {
        console.error('Order creation error:', orderError);
        throw orderError;
      }

      const orderItems = items.map(item => ({
        order_id: orderId,
        dish_id: item.id,
        dish_name: item.name,
        dish_price: item.price,
        quantity: item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        // @ts-expect-error - Supabase type inference issue
        .insert(orderItems);

      if (itemsError) {
        console.error('Order items creation error:', itemsError);
        throw itemsError;
      }

      setOrderNumber(newOrderNumber);
      setOrderSuccess(true);
      clearCart();
    } catch (error: any) {
      console.error('Error creating order:', error);
      const errorMessage = error?.message || 'Unknown error';
      alert(
        language === 'ro'
          ? `A apărut o eroare: ${errorMessage}. Vă rugăm să încercați din nou.`
          : language === 'ru'
          ? `Произошла ошибка: ${errorMessage}. Пожалуйста, попробуйте снова.`
          : `An error occurred: ${errorMessage}. Please try again.`
      );
    } finally {
      setLoading(false);
    }
  };

  const generateTimeSlots = () => {
    const slots = [];
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    for (let hour = 10; hour <= 22; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        if (hour === currentHour && minute <= currentMinute + 30) continue;
        if (hour < currentHour) continue;

        const timeString = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
        slots.push(timeString);
      }
    }

    return slots;
  };

  if (orderSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto relative animate-scale-in">
          <button
            onClick={() => navigate('/')}
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors z-10"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>

          <div className="p-6 md:p-12 text-center">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <CheckCircle className="w-10 h-10 md:w-12 md:h-12 text-white" strokeWidth={2.5} />
            </div>

            <h1 className="text-2xl md:text-4xl font-bold text-gray-900 mb-2">
              {language === 'ro' && 'Comandă înregistrată!'}
              {language === 'ru' && 'Заказ оформлен!'}
              {language === 'en' && 'Order Placed!'}
            </h1>

            <p className="text-sm md:text-base text-gray-600 mb-5">
              {language === 'ro' && 'Vă mulțumim pentru comandă'}
              {language === 'ru' && 'Спасибо за ваш заказ'}
              {language === 'en' && 'Thank you for your order'}
            </p>

            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-4 md:p-6 mb-5 border border-gray-200">
              <p className="text-xs md:text-sm text-gray-600 font-medium mb-1">
                {language === 'ro' && 'Numărul comenzii'}
                {language === 'ru' && 'Номер заказа'}
                {language === 'en' && 'Order Number'}
              </p>
              <p className="text-xl md:text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">{orderNumber}</p>
            </div>

            <div className="space-y-2 md:space-y-3 text-left mb-5">
              <div className="flex items-start gap-3 p-3 md:p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                <div className="w-7 h-7 md:w-8 md:h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-xs md:text-sm">1</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-0.5 text-xs md:text-sm">
                    {language === 'ro' && 'Вă vom contacta'}
                    {language === 'ru' && 'Мы вам позвоним'}
                    {language === 'en' && "We'll call you soon"}
                  </h3>
                  <p className="text-gray-600 text-[11px] md:text-xs leading-relaxed">
                    {language === 'ro' && 'Vă vom contacta pentru confirmare'}
                    {language === 'ru' && 'Мы свяжемся с вами для подтверждения'}
                    {language === 'en' && 'Our staff will contact you shortly to confirm your order'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 md:p-4 bg-amber-50/50 rounded-xl border border-amber-100">
                <div className="w-7 h-7 md:w-8 md:h-8 bg-amber-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-xs md:text-sm">2</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-0.5 text-xs md:text-sm">
                    {language === 'ro' && 'Pregătim comanda'}
                    {language === 'ru' && 'Готовим заказ'}
                    {language === 'en' && "We're preparing your order"}
                  </h3>
                  <p className="text-gray-600 text-[11px] md:text-xs leading-relaxed">
                    {language === 'ro' && 'Bucătarii pregătesc comanda dumneavoastră'}
                    {language === 'ru' && 'Наши повара приготовят ваш заказ'}
                    {language === 'en' && 'After confirmation, our chefs will prepare your order'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 md:p-4 bg-green-50/50 rounded-xl border border-green-100">
                <div className="w-7 h-7 md:w-8 md:h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-xs md:text-sm">3</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-0.5 text-xs md:text-sm">
                    {language === 'ro' && 'Ridicați comanda'}
                    {language === 'ru' && 'Заберите заказ'}
                    {language === 'en' && 'Pick up your order'}
                  </h3>
                  <p className="text-gray-600 text-[11px] md:text-xs leading-relaxed">
                    {language === 'ro' && `Veniți la ${formData.pickupTime} pentru ridicare`}
                    {language === 'ru' && `Приходите в ${formData.pickupTime} за заказом`}
                    {language === 'en' && `Come at ${formData.pickupTime} to pick up your order`}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2 md:space-y-3">
              <button
                onClick={() => navigate('/menu')}
                className="w-full bg-gradient-to-r from-primary to-primary/90 text-white py-3 md:py-4 rounded-full font-semibold text-sm md:text-base hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
              >
                {language === 'ro' && 'Înapoi la meniu'}
                {language === 'ru' && 'В меню'}
                {language === 'en' && 'Back to menu'}
              </button>

              <button
                onClick={() => navigate('/')}
                className="w-full bg-gray-100 text-gray-700 py-3 md:py-4 rounded-full font-semibold text-sm md:text-base hover:bg-gray-200 transition-colors"
              >
                {language === 'ro' && 'Pagina principală'}
                {language === 'ru' && 'На главную'}
                {language === 'en' && 'Home page'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 pb-20 px-4">
        <div className="max-w-2xl mx-auto text-center py-20">
          <ShoppingBag className="w-24 h-24 text-gray-300 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            {language === 'ro' && 'Coșul este gol'}
            {language === 'ru' && 'Корзина пуста'}
            {language === 'en' && 'Cart is empty'}
          </h2>
          <p className="text-gray-600 mb-8">
            {language === 'ro' && 'Adăugați mâncăruri în coș pentru a continua'}
            {language === 'ru' && 'Добавьте блюда в корзину чтобы продолжить'}
            {language === 'en' && 'Add dishes to cart to continue'}
          </p>
          <button
            onClick={() => navigate('/menu')}
            className="bg-amber-600 text-white px-8 py-4 rounded-full font-semibold hover:bg-amber-700 transition-colors"
          >
            {language === 'ro' && 'Mergi la meniu'}
            {language === 'ru' && 'Перейти в меню'}
            {language === 'en' && 'Go to menu'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-3">
            {language === 'ro' && 'Ridicare din restaurant'}
            {language === 'ru' && 'Самовывоз из ресторана'}
            {language === 'en' && 'Restaurant Pickup'}
          </h1>
          <p className="text-base md:text-lg text-gray-600">
            {language === 'ro' && 'Completați formularul pentru a confirma comanda'}
            {language === 'ru' && 'Заполните форму для подтверждения заказа'}
            {language === 'en' && 'Fill out the form to confirm your order'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-sm p-6 md:p-8 space-y-5">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <User size={18} />
                  {language === 'ro' && 'Numele dumneavoastră'}
                  {language === 'ru' && 'Ваше имя'}
                  {language === 'en' && 'Your name'}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition-all ${
                    errors.customerName ? 'border-red-500 bg-red-50/50' : 'border-gray-300'
                  }`}
                  placeholder={language === 'ro' ? 'Ion Popescu' : language === 'ru' ? 'Иван Иванов' : 'John Doe'}
                />
                {errors.customerName && (
                  <p className="text-red-500 text-sm mt-1">{errors.customerName}</p>
                )}
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Phone size={18} />
                  {language === 'ro' && 'Număr de telefon'}
                  {language === 'ru' && 'Номер телефона'}
                  {language === 'en' && 'Phone number'}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={formData.customerPhone}
                  onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                  className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition-all ${
                    errors.customerPhone ? 'border-red-500 bg-red-50/50' : 'border-gray-300'
                  }`}
                  placeholder="+373 600 000 00"
                />
                {errors.customerPhone && (
                  <p className="text-red-500 text-sm mt-1">{errors.customerPhone}</p>
                )}
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Clock size={18} />
                  {language === 'ro' && 'Ora ridicării'}
                  {language === 'ru' && 'Время получения'}
                  {language === 'en' && 'Pickup time'}
                  <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={formData.pickupTime}
                  onChange={(e) => setFormData({ ...formData, pickupTime: e.target.value })}
                  className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-white ${
                    errors.pickupTime ? 'border-red-500 bg-red-50/50' : 'border-gray-300'
                  }`}
                >
                  <option value="">
                    {language === 'ro' && 'Selectați ora'}
                    {language === 'ru' && 'Выберите время'}
                    {language === 'en' && 'Select time'}
                  </option>
                  {generateTimeSlots().map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
                {errors.pickupTime && (
                  <p className="text-red-500 text-sm mt-1">{errors.pickupTime}</p>
                )}
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <MessageSquare size={18} />
                  {language === 'ro' && 'Comentarii (opțional)'}
                  {language === 'ru' && 'Комментарий (необязательно)'}
                  {language === 'en' && 'Comments (optional)'}
                </label>
                <textarea
                  value={formData.comments}
                  onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary resize-none transition-all"
                  placeholder={language === 'ro' ? 'Cerințe speciale...' : language === 'ru' ? 'Особые пожелания...' : 'Special requests...'}
                />
              </div>

              <div className="flex justify-center" style={{ marginTop: '5%' }}>
                <button
                  type="submit"
                  disabled={loading}
                  className="action-button action-button--primary action-button--xl"
                  style={{
                    padding: '22px 43px',
                    fontSize: '22px',
                    '--radius': '18px'
                  } as React.CSSProperties}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '-2px' }}>
                    <ArrowRight size={22} />
                    {loading ? (
                      language === 'ro' ? 'Se procesează...' : language === 'ru' ? 'Обработка...' : 'Processing...'
                    ) : (
                      language === 'ro' ? 'Confirmă comanda' : language === 'ru' ? 'Подтвердить заказ' : 'Confirm order'
                    )}
                  </span>
                </button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-sm p-6 sticky top-24 border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 mb-4 pb-3 border-b border-gray-100">
                {language === 'ro' && 'Rezumatul comenzii'}
                {language === 'ru' && 'Итого заказа'}
                {language === 'en' && 'Order summary'}
              </h3>

              <div className="space-y-3 mb-5">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between items-start gap-3">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.name}</p>
                      <p className="text-xs text-gray-500">× {item.quantity}</p>
                    </div>
                    <span className="text-sm font-semibold text-gray-900 whitespace-nowrap">
                      {(item.price * item.quantity).toFixed(2)} MDL
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 pt-4 mb-5">
                <div className="flex justify-between items-center">
                  <span className="text-base font-bold text-gray-900">
                    {language === 'ro' && 'Total'}
                    {language === 'ru' && 'Итого'}
                    {language === 'en' && 'Total'}
                  </span>
                  <span className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                    {total.toFixed(2)} MDL
                  </span>
                </div>
              </div>

              <div className="p-4 bg-gradient-to-br from-primary/5 to-primary/10 rounded-2xl border border-primary/20">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Phone className="w-4 h-4 text-primary" />
                  </div>
                  <p className="text-xs leading-relaxed text-gray-700">
                    {language === 'ro' && 'Vă vom contacta în câteva minute pentru a confirma comanda'}
                    {language === 'ru' && 'Мы свяжемся с вами в течение нескольких минут для подтверждения заказа'}
                    {language === 'en' && "We'll contact you within a few minutes to confirm your order"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
