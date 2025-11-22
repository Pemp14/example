import { useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { FeaturesCarousel } from '../components/FeaturesCarousel';
import { VisitUsSection } from '../components/VisitUsSection';
import { CircularRevealHeading } from '../components/ui/circular-reveal-heading';
import { HandWrittenTitle } from '../components/ui/hand-writing-text';
import HeroImage from '../assets/herosection/Hero9.svg';
import MobileHeroImage from '../assets/herosection/phonehero3.svg';
import PlateIcon1 from '../assets/plate-icons/plate2.svg';
import PlateIcon2 from '../assets/plate-icons/plate3.svg';
import PlateIcon3 from '../assets/plate-icons/plate4.svg';
import PlateIcon4 from '../assets/plate-icons/plate5.svg';
import PlateIcon5 from '../assets/plate-icons/plate6.svg';
import PlateIcon6 from '../assets/plate-icons/plate7.svg';
import PlateIcon7 from '../assets/plate-icons/plate8.svg';
import PlateIcon8 from '../assets/plate-icons/plate9.svg';


const restaurantItems = [
  {
    text: "Tasty",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&h=800&fit=crop&q=80",
    svgIcon: PlateIcon1
  },
  {
    text: "Quick",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&h=800&fit=crop&q=80",
    svgIcon: PlateIcon2
  },
  {
    text: "Fresh",
    image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800&h=800&fit=crop&q=80",
    svgIcon: PlateIcon3
  },
  {
    text: "Delight",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&h=800&fit=crop&q=80",
    svgIcon: PlateIcon4
  },
  {
    text: "Quality",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&h=800&fit=crop&q=80",
    svgIcon: PlateIcon5
  },
  {
    text: "Service",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&h=800&fit=crop&q=80",
    svgIcon: PlateIcon6
  },
  {
    text: "Taste",
    image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800&h=800&fit=crop&q=80",
    svgIcon: PlateIcon7
  },
  {
    text: "Enjoy",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&h=800&fit=crop&q=80",
    svgIcon: PlateIcon8
  }
];



export function Home() {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const plateContainerRef = useRef<HTMLDivElement>(null);
  const [plateScale, setPlateScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      const viewportWidth = window.innerWidth;
      const baseSize = 475; // Base size of the plate component
      // Calculate scale based on 75vw, max 475px
      const targetWidth = Math.min(viewportWidth * 0.75, 475);
      const scale = targetWidth / baseSize;
      setPlateScale(Math.max(0.5, Math.min(1, scale))); // Clamp between 0.5 and 1
    };

    // Initial calculation
    updateScale();

    // Listen to window resize
    window.addEventListener('resize', updateScale);

    return () => {
      window.removeEventListener('resize', updateScale);
    };
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <section className="relative flex items-center justify-center overflow-hidden">

        {/* Desktop Hero Section with Plate */}
        <div className="hidden md:block relative w-full h-[1000px] overflow-hidden">
          {/* Plate Component - positioned left, z-30 (above hero image) */}
          <div className="absolute left-8 lg:left-16 bottom-1/2 translate-y-[55%] translate-x-[10%] z-30">
            <div
              style={{
                filter: 'drop-shadow(8px 10px 14px rgba(0, 0, 0, 0.12)) drop-shadow(-4px 6px 10px rgba(0, 0, 0, 0.08))'
              }}
            >
              <CircularRevealHeading
                items={restaurantItems}
                centerText={
                  <div className="flex flex-col items-center justify-center gap-4">
                    <HandWrittenTitle 
                      title="CINAR" 
                      compact={true}
                      className="w-full h-full"
                    />
                    {/* Learn More Button - inside plate, below CINAR text */}
                    <button
                      className="learn-more"
                      onClick={() => navigate('/menu')}
                    >
                      <span className="circle">
                        <span className="icon arrow"></span>
                      </span>
                      <span className="button-text">{t.hero.viewMenu}</span>
                    </button>
                  </div>
                }
                size="lg"
              />
            </div>
          </div>

          {/* Hero Image with elements - z-20 (above plate) */}
          <img
            src={HeroImage}
            alt="Restaurant atmosphere desktop"
            className="absolute inset-0 w-full h-full object-cover z-20"
          />
        </div>

        {/* Mobile Hero Section */}
        <div className="block md:hidden relative w-full min-h-[100vh] pt-[64px] overflow-hidden">
          {/* Mobile Plate - centered, z-30 (above hero image) */}
          <div 
            ref={plateContainerRef}
            className="absolute top-1/2 left-1/2 z-30"
            style={{
              transform: `translate(-50%, -50%) scale(${plateScale})`,
              transformOrigin: 'center center',
              width: '475px',
              height: '475px',
              filter: 'drop-shadow(6px 8px 12px rgba(0, 0, 0, 0.12)) drop-shadow(-3px 5px 8px rgba(0, 0, 0, 0.08))'
            }}
          >
            <CircularRevealHeading
              items={restaurantItems}
              centerText={
                <div className="flex flex-col items-center justify-center gap-2 sm:gap-4">
                  <HandWrittenTitle 
                    title="CINAR" 
                    compact={true}
                    className="w-full h-full"
                  />
                  {/* Learn More Button - inside plate, below CINAR text */}
                  <button
                    className="learn-more"
                    onClick={() => navigate('/menu')}
                  >
                    <span className="circle">
                      <span className="icon arrow"></span>
                    </span>
                    <span className="button-text">{t.hero.viewMenu}</span>
                  </button>
                </div>
              }
              size="sm"
            />
          </div>

          {/* Mobile Hero Image - z-20 (above plate) */}
          <img
            src={MobileHeroImage}
            alt="Restaurant atmosphere mobile"
            className="absolute inset-0 w-full h-full object-cover object-center z-20"
          />
        </div>
      </section>


      <FeaturesCarousel />

      <VisitUsSection />

      <section 
        className="py-20"
        style={{
          background: 'linear-gradient(to bottom, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 1) 100%)'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            {language === 'ro' ? 'Gata să comandați?' : language === 'ru' ? 'Готовы заказать?' : 'Ready to order?'}
          </h2>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            {language === 'ro'
              ? 'Explorați meniul nostru și comandați mâncarea preferată pentru ridicare'
              : language === 'ru'
                ? 'Изучите наше меню и закажите любимые блюда на самовывоз'
                : 'Explore our menu and order your favorite food for pickup'}
          </p>
          <div className="flex justify-center">
            <button
              onClick={() => navigate('/menu')}
              className="Btn-Container"
            >
              <span className="text">{t.hero.viewMenu}</span>
              <span className="icon-Container">
                <svg
                  width="16"
                  height="19"
                  viewBox="0 0 16 19"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle cx="1.61321" cy="1.61321" r="1.5" fill="currentColor"></circle>
                  <circle cx="5.73583" cy="1.61321" r="1.5" fill="currentColor"></circle>
                  <circle cx="5.73583" cy="5.5566" r="1.5" fill="currentColor"></circle>
                  <circle cx="9.85851" cy="5.5566" r="1.5" fill="currentColor"></circle>
                  <circle cx="9.85851" cy="9.5" r="1.5" fill="currentColor"></circle>
                  <circle cx="13.9811" cy="9.5" r="1.5" fill="currentColor"></circle>
                  <circle cx="5.73583" cy="13.4434" r="1.5" fill="currentColor"></circle>
                  <circle cx="9.85851" cy="13.4434" r="1.5" fill="currentColor"></circle>
                  <circle cx="1.61321" cy="17.3868" r="1.5" fill="currentColor"></circle>
                  <circle cx="5.73583" cy="17.3868" r="1.5" fill="currentColor"></circle>
                </svg>
              </span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
