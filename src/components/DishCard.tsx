import { ShoppingCart } from 'lucide-react';

interface DishCardProps {
  dish: {
    id: string;
    name_ro: string;
    name_ru: string;
    name_en: string;
    description_ro: string;
    description_ru: string;
    description_en: string;
    price: number;
    discount_percent: number;
    image_url: string | null;
    is_new: boolean;
  };
  language: 'ro' | 'ru' | 'en';
  onAddToCart: () => void;
  newBadgeText: string;
  addToCartText: string;
  mdlText: string;
}

export function DishCard({ dish, language, onAddToCart, newBadgeText, addToCartText, mdlText }: DishCardProps) {
  const name = language === 'ro' ? dish.name_ro : language === 'ru' ? dish.name_ru : dish.name_en;
  const desc = language === 'ro' ? dish.description_ro : language === 'ru' ? dish.description_ru : dish.description_en;
  const hasDiscount = dish.discount_percent > 0;
  const finalPrice = hasDiscount
    ? dish.price * (1 - dish.discount_percent / 100)
    : dish.price;

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-250 relative flex-shrink-0 h-full flex flex-col">
      {dish.is_new && (
        <div className="absolute top-2 left-2 md:top-3 md:left-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-2 py-1 md:px-3 md:py-1 rounded-full text-[10px] md:text-xs font-bold z-10 shadow-lg animate-pulse">
          {newBadgeText}
        </div>
      )}
      {hasDiscount && (
        <div className="absolute top-2 right-2 md:top-3 md:right-3 bg-red-600 text-white px-2 py-1 md:px-3 md:py-1 rounded-full text-xs md:text-sm font-bold z-10 shadow-lg">
          -{dish.discount_percent}%
        </div>
      )}
      <img
        src={dish.image_url || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=400'}
        alt={name}
        className="w-full h-36 md:h-48 object-cover"
      />
      <div className="p-3 md:p-5 flex flex-col flex-grow">
        <h3 className="text-sm md:text-lg font-bold mb-1 md:mb-2 line-clamp-2">{name}</h3>
        {desc && <p className="text-xs md:text-sm text-gray-600 mb-2 md:mb-4 line-clamp-2">{desc}</p>}
        <div className="flex items-center justify-between mb-3 md:mb-4 mt-auto">
          <div className="flex flex-col">
            {hasDiscount && (
              <span className="text-xs md:text-sm text-gray-400 line-through">
                {dish.price.toFixed(2)} {mdlText}
              </span>
            )}
            <span className={`text-lg md:text-2xl font-bold ${hasDiscount ? 'text-red-600' : 'text-amber-600'}`}>
              {finalPrice.toFixed(2)} {mdlText}
            </span>
          </div>
        </div>
        <button
          onClick={onAddToCart}
          className="dish-card-button"
        >
          {addToCartText}
          <ShoppingCart className="dish-card-button-icon" />
        </button>
      </div>
    </div>
  );
}
