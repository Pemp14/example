import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Phone, Mail, Clock, Users, Calendar, X, ArrowRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import logo1 from '../assets/icons/Map.png';
import logo2 from '../assets/icons/gmail.png';
import logo3 from '../assets/icons/Phone.png';
import logo4 from '../assets/icons/Time.png';



export function Reservation() {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const [submitted, setSubmitted] = useState(false);
  const today = new Date();
  const maxDate = new Date();
  maxDate.setDate(today.getDate() + 28); // 4 weeks ahead

  const [formData, setFormData] = useState({ name: '', phone: '', email: '', date: '', time: '', guests: '2', specialRequests: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // @ts-expect-error - Supabase type inference issue
      await supabase.from('reservations').insert([{
        customer_name: formData.name,
        customer_phone: formData.phone,
        customer_email: formData.email,
        reservation_date: formData.date,
        reservation_time: formData.time,
        guests_count: parseInt(formData.guests),
        special_requests: formData.specialRequests || null,
        language,
      }]);
      setSubmitted(true);
    } catch (error) {
      console.error(error);
      alert(t.common.error);
    }
  };

  if (submitted) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full relative animate-scale-in">
          <button
            onClick={() => navigate('/')}
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>

          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <CheckCircle className="w-10 h-10 text-white" strokeWidth={2.5} />
            </div>

            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.reservation.success}</h2>
            <p className="text-sm text-gray-600 mb-6">{t.reservation.confirmationMessage}</p>

            <button
              onClick={() => navigate('/')}
              className="w-full bg-gradient-to-r from-primary to-primary/90 text-white py-3 rounded-full font-semibold hover:shadow-xl transition-all duration-300"
            >
              {t.nav.home}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-20">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-3">{t.reservation.title}</h1>
          <p className="text-base md:text-lg text-gray-600">{t.reservation.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl shadow-sm p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Users size={18} />
                  {t.reservation.name}
                </label>
                <input
                  type="text"
                  placeholder={t.reservation.name}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                    <Phone size={18} />
                    {t.reservation.phone}
                  </label>
                  <input
                    type="tel"
                    placeholder="+373 60 000 000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                    <Mail size={18} />
                    {t.reservation.email}
                  </label>
                  <input
                    type="email"
                    placeholder="email@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                    <Calendar size={18} />
                    {t.reservation.date}
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    min={today.toISOString().split('T')[0]}
                    max={maxDate.toISOString().split('T')[0]}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                    <Clock size={18} />
                    {t.reservation.time}
                  </label>
                  <input
                    type="time"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Users size={18} />
                  {t.reservation.guestsQuestion}
                </label>
                <select
                  value={formData.guests}
                  onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                >
                  {[...Array(10)].map((_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  {t.reservation.specialRequests}
                </label>
                <textarea
                  placeholder={t.reservation.specialRequestsPlaceholder}
                  value={formData.specialRequests}
                  onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  rows={3}
                />
              </div>

              <div className="flex justify-center" style={{ marginTop: '5%' }}>
                <button
                  type="submit"
                  className="action-button action-button--primary action-button--xl"
                  style={{
                    padding: '22px 43px',
                    fontSize: '22px',
                    '--radius': '18px'
                  } as React.CSSProperties}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '-2px' }}>
                    <ArrowRight size={22} />
                    {t.reservation.submit}
                  </span>
                </button>
              </div>
            </form>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-3xl shadow-sm p-6 md:p-8 space-y-5">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{t.contact.title}</h2>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-transparent rounded-full flex items-center justify-center flex-shrink-0">
                <img src={logo1} alt="Map icon" className="w-7 h-7 object-contain" />

                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1 text-sm">{t.contact.address}</h3>
                  <p className="text-gray-600 text-sm">str. Ștefan cel Mare 123, Chișinău, Moldova</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-transparent rounded-full flex items-center justify-center flex-shrink-0">
                <img src={logo3} alt="Phone icon" className="w-7 h-7 object-contain" />

                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1 text-sm">{t.contact.phone}</h3>
                  <a href="tel:+37360123456" className="text-gray-600 text-sm hover:text-primary transition-colors">
                    +373 60 123 456
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-transparent rounded-full flex items-center justify-center flex-shrink-0">
                <img src={logo2} alt="Mail icon" className="w-7 h-7 object-contain" />

                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1 text-sm">{t.contact.email}</h3>
                  <a href="mailto:info@cinar.md" className="text-gray-600 text-sm hover:text-primary transition-colors">
                    info@cinar.md
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-transparent rounded-full flex items-center justify-center flex-shrink-0">
                <img src={logo4} alt="Time icon" className="w-7 h-7 object-contain" />

                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1 text-sm">{t.contact.hours}</h3>
                  <p className="text-gray-600 text-sm">{t.contact.hoursValue}</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl overflow-hidden shadow-sm h-64 md:h-80">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2719.5!2d28.8357!3d47.0105!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDfCsDAwJzM3LjgiTiAyOMKwNTAnMDguNSJF!5e0!3m2!1sen!2s!4v1234567890"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
              ></iframe>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
