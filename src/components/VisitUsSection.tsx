import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import MapImage from '../assets/icons/Map.png';
import PhoneImage from '../assets/icons/Phone.png';
import ClockImage from '../assets/icons/Clock.png';
import Image1 from '../assets/visitussection/tripadvisor1.jpg';
import Image2 from '../assets/visitussection/tripavisor2.jpg';
import Image3 from '../assets/visitussection/tripavisor3.jpg';
import Image4 from '../assets/visitussection/tripavisor4.jpg';
import Image5 from '../assets/visitussection/tripavisor5.jpg';



export function VisitUsSection() {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const images = [
    Image1,
    Image2,
    Image3,
    Image4,
    Image5
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }, 6000);

    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <section 
      className="py-12"
      style={{
        background: 'linear-gradient(to bottom, rgba(249, 250, 251, 1) 0%, rgba(251, 251, 252, 0.98) 20%, rgba(252, 252, 253, 0.99) 40%, rgba(253, 253, 254, 0.98) 60%, rgba(254, 254, 255, 0.99) 80%, rgba(255, 255, 255, 1) 100%)'
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <div className="order-2 lg:order-1 lg:pr-8">
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 md:p-8 shadow-xl border border-gray-100 h-full flex flex-col justify-center flex-1">
              <h2 className="pl-5 text-3xl md:text-4xl font-bold text-gray-900 mb-6 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                {language === 'ro' ? 'Vizitați-ne' : language === 'ru' ? 'Посетите нас' : 'Visit Us'}
              </h2>
              <div className="space-y-4">
                <div className="flex items-start space-x-4 group">
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 bg-transparent rounded-2xl flex items-center justify-center shadow-none group-hover:scale-110 transition-transform duration-300">
                      <img src={MapImage} alt="Map icon" className="w-7 h-7 object-contain" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                      {t.contact.address}
                    </h3>
                    <p className="text-xl text-gray-600">
                      {language === 'ro' ? 'Chișinău, Moldova' : language === 'ru' ? 'Кишинёв, Молдова' : 'Chisinau, Moldova'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4 group">
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 bg-transparent rounded-2xl flex items-center justify-center shadow-none group-hover:scale-110 transition-transform duration-300">
                      <img src={PhoneImage} alt="Map icon" className="w-7 h-7 object-contain" />

                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">
                      {t.contact.phone}
                    </h3>
                    <p className="text-lg text-gray-600">+37368337377</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4 group">
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 bg-transparent rounded-2xl flex items-center justify-center shadow-none group-hover:scale-110 transition-transform duration-300">
                      <img src={ClockImage} alt="Map icon" className="w-7 h-7 object-contain" />

                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">
                      {t.contact.hours}
                    </h3>
                    <p className="text-lg text-gray-600">{t.contact.hoursValue}</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-center mt-6">
                <button
                  onClick={() => navigate('/reservation')}
                  className="Btn-Container"
                >
                  <span className="text">{t.reservation.title}</span>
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
          </div>

          <div className="order-1 lg:order-2">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl h-[500px]">

              {images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`Restaurant view ${index + 1}`}
                  className={`w-full h-full object-cover transition-opacity duration-1000 ${index === currentImageIndex ? 'opacity-100' : 'opacity-0 absolute inset-0'
                    }`}
                />

              ))}

              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex space-x-2">
                {images.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`h-2 rounded-full transition-all duration-300 ${index === currentImageIndex
                      ? 'bg-white w-8 shadow-lg'
                      : 'bg-white/50 w-2 hover:bg-white/70'
                      }`}
                    aria-label={`View image ${index + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
