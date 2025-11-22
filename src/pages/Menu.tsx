import { useEffect, useState, type CSSProperties } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import { supabase } from '../lib/supabase';
import { DishCard } from '../components/DishCard';

interface Category {
  id: string;
  name_ro: string;
  name_ru: string;
  name_en: string;
  sort_order: number;
}

interface Dish {
  id: string;
  category_id: string;
  name_ro: string;
  name_ru: string;
  name_en: string;
  description_ro: string;
  description_ru: string;
  description_en: string;
  price: number;
  discount_percent: number;
  image_url: string | null;
  is_active: boolean;
  is_new: boolean;
}

type DeliveryButtonVariant = 'glovo' | 'straus' | 'foodhouse';

interface DeliveryButtonProps {
  href: string;
  label: string;
  variant: DeliveryButtonVariant;
  secondaryText?: string;
}

const DeliveryButton = ({ href, label, variant, secondaryText }: DeliveryButtonProps) => {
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
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`delivery-button delivery-button--${variant} w-48`}
      aria-label={secondaryText ? `${label} - ${secondaryText}` : label}
    >
      <div className="delivery-button__bg"></div>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 342 208"
        height="208"
        width="342"
        className="delivery-button__splash"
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
            {renderChars(label)}
          </span>
          <div className="delivery-button__icon">
            <div></div>
          </div>
          {secondaryText && (
            <span className="delivery-button__char delivery-button__char--state-2">
              {renderChars(secondaryText)}
            </span>
          )}
        </div>
      </div>
    </a>
  );
};

export function Menu() {
  const { t, language } = useLanguage();
  const { addItem } = useCart();
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMenuData();
  }, []);

  const loadMenuData = async () => {
    setLoading(true);
    try {
      const [dishesRes, categoriesRes] = await Promise.all([
        supabase.from('dishes').select('*').eq('is_active', true).order('sort_order'),
        supabase.from('dish_categories').select('*').order('sort_order'),
      ]);

      if (dishesRes.data) setDishes(dishesRes.data);
      if (categoriesRes.data) setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Error loading menu:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (dish: Dish) => {
    const name = language === 'ro' ? dish.name_ro : language === 'ru' ? dish.name_ru : dish.name_en;
    const finalPrice = dish.discount_percent > 0
      ? dish.price * (1 - dish.discount_percent / 100)
      : dish.price;
    addItem({
      id: dish.id,
      name,
      price: finalPrice,
      image_url: dish.image_url || '',
      weight: '',
    });
  };

  const getCategoryName = (category: Category) => {
    if (language === 'ro') return category.name_ro;
    if (language === 'ru') return category.name_ru;
    return category.name_en;
  };

  const specialOffersDishes = dishes.filter((d) => d.is_new || d.discount_percent > 0);

  const filteredDishes = selectedCategory === 'all'
    ? dishes
    : dishes.filter((d) => d.category_id === selectedCategory);

  const groupedDishes = categories.map((category) => ({
    category,
    dishes: filteredDishes.filter((d) => d.category_id === category.id),
  })).filter((group) => group.dishes.length > 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 pb-20 flex items-center justify-center">
        <div className="text-2xl text-gray-600">Загрузка меню...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2 text-center">{t.menu.title}</h1>

        <div className="p-6 sm:p-8 mb-12 text-center">
          <p className="text-lg sm:text-xl text-gray-700 mb-6 font-medium">
            {t.menu.deliveryText}
          </p>
          <div className="flex flex-wrap justify-center gap-6 mb-4">
            <DeliveryButton
              href="https://glovoapp.com"
              label="Glovo"
              variant="glovo"
            />
            <DeliveryButton
              href="https://straus.md"
              label="Straus"
              variant="straus"
            />
            <DeliveryButton
              href="https://foodhouse.md"
              label="FoodHouse"
              variant="foodhouse"
            />
          </div>
          
        </div>

        <div className="relative mb-16">
          <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-gray-50 to-transparent z-10 pointer-events-none"></div>
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-gray-50 to-transparent z-10 pointer-events-none"></div>
          
          <div className="overflow-x-auto scrollbar-hide">
            <div className="flex gap-8 px-4 py-6 min-w-min border-b border-gray-200" style={{ scrollSnapType: 'x mandatory' }}>
              <button
                onClick={() => setSelectedCategory('all')}
                className={`group relative px-1 py-2 font-medium text-base whitespace-nowrap flex-shrink-0 transition-all duration-300 ${
                  selectedCategory === 'all'
                    ? 'text-amber-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                style={{ scrollSnapAlign: 'start' }}
              >
                {language === 'ro' ? 'Toate' : language === 'ru' ? 'Все' : 'All'}
                <span className={`absolute bottom-0 left-0 h-0.5 bg-amber-600 transition-all duration-300 ${
                  selectedCategory === 'all' ? 'w-full' : 'w-0 group-hover:w-full'
                }`}></span>
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`group relative px-1 py-2 font-medium text-base whitespace-nowrap flex-shrink-0 transition-all duration-300 ${
                    selectedCategory === category.id
                      ? 'text-amber-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                  style={{ scrollSnapAlign: 'start' }}
                >
                  {getCategoryName(category)}
                  <span className={`absolute bottom-0 left-0 h-0.5 bg-amber-600 transition-all duration-300 ${
                    selectedCategory === category.id ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}></span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {specialOffersDishes.length > 0 && selectedCategory === 'all' && (
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
              {t.menu.specialOffers}
            </h2>
            <div className="relative">
              <div className="absolute left-0 top-0 bottom-12 w-8 md:w-10 bg-gradient-to-r from-white via-white/80 to-transparent z-10 pointer-events-none"></div>
              <div className="absolute right-0 top-0 bottom-12 w-8 md:w-10 bg-gradient-to-l from-white via-white/80 to-transparent z-10 pointer-events-none"></div>
              <div className="overflow-x-auto pb-12 scrollbar-hide">
                <div className="flex gap-6 px-6" style={{ scrollSnapType: 'x mandatory' }}>
                  {specialOffersDishes.map((dish) => (
                    <div key={dish.id} className="w-72 flex-shrink-0" style={{ scrollSnapAlign: 'start' }}>
                      <DishCard
                        dish={dish}
                        language={language}
                        onAddToCart={() => handleAddToCart(dish)}
                        newBadgeText={t.menu.newBadge}
                        addToCartText={t.menu.addToCart}
                        mdlText={t.common.mdl}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {groupedDishes.map(({ category, dishes: categoryDishes }) => (
          <div key={category.id} className="mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
              {getCategoryName(category)}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {categoryDishes.map((dish) => (
                <DishCard
                  key={dish.id}
                  dish={dish}
                  language={language}
                  onAddToCart={() => handleAddToCart(dish)}
                  newBadgeText={t.menu.newBadge}
                  addToCartText={t.menu.addToCart}
                  mdlText={t.common.mdl}
                />
              ))}
            </div>
          </div>
        ))}

        {filteredDishes.length === 0 && (
          <div className="text-center py-20">
            <p className="text-2xl text-gray-500">
              {language === 'ro' ? 'Nu există mâncăruri în această categorie' : language === 'ru' ? 'В этой категории нет блюд' : 'No dishes in this category'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
