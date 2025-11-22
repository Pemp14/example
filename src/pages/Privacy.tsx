import { useLanguage } from '../contexts/LanguageContext';

export function Privacy() {
  const { language } = useLanguage();

  const content = {
    ro: {
      title: 'Politica de Confidențialitate',
      lastUpdate: 'Ultima actualizare: Noiembrie 2025',
      sections: [
        {
          title: 'Introducere',
          content: 'La Cinar, respectăm confidențialitatea dvs. și ne angajăm să protejăm datele personale pe care le colectăm.',
        },
        {
          title: 'Colectarea Datelor',
          content: 'Colectăm date personale când plasați o comandă sau faceți o rezervare, incluzând numele, telefonul și adresa de email.',
        },
        {
          title: 'Utilizarea Datelor',
          content: 'Folosim datele dvs. pentru a procesa comenzi, confirma rezervări și îmbunătăți serviciile noastre.',
        },
        {
          title: 'Cookie-uri',
          content: 'Folosim cookie-uri pentru a îmbunătăți experiența dvs. pe site. Puteți refuza cookie-urile din setările browser-ului.',
        },
        {
          title: 'Drepturile Dvs.',
          content: 'Aveți dreptul de a accesa, corecta sau șterge datele personale. Contactați-ne pentru exercitarea acestor drepturi.',
        },
      ],
    },
    ru: {
      title: 'Политика Конфиденциальности',
      lastUpdate: 'Последнее обновление: Ноябрь 2025',
      sections: [
        {
          title: 'Введение',
          content: 'В Cinar мы уважаем вашу конфиденциальность и обязуемся защищать собираемые нами персональные данные.',
        },
        {
          title: 'Сбор Данных',
          content: 'Мы собираем персональные данные при оформлении заказа или бронировании, включая имя, телефон и email.',
        },
        {
          title: 'Использование Данных',
          content: 'Мы используем ваши данные для обработки заказов, подтверждения броней и улучшения наших услуг.',
        },
        {
          title: 'Cookie',
          content: 'Мы используем cookie для улучшения вашего опыта на сайте. Вы можете отключить cookie в настройках браузера.',
        },
        {
          title: 'Ваши Права',
          content: 'Вы имеете право получить доступ, исправить или удалить персональные данные. Свяжитесь с нами для реализации этих прав.',
        },
      ],
    },
    en: {
      title: 'Privacy Policy',
      lastUpdate: 'Last updated: November 2025',
      sections: [
        {
          title: 'Introduction',
          content: 'At Cinar, we respect your privacy and are committed to protecting the personal data we collect.',
        },
        {
          title: 'Data Collection',
          content: 'We collect personal data when you place an order or make a reservation, including your name, phone, and email.',
        },
        {
          title: 'Data Usage',
          content: 'We use your data to process orders, confirm reservations, and improve our services.',
        },
        {
          title: 'Cookies',
          content: 'We use cookies to improve your experience on our site. You can decline cookies in your browser settings.',
        },
        {
          title: 'Your Rights',
          content: 'You have the right to access, correct, or delete your personal data. Contact us to exercise these rights.',
        },
      ],
    },
  };

  const data = content[language];

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl shadow-lg p-8 sm:p-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {data.title}
          </h1>
          <p className="text-sm text-gray-500 mb-12">{data.lastUpdate}</p>

          <div className="space-y-8">
            {data.sections.map((section, index) => (
              <div key={index}>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  {section.title}
                </h2>
                <p className="text-gray-600 leading-relaxed">{section.content}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              {language === 'ro' ? 'Contact' : language === 'ru' ? 'Контакт' : 'Contact'}
            </h2>
            <p className="text-gray-600 leading-relaxed">
              {language === 'ro'
                ? 'Pentru întrebări despre politica de confidențialitate, contactați-ne la: '
                : language === 'ru'
                ? 'По вопросам о политике конфиденциальности свяжитесь с нами: '
                : 'For questions about our privacy policy, contact us at: '}
              <a
                href="mailto:info@cinar.md"
                className="text-primary hover:underline"
              >
                info@cinar.md
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
