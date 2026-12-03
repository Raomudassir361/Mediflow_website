import React from 'react';
import { NavLink } from 'react-router-dom';
import { Grid2X2, Home, Search, ShoppingCart, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const MobileBottomNav = () => {
  const { cartCount, setIsCartOpen, user } = useStore();

  const itemClass = ({ isActive }) =>
    `flex flex-col items-center justify-center gap-0.5 flex-1 h-full text-[11px] font-medium transition-colors ${
      isActive ? 'text-[#2563EB] font-semibold' : 'text-[#64748B]'
    }`;

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 min-h-14 pb-[env(safe-area-inset-bottom)] bg-white border-t border-[#E2E8F0] flex items-center justify-around px-1 shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
    >
      <NavLink to="/" end className={itemClass}>
        <Home className="w-5 h-5" strokeWidth={1.9} />
        <span>Home</span>
      </NavLink>

      <NavLink to="/search" className={itemClass}>
        <Search className="w-5 h-5" strokeWidth={1.9} />
        <span>Search</span>
      </NavLink>

      <NavLink to="/categories" className={itemClass}>
        <Grid2X2 className="w-5 h-5" strokeWidth={1.9} />
        <span>Categories</span>
      </NavLink>

      <NavLink to={user ? '/account' : '/login'} className={itemClass}>
        <User className="w-5 h-5" strokeWidth={1.9} />
        <span>Account</span>
      </NavLink>

      <button
        type="button"
        onClick={() => setIsCartOpen(true)}
        className="relative flex flex-col items-center justify-center gap-0.5 flex-1 h-full text-[11px] font-medium text-[#64748B] hover:text-[#2563EB] cursor-pointer"
      >
        <div className="relative">
          <ShoppingCart className="w-5 h-5" strokeWidth={1.9} />
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
          )}
        </div>
        <span>Cart</span>
      </button>
    </nav>
  );
};
