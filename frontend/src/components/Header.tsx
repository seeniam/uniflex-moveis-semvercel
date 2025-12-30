
import React from 'react';
import { useCart } from '../lib/CartContext';
import { SiteSettings } from '../types';

interface HeaderProps {
  onCartClick: () => void;
  onHomeClick: () => void;
  settings: SiteSettings;
}

const Header: React.FC<HeaderProps> = ({ onCartClick, onHomeClick, settings }) => {
  const { cartItems } = useCart();
  const itemCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <header className="w-full bg-white shadow-sm sticky top-0 z-40">
      {/* Top Bar */}
      <div className="bg-[#003366] text-white py-2 px-4 hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-xs font-medium">
          <div className="flex gap-6">
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
              {settings.contact.phones.join(' / ')}
            </span>
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              {settings.contact.hours}
            </span>
          </div>
          <div className="flex gap-6">
            {settings.features.freeShipping && (
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                Entrega & Montagem Grátis
              </span>
            )}
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
              Aceitamos Pix e Cartões
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <div onClick={onHomeClick} className="cursor-pointer flex items-center gap-2">
          <div className="bg-[#003366] text-white p-2 rounded">
            <span className="font-bold text-xl tracking-tighter">UNIFLEX</span>
          </div>
          <span className="hidden sm:inline font-bold text-xl text-[#003366]">MÓVEIS</span>
        </div>

        <nav className="hidden lg:flex items-center gap-8 text-sm font-semibold text-slate-700">
          <button onClick={onHomeClick} className="hover:text-[#003366] transition-colors">INÍCIO</button>
        </nav>

        <div className="flex items-center gap-4">
          <button onClick={onCartClick} className="relative p-2 text-slate-700 hover:text-[#003366] transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
            </svg>
            {itemCount > 0 && (
              <span className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
