import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

export function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-white text-xl font-bold mb-4">Cinar</h3>
            <p className="text-sm">{t.hero.subtitle}</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">{t.contact.title}</h4>
            <p className="text-sm">Chișinău, Moldova</p>
            <p className="text-sm">+373 60 123 456</p>
            <p className="text-sm">info@cinar.md</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">{t.nav.menu}</h4>
            <Link to="/privacy" className="block text-sm hover:text-primary">{t.footer.privacy}</Link>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-800 text-center text-sm">
          <p>© {year} Cinar. {t.footer.rights}</p>
        </div>
      </div>
    </footer>
  );
}
