import { useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface SEOHeadProps {
  title?: string;
  description?: string;
}

export function SEOHead({ title, description }: SEOHeadProps) {
  const { language } = useLanguage();

  const defaultTitles = {
    ro: 'CINAR',
    ru: 'CINAR',
    en: 'CINAR',
  };

  const defaultDescriptions = {
    ro: 'Restaurantul Cinar oferă bucate proaspete și delicioase într-o atmosferă primitoare în Chișinău. Comandă online sau rezervă o masă astăzi!',
    ru: 'Ресторан Cinar предлагает свежие и вкусные блюда в уютной атмосфере в Кишиневе. Заказывайте онлайн или бронируйте столик сегодня!',
    en: 'Cinar Restaurant offers fresh and delicious food in a cozy atmosphere in Chisinau. Order online or book a table today!',
  };

  const pageTitle = title || defaultTitles[language];
  const pageDescription = description || defaultDescriptions[language];

  useEffect(() => {
    document.title = pageTitle;

    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', pageDescription);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = pageDescription;
      document.head.appendChild(meta);
    }

    const ldJson = {
      '@context': 'https://schema.org',
      '@type': 'Restaurant',
      name: 'Cinar',
      image: 'https://images.pexels.com/photos/260922/pexels-photo-260922.jpeg',
      '@id': 'https://cinar.md',
      url: 'https://cinar.md',
      telephone: '+37360123456',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Chișinău',
        addressCountry: 'MD',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 47.0401816,
        longitude: 28.8292583,
      },
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens: '10:00',
        closes: '23:00',
      },
      servesCuisine: 'International',
      priceRange: '$$',
      acceptsReservations: 'True',
    };

    let scriptTag = document.querySelector('script[type="application/ld+json"]') as HTMLScriptElement | null;
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }
    scriptTag.textContent = JSON.stringify(ldJson);
  }, [pageTitle, pageDescription]);

  return null;
}
