import { type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useLanguage } from '../contexts/LanguageContext';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, updateQuantity, total } = useCart();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const pickupLabel =
    language === 'ro'
      ? 'Ridică din restaurant'
      : language === 'ru'
        ? 'Забрать из ресторана'
        : 'Pickup from restaurant';

  const renderChars = (text: string) =>
    text.split('').map((char, index) => {
      const displayChar = char === ' ' ? '\u00A0' : char;
      return (
        <span
          key={`${text}-${index}`}
          data-label={displayChar}
          style={{ '--i': index + 1 } as CSSProperties}
        >
          {displayChar}
        </span>
      );
    });

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />}
      <div className={`fixed top-0 right-0 h-full w-full sm:w-96 bg-white z-50 shadow-2xl transform transition-transform duration-250 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-xl font-bold">{t.cart.title}</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100"><X className="w-5 h-5" /></button>
          </div>
          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center">
              <ShoppingBag className="w-20 h-20 text-gray-300 mb-4" />
              <p className="text-gray-500">{t.cart.empty}</p>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="flex space-x-4 p-4 bg-gray-50 rounded-xl">
                    <img src={item.image_url || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=200'} alt={item.name} className="w-16 h-16 object-cover rounded-lg" />
                    <div className="flex-1">
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-sm text-gray-500">{item.weight}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center space-x-2 bg-white rounded-full p-1">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 rounded-full hover:bg-gray-100"><Minus className="w-4 h-4" /></button>
                          <span className="w-8 text-center text-sm">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 rounded-full hover:bg-gray-100"><Plus className="w-4 h-4" /></button>
                        </div>
                        <span className="font-bold text-primary">{(item.price * item.quantity).toFixed(2)} {t.common.mdl}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t p-6 flex flex-col gap-4">
                <div className="flex justify-between text-lg font-bold mb-4">
                  <span>{t.cart.total}</span>
                  <span className="text-amber-600">{total.toFixed(2)} {t.common.mdl}</span>
                </div>
                <div className='mt-4'>

                <button
                  onClick={() => { navigate('/checkout'); onClose(); }}
                  className="delivery-button delivery-button--pickup w-full"
                  aria-label={pickupLabel}
                >
                  <div className="delivery-button__bg"></div>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 342 208"
                    height="208"
                    width="342"
                    className="delivery-button__splash"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeWidth="3"
                      d="M54.1054 99.7837C54.1054 99.7837 40.0984 90.7874 26.6893 97.6362C13.2802 104.485 1.5 97.6362 1.5 97.6362"
                    ></path>
                    <path
                      strokeLinecap="round"
                      strokeWidth="3"
                      d="M285.273 99.7841C285.273 99.7841 299.28 90.7879 312.689 97.6367C326.098 104.486 340.105 95.4893 340.105 95.4893"
                    ></path>
                    <path
                      strokeLinecap="round"
                      strokeWidth="3"
                      strokeOpacity="0.3"
                      d="M281.133 64.9917C281.133 64.9917 287.96 49.8089 302.934 48.2295C317.908 46.6501 319.712 36.5272 319.712 36.5272"
                    ></path>
                    <path
                      strokeLinecap="round"
                      strokeWidth="3"
                      strokeOpacity="0.3"
                      d="M281.133 138.984C281.133 138.984 287.96 154.167 302.934 155.746C317.908 157.326 319.712 167.449 319.712 167.449"
                    ></path>
                    <path
                      strokeLinecap="round"
                      strokeWidth="3"
                      d="M230.578 57.4476C230.578 57.4476 225.785 41.5051 236.061 30.4998C246.337 19.4945 244.686 12.9998 244.686 12.9998"
                    ></path>
                    <path
                      strokeLinecap="round"
                      strokeWidth="3"
                      d="M230.578 150.528C230.578 150.528 225.785 166.471 236.061 177.476C246.337 188.481 244.686 194.976 244.686 194.976"
                    ></path>
                    <path
                      strokeLinecap="round"
                      strokeWidth="3"
                      strokeOpacity="0.3"
                      d="M170.392 57.0278C170.392 57.0278 173.89 42.1322 169.571 29.54C165.252 16.9478 168.751 2.05227 168.751 2.05227"
                    ></path>
                    <path
                      strokeLinecap="round"
                      strokeWidth="3"
                      strokeOpacity="0.3"
                      d="M170.392 150.948C170.392 150.948 173.89 165.844 169.571 178.436C165.252 191.028 168.751 205.924 168.751 205.924"
                    ></path>
                    <path
                      strokeLinecap="round"
                      strokeWidth="3"
                      d="M112.609 57.4476C112.609 57.4476 117.401 41.5051 107.125 30.4998C96.8492 19.4945 98.5 12.9998 98.5 12.9998"
                    ></path>
                    <path
                      strokeLinecap="round"
                      strokeWidth="3"
                      d="M112.609 150.528C112.609 150.528 117.401 166.471 107.125 177.476C96.8492 188.481 98.5 194.976 98.5 194.976"
                    ></path>
                    <path
                      strokeLinecap="round"
                      strokeWidth="3"
                      strokeOpacity="0.3"
                      d="M62.2941 64.9917C62.2941 64.9917 55.4671 49.8089 40.4932 48.2295C25.5194 46.6501 23.7159 36.5272 23.7159 36.5272"
                    ></path>
                    <path
                      strokeLinecap="round"
                      strokeWidth="3"
                      strokeOpacity="0.3"
                      d="M62.2941 145.984C62.2941 145.984 55.4671 161.167 40.4932 162.746C25.5194 164.326 23.7159 174.449 23.7159 174.449"
                    ></path>
                  </svg>
                  <div className="delivery-button__wrap">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 221 42"
                      height="42"
                      width="221"
                      className="delivery-button__path"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeWidth="3"
                        d="M182.674 2H203C211.837 2 219 9.16344 219 18V24C219 32.8366 211.837 40 203 40H18C9.16345 40 2 32.8366 2 24V18C2 9.16344 9.16344 2 18 2H47.8855"
                      ></path>
                    </svg>
                    <div className="delivery-button__outline"></div>
                    <div className="delivery-button__content">
                      <span className="delivery-button__char delivery-button__char--state-1">
                        {renderChars(pickupLabel)}
                      </span>
                      <div className="delivery-button__icon" aria-hidden="true">
                        <div></div>
                      </div>
                    </div>
                  </div>
                </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
