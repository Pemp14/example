import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../contexts/LanguageContext';

interface AboutContent {
  id: string;
  title_ro: string;
  title_ru: string;
  title_en: string;
  content_ro: string;
  content_ru: string;
  content_en: string;
  image_url: string | null;
  display_order: number;
}

interface GalleryImage {
  id: string;
  image_url: string;
  caption_ro: string | null;
  caption_ru: string | null;
  caption_en: string | null;
  display_order: number;
}

export default function AboutUs() {
  const { language, t } = useLanguage();
  const [content, setContent] = useState<AboutContent[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [contentRes, galleryRes] = await Promise.all([
        supabase
          .from('about_us_content')
          .select('*')
          .order('display_order', { ascending: true }),
        supabase
          .from('about_us_gallery')
          .select('*')
          .order('display_order', { ascending: true }),
      ]);

      if (contentRes.data) setContent(contentRes.data);
      if (galleryRes.data) setGallery(galleryRes.data);
    } catch (error) {
      console.error('Error fetching about us data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTitle = (item: AboutContent) => {
    return language === 'ro' ? item.title_ro : language === 'ru' ? item.title_ru : item.title_en;
  };

  const getContent = (item: AboutContent) => {
    return language === 'ro' ? item.content_ro : language === 'ru' ? item.content_ru : item.content_en;
  };

  const getCaption = (item: GalleryImage) => {
    return language === 'ro' ? item.caption_ro : language === 'ru' ? item.caption_ru : item.caption_en;
  };

  const openLightbox = (image: GalleryImage, index: number) => {
    setSelectedImage(image);
    setCurrentImageIndex(index);
  };

  const closeLightbox = () => {
    setSelectedImage(null);
  };

  const nextImage = () => {
    const nextIndex = (currentImageIndex + 1) % gallery.length;
    setCurrentImageIndex(nextIndex);
    setSelectedImage(gallery[nextIndex]);
  };

  const prevImage = () => {
    const prevIndex = (currentImageIndex - 1 + gallery.length) % gallery.length;
    setCurrentImageIndex(prevIndex);
    setSelectedImage(gallery[prevIndex]);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">{t.common.loading || 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="relative h-[60vh] md:h-[70vh] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/3201921/pexels-photo-3201921.jpeg"
            alt="Restaurant"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-transparent"></div>
        </div>

        <div className="relative h-full flex items-center justify-center px-4">
          <div className="text-center text-white max-w-4xl">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in">
              {t.about?.title || 'About Us'}
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-100 font-light">
              {language === 'ro' ? 'Pasiune pentru gust autentic' : language === 'ru' ? 'Страсть к аутентичному вкусу' : 'Passion for authentic taste'}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        {content.map((item, index) => (
          <div
            key={item.id}
            className={`mb-20 ${index % 2 === 1 ? 'md:flex md:flex-row-reverse md:items-center md:gap-12' : 'md:flex md:items-center md:gap-12'}`}
          >
            <div className="md:w-1/2 mb-8 md:mb-0">
              <div className="relative">
                <div className="absolute -inset-4 bg-primary/10 rounded-3xl blur-2xl"></div>
                <img
                  src={item.image_url || `https://images.pexels.com/photos/${index === 0 ? '1581384' : index === 1 ? '1267320' : '941861'}/pexels-photo-${index === 0 ? '1581384' : index === 1 ? '1267320' : '941861'}.jpeg?auto=compress&cs=tinysrgb&w=800`}
                  alt={getTitle(item)}
                  className="relative w-full h-80 md:h-96 object-cover rounded-3xl shadow-2xl"
                />
              </div>
            </div>

            <div className="md:w-1/2">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                {getTitle(item)}
              </h2>
              <div className="text-lg text-gray-700 leading-relaxed space-y-4 break-words">
                {getContent(item).split('\n').map((paragraph, idx) => (
                  paragraph.trim() && <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>
        ))}

        {gallery.length > 0 && (
          <div className="mt-24">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                {t.about?.gallery || 'Gallery'}
              </h2>
              <div className="w-24 h-1 bg-primary mx-auto mb-4"></div>
              <p className="text-lg text-gray-600">
                {language === 'ro' ? 'Descoperiți atmosfera restaurantului nostru' : language === 'ru' ? 'Откройте для себя атмосферу нашего ресторана' : 'Discover the atmosphere of our restaurant'}
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {gallery.map((image, index) => (
                <div
                  key={image.id}
                  className="relative group cursor-pointer overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 aspect-square"
                  onClick={() => openLightbox(image, index)}
                >
                  <img
                    src={image.image_url}
                    alt={getCaption(image) || ''}
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
                    {getCaption(image) && (
                      <p className="text-white text-sm md:text-base font-medium p-4 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                        {getCaption(image)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-24 bg-primary rounded-3xl p-8 md:p-16 text-center text-white shadow-2xl">
          <h3 className="text-3xl md:text-4xl font-bold mb-6">
            {language === 'ro' ? 'Vino să ne vizitezi!' : language === 'ru' ? 'Приходите к нам!' : 'Come visit us!'}
          </h3>
          <p className="text-xl mb-8 text-white/90">
            {language === 'ro'
              ? 'Experimentează gustul autentic și atmosfera caldă'
              : language === 'ru'
              ? 'Почувствуйте аутентичный вкус и теплую атмосферу'
              : 'Experience authentic taste and warm atmosphere'}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => window.location.href = '/menu'}
              className="px-8 py-4 bg-white text-primary rounded-full font-bold text-lg hover:bg-gray-100 transition-colors shadow-lg"
            >
              {language === 'ro' ? 'Vezi Meniul' : language === 'ru' ? 'Смореть меню' : 'View Menu'}
            </button>
            <button
              onClick={() => window.location.href = '/reservation'}
              className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-full font-bold text-lg hover:bg-white hover:text-primary transition-colors"
            >
              {language === 'ro' ? 'Rezervă' : language === 'ru' ? 'Забронировать' : 'Book Now'}
            </button>
          </div>
        </div>
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
          onClick={closeLightbox}
        >
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 text-white bg-black/50 rounded-full w-12 h-12 flex items-center justify-center hover:bg-black/70 transition-colors z-10"
          >
            <X className="w-6 h-6" />
          </button>

          {gallery.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                className="absolute left-4 text-white bg-black/50 rounded-full w-12 h-12 flex items-center justify-center hover:bg-black/70 transition-colors z-10"
              >
                <ChevronLeft className="w-8 h-8" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                className="absolute right-4 text-white bg-black/50 rounded-full w-12 h-12 flex items-center justify-center hover:bg-black/70 transition-colors z-10"
              >
                <ChevronRight className="w-8 h-8" />
              </button>
            </>
          )}

          <div className="relative max-w-6xl w-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={selectedImage.image_url}
              alt={getCaption(selectedImage) || ''}
              className="w-full h-auto max-h-[85vh] object-contain rounded-lg"
            />
            {getCaption(selectedImage) && (
              <div className="mt-4 text-center">
                <p className="text-white text-lg md:text-xl">{getCaption(selectedImage)}</p>
              </div>
            )}
            {gallery.length > 1 && (
              <div className="mt-4 text-center">
                <p className="text-white/70 text-sm">
                  {currentImageIndex + 1} / {gallery.length}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
