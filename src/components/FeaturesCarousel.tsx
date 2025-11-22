import { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import Love from '../assets/icons/Love.png';
import Coffe from '../assets/icons/Coffee.png';
import Clean from '../assets/icons/Clean.png';
import Fast from '../assets/icons/Fast.png';
import Menu from '../assets/icons/Menu.png';
import Vibe from '../assets/icons/vibe.png';
import Local from '../assets/icons/local-products.png';
import Tradition from '../assets/icons/tradition.png';
import Food1 from '../assets/icons/Food1.png';
import Team from '../assets/icons/Team.png';
import Price from '../assets/icons/Price.png';


interface Feature {
  icon: string;
  titleRo: string;
  titleRu: string;
  titleEn: string;
  descRo: string;
  descRu: string;
  descEn: string;
}

export function FeaturesCarousel() {
  const { language } = useLanguage();
  const [currentPage, setCurrentPage] = useState(0);

  const features: Feature[] = [
    {
      icon: Food1,
      titleRo: 'Bucate proaspete',
      titleRu: 'Свежие блюда',
      titleEn: 'Fresh Cuisine',
      descRo: 'Preparate zilnic din ingrediente proaspete și de calitate',
      descRu: 'Готовим ежедневно из свежих качественных продуктов',
      descEn: 'Prepared daily from fresh, quality ingredients'
    },
    {
      icon: Love,
      titleRo: 'Cu suflet',
      titleRu: 'С душой',
      titleEn: 'With Love',
      descRo: 'Fiecare preparat este făcut cu pasiune și atenție la detalii',
      descRu: 'Каждое блюдо готовится с любовью и вниманием к деталям',
      descEn: 'Every dish is made with passion and attention to detail'
    },
    {
      icon: Vibe,
      titleRo: 'Atmosferă plăcută',
      titleRu: 'Приятная атмосфера',
      titleEn: 'Pleasant Atmosphere',
      descRo: 'Un loc primitor unde te simți ca acasă',
      descRu: 'Уютное место, где вы чувствуете себя как дома',
      descEn: 'A welcoming place where you feel at home'
    },
    {
      icon: Team,
      titleRo: 'Echipă prietenoasă',
      titleRu: 'Дружелюбная команда',
      titleEn: 'Friendly Team',
      descRo: 'Personal atent și zâmbitor, întotdeauna gata să vă ajute',
      descRu: 'Внимательный и улыбчивый персонал, всегда готовый помочь',
      descEn: 'Attentive and smiling staff, always ready to help'
    },
    {
      icon: Local,
      titleRo: 'Produse locale',
      titleRu: 'Местные продукты',
      titleEn: 'Local Products',
      descRo: 'Susținem producătorii locali și folosim ingrediente moldovenești',
      descRu: 'Поддерживаем местных производителей и используем молдавские ингредиенты',
      descEn: 'We support local producers and use Moldovan ingredients'
    },
    {
      icon: Tradition,
      titleRo: 'Rețete autentice',
      titleRu: 'Аутентичные рецепты',
      titleEn: 'Authentic Recipes',
      descRo: 'Respectăm tradițiile și folosim rețete clasice moldovenești',
      descRu: 'Соблюдаем традиции и используем классические молдавские рецепты',
      descEn: 'We respect traditions and use classic Moldovan recipes'
    },
    {
      icon: Coffe,
      titleRo: 'Cafea excelentă',
      titleRu: 'Превосходный кофе',
      titleEn: 'Excellent Coffee',
      descRo: 'Cafea proaspăt măcinată și băuturi calde delicioase',
      descRu: 'Свежемолотый кофе и вкусные горячие напитки',
      descEn: 'Freshly ground coffee and delicious hot beverages'
    },
    {
      icon: Clean,
      titleRo: 'Curățenie impecabilă',
      titleRu: 'Безупречная чистота',
      titleEn: 'Impeccable Cleanliness',
      descRo: 'Menținem cele mai înalte standarde de igienă și curățenie',
      descRu: 'Поддерживаем высочайшие стандарты гигиены и чистоты',
      descEn: 'We maintain the highest standards of hygiene and cleanliness'
    },
    {
      icon: Menu,
      titleRo: 'Meniu variat',
      titleRu: 'Разнообразное меню',
      titleEn: 'Diverse Menu',
      descRo: 'Gama largă de preparate pentru toate gusturile',
      descRu: 'Широкий ассортимент блюд на любой вкус',
      descEn: 'Wide range of dishes for all tastes'
    },
    {
      icon: Fast,
      titleRo: 'Servire rapidă',
      titleRu: 'Быстрая подача',
      titleEn: 'Fast Service',
      descRo: 'Preparăm și servim rapid, respectând timpul dumneavoastră',
      descRu: 'Готовим и подаём быстро, уважая ваше время',
      descEn: 'We prepare and serve quickly, respecting your time'
    },
    {
      icon: Love,
      titleRo: 'Ospitalitate caldă',
      titleRu: 'Тёплое гостеприимство',
      titleEn: 'Warm Hospitality',
      descRo: 'Vă primim cu bucurie și vă tratăm ca pe familia noastră',
      descRu: 'Встречаем с радостью и относимся как к своей семье',
      descEn: 'We welcome you with joy and treat you like family'
    },
    {
      icon: Price,
      titleRo: 'Prețuri corecte',
      titleRu: 'Честные цены',
      titleEn: 'Fair Prices',
      descRo: 'Calitate premium la prețuri accesibile pentru toată lumea',
      descRu: 'Премиум качество по доступным ценам для всех',
      descEn: 'Premium quality at affordable prices for everyone'
    }
  ];

  const itemsPerPage = 3;
  const totalPages = Math.ceil(features.length / itemsPerPage);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPage((prev) => (prev + 1) % totalPages);
    }, 5000);

    return () => clearInterval(interval);
  }, [totalPages]);

  const getFeatureTitle = (feature: Feature) => {
    if (language === 'ro') return feature.titleRo;
    if (language === 'ru') return feature.titleRu;
    return feature.titleEn;
  };

  const getFeatureDesc = (feature: Feature) => {
    if (language === 'ro') return feature.descRo;
    if (language === 'ru') return feature.descRu;
    return feature.descEn;
  };

  const goToPrevPage = () => {
    setCurrentPage((prev) => (prev - 1 + totalPages) % totalPages);
  };

  const goToNextPage = () => {
    setCurrentPage((prev) => (prev + 1) % totalPages);
  };

  const startIndex = currentPage * itemsPerPage;
  const visibleFeatures = features.slice(startIndex, startIndex + itemsPerPage);

  return (
    <section 
      className="py-20"
      style={{
        background: 'linear-gradient(to bottom, rgb(254, 254, 255) 0%, rgba(254, 254, 255, 0.99) 15%, rgba(254, 254, 255, 0.97) 30%, rgba(252, 252, 253, 0.95) 50%, rgba(250, 250, 251, 0.98) 70%, rgba(249, 250, 251, 1) 100%)'
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            {language === 'ro' ? 'De ce să ne alegeți?' : language === 'ru' ? 'Почему выбирают нас?' : 'Why Choose Us?'}
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {language === 'ro'
              ? 'Descoperiți avantajele care fac restaurantul nostru special'
              : language === 'ru'
                ? 'Откройте для себя преимущества, которые делают наш ресторан особенным'
                : 'Discover the advantages that make our restaurant special'}
          </p>
        </div>

        <div className="relative px-12 md:px-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 min-h-[300px]">
            {visibleFeatures.map((feature) => {
              return (
                <div
                  key={feature.titleEn}

                  className="text-center p-6 md:p-8 bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-2xl hover:border-gray-200 transition-all duration-300 hover:-translate-y-2"
                >
                  <div className="inline-flex items-center justify-center w-18 h-18 rounded-full mb-6">
                    <img src={feature.icon} alt={getFeatureTitle(feature)} className="w-12 h-12 object-contain mx-auto" />
                  </div>

                  <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-4">
                    {getFeatureTitle(feature)}
                  </h3>
                  <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                    {getFeatureDesc(feature)}
                  </p>
                </div>
              );
            })}
          </div>

          <button
            onClick={goToPrevPage}
            className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center hover:scale-110 group z-10"
            aria-label="Previous"
          >
            <ChevronLeft className="w-5 h-5 md:w-6 md:h-6 text-gray-600 group-hover:text-primary transition-colors" />
          </button>

          <button
            onClick={goToNextPage}
            className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center hover:scale-110 group z-10"
            aria-label="Next"
          >
            <ChevronRight className="w-5 h-5 md:w-6 md:h-6 text-gray-600 group-hover:text-primary transition-colors" />
          </button>
        </div>

        <div className="flex justify-center mt-8 space-x-2">
          {Array.from({ length: totalPages }).map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentPage(index)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${index === currentPage ? 'bg-primary w-8' : 'bg-gray-300 hover:bg-gray-400'
                }`}
              aria-label={`Go to page ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
