import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import { Language } from '../lib/i18n/translations';



interface HeaderProps {
  onCartOpen: () => void;
}

export function Header({ onCartOpen }: HeaderProps) {
  const { language, setLanguage, t } = useLanguage();
  const { itemCount } = useCart();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentPage = location.pathname === '/' ? 'home' : location.pathname.slice(1);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { key: 'home', label: t.nav.home },
    { key: 'menu', label: t.nav.menu },
    { key: 'reservation', label: t.nav.reservation },
    { key: 'about', label: t.nav.about },
  ];

  const languages: { code: Language; label: string }[] = [
    { code: 'ro', label: 'RO' },
    { code: 'ru', label: 'RU' },
    { code: 'en', label: 'EN' },
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-250 ${scrolled ? 'bg-white shadow-lg' : 'bg-white shadow-sm'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-2 group relative">
            
            <div
              className="text-3xl font-black text-primary transition-all duration-300 group-hover:scale-110 group-hover:text-primary/90 tracking-wider"
              style={{ fontFamily: "'Montserrat', sans-serif" }}

            >
              CINAR
            </div>
            <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-primary/5 blur-xl -z-10"></div>
          </Link>

          <nav className="hidden lg:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.key}
                to={item.key === 'home' ? '/' : `/${item.key}`}
                className={`text-sm font-medium transition-all duration-250 hover:text-primary relative ${currentPage === item.key ? 'text-primary' : 'text-gray-700'}`}
              >
                {item.label}
                {currentPage === item.key && <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary rounded-full" />}
              </Link>
            ))}
          </nav>
          <div className="flex items-center space-x-4">
            <div className="hidden lg:flex items-center space-x-1 bg-gray-100 rounded-full p-1">
              {languages.map((lang) => (
                <button key={lang.code} onClick={() => setLanguage(lang.code)} className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all duration-250 ${language === lang.code ? 'bg-white text-primary shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}>
                  {lang.label}
                </button>
              ))}
            </div>
            <button onClick={onCartOpen} className="relative p-2.5 rounded-full hover:bg-gray-100 transition-all duration-250 group">
              <ShoppingCart className="w-5 h-5 text-gray-700 group-hover:text-primary transition-colors duration-250" />
              {itemCount > 0 && <span className="absolute -top-1 -right-1 bg-primary text-white text-xs font-semibold rounded-full w-5 h-5 flex items-center justify-center">{itemCount}</span>}
            </button>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2.5 rounded-full hover:bg-gray-100 transition-all duration-250">
              {mobileMenuOpen ? <X className="w-5 h-5 text-gray-700" /> : <Menu className="w-5 h-5 text-gray-700" />}
            </button>
          </div>
        </div>
      </div>
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-gray-100">
          <nav className="max-w-7xl mx-auto px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.key}
                to={item.key === 'home' ? '/' : `/${item.key}`}
                onClick={() => setMobileMenuOpen(false)}
                className={`block w-full text-left px-4 py-3 rounded-xl transition-all duration-250 ${currentPage === item.key ? 'bg-primary/10 text-primary font-medium' : 'text-gray-700 hover:bg-gray-50'}`}
              >
                {item.label}
              </Link>
            ))}

            <div className="pt-4 border-t border-gray-100 mt-4">
              <div className="px-4 mb-3">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {language === 'ro' ? 'Limba' : language === 'ru' ? 'Язык' : 'Language'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    className={`px-4 py-3 rounded-xl text-sm font-medium transition-all duration-250 ${language === lang.code ? 'bg-primary text-white shadow-sm' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
