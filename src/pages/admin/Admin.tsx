import { useState, useEffect, useRef } from 'react';
import { LayoutDashboard, ShoppingBag, Calendar, LogOut, UtensilsCrossed, Languages, Menu, X, Info } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import type { Language } from '../../lib/i18n/translations';
import { AdminLogin } from './AdminLogin';
import { AdminDashboard } from './AdminDashboard';
import { AdminOrders } from './AdminOrders';
import { AdminReservations } from './AdminReservations';
import { AdminMenu } from './AdminMenu';
import { AdminAboutUs } from './AdminAboutUs';

type AdminPage = 'dashboard' | 'orders' | 'reservations' | 'menu' | 'about';

export function Admin() {
  const { user, isAdmin, signOut } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const [currentPage, setCurrentPage] = useState<AdminPage>('dashboard');
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const languageMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (languageMenuRef.current && !languageMenuRef.current.contains(event.target as Node)) {
        setShowLanguageMenu(false);
      }
    }

    if (showLanguageMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showLanguageMenu]);

  if (!user || !isAdmin) {
    return <AdminLogin onLogin={() => {}} />;
  }

  const menuItems = [
    { id: 'dashboard' as AdminPage, label: t.admin.dashboard, icon: LayoutDashboard },
    { id: 'orders' as AdminPage, label: t.admin.orders, icon: ShoppingBag },
    { id: 'reservations' as AdminPage, label: t.admin.reservations, icon: Calendar },
    { id: 'menu' as AdminPage, label: t.admin.menu, icon: UtensilsCrossed },
    { id: 'about' as AdminPage, label: t.admin.aboutUs, icon: Info },
  ];

  const languages: { code: Language; name: string; flag: string }[] = [
    { code: 'ro', name: 'Română', flag: '🇷🇴' },
    { code: 'ru', name: 'Русский', flag: '🇷🇺' },
    { code: 'en', name: 'English', flag: '🇬🇧' },
  ];

  const currentLanguageData = languages.find(l => l.code === language) || languages[0];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between z-30">
        <h1 className="text-xl font-bold text-primary">Cinar Admin</h1>
        <button
          onClick={() => setShowMobileSidebar(!showMobileSidebar)}
          className="p-2 text-gray-700 hover:bg-gray-100 rounded-lg"
        >
          {showMobileSidebar ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {showMobileSidebar && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setShowMobileSidebar(false)}
        />
      )}

      <div className="flex h-screen pt-[60px] lg:pt-0">
        {/* Sidebar */}
        <aside className={`
          fixed lg:static inset-y-0 left-0 z-50
          w-64 bg-white border-r border-gray-200 flex flex-col
          transform transition-transform duration-300 lg:transform-none
          ${showMobileSidebar ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          pt-[60px] lg:pt-0
        `}>
          <div className="p-6 border-b border-gray-200 hidden lg:block">
            <h1 className="text-2xl font-bold text-primary">Cinar Admin</h1>
          </div>

          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentPage(item.id);
                  setShowMobileSidebar(false);
                }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-250 ${
                  currentPage === item.id
                    ? 'bg-primary text-white'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-gray-200 space-y-2">
            <div className="relative" ref={languageMenuRef}>
              <button
                onClick={() => setShowLanguageMenu(!showLanguageMenu)}
                className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-xl transition-all duration-250"
              >
                <Languages className="w-5 h-5" />
                <span className="font-medium flex-1 text-left">
                  {currentLanguageData.flag} {currentLanguageData.name}
                </span>
              </button>

              {showLanguageMenu && (
                <div className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden z-50">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setLanguage(lang.code);
                        setShowLanguageMenu(false);
                      }}
                      className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-all duration-250 ${
                        language === lang.code
                          ? 'bg-primary text-white'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span className="text-xl">{lang.flag}</span>
                      <span className="font-medium">{lang.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => signOut()}
              className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-xl transition-all duration-250"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">{t.admin.logout}</span>
            </button>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {currentPage === 'dashboard' && <AdminDashboard />}
          {currentPage === 'orders' && <AdminOrders />}
          {currentPage === 'reservations' && <AdminReservations />}
          {currentPage === 'menu' && <AdminMenu />}
          {currentPage === 'about' && <AdminAboutUs />}
        </main>
      </div>
    </div>
  );
}
