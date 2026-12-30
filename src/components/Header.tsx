import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User, X } from './Icons';
import { MEGA_MENUS, STORE_CONFIG } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { MegaMenuGroup } from '../types/store';

function toSlug(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function Header() {
  const { wishlist, totals } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMega, setActiveMega] = useState<MegaMenuGroup | null>(null);
  const closeTimer = useRef<number | null>(null);

  const openMega = (group: MegaMenuGroup) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setActiveMega(group);
  };

  const scheduleCloseMega = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setActiveMega(null), 180);
  };

  const keepMega = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMega(null);
        setMobileOpen(false);
      }
    };
    const onHash = () => {
      setActiveMega(null);
      setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      window.location.hash = `#/collection?search=${encodeURIComponent(trimmed)}`;
      setMobileOpen(false);
    }
  };

  return (
    <div className="relative z-40">
      {/* Announcement Bar */}
      <div className="mx-4 sm:mx-8 lg:mx-12 mt-3 bg-[#DDD9CE] rounded-full px-4 py-1.5 text-center text-[11px] tracking-[0.06em] uppercase font-medium text-[#292522]">
        {STORE_CONFIG.announcement}
      </div>

      {/* Main Header */}
      <header className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-4 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        {/* Left Navigation: HOME, SHOP, MEN, WOMEN, ACCESSORIES */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            className="lg:hidden p-2 -ml-2 text-[#292522] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <nav className="hidden lg:flex items-center gap-5" aria-label="Main">
            <a
              href="#/"
              onMouseEnter={() => setActiveMega(null)}
              className="relative pb-1.5 text-[11px] uppercase tracking-[0.06em] font-medium text-[#292522] whitespace-nowrap shrink-0 hover:text-[#74764A] transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[2px] after:bg-[#74764A] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
            >
              Home
            </a>

            <a
              href="#/collection"
              onMouseEnter={() => setActiveMega(null)}
              className="relative pb-1.5 text-[11px] uppercase tracking-[0.06em] font-medium text-[#292522] whitespace-nowrap shrink-0 hover:text-[#74764A] transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[2px] after:bg-[#74764A] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
            >
              Shop
            </a>

            {MEGA_MENUS.map((group) => {
              const isOpen = activeMega?.id === group.id;
              return (
                <a
                  key={group.id}
                  href={`#/collection?cat=${encodeURIComponent(group.id)}`}
                  onMouseEnter={() => openMega(group)}
                  onMouseLeave={scheduleCloseMega}
                  onFocus={() => openMega(group)}
                  className={`relative pb-1.5 text-[11px] uppercase tracking-[0.06em] font-medium whitespace-nowrap shrink-0 transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[2px] after:bg-[#74764A] after:origin-left after:transition-transform after:duration-200 ${
                    isOpen
                      ? 'text-[#74764A] after:scale-x-100'
                      : 'text-[#292522] hover:text-[#74764A] after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  {group.label}
                </a>
              );
            })}
          </nav>
        </div>

        {/* Center Brand Wordmark */}
        <a
          href="#/"
          className="font-mark italic text-2xl sm:text-[30px] leading-none text-[#292522] whitespace-nowrap shrink-0 justify-self-center hover:opacity-85 transition-opacity"
        >
          {STORE_CONFIG.brandName}
        </a>

        {/* Right Tools */}
        <div className="flex items-center justify-end gap-2">
          <form
            onSubmit={handleSearch}
            role="search"
            className="hidden md:flex items-center bg-[#DDD9CE] rounded-full px-3.5 py-2 w-44 lg:w-52 focus-within:ring-1 focus-within:ring-[#3C2415]"
          >
            <label htmlFor="header-search" className="sr-only">
              Search
            </label>
            <input
              id="header-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search"
              className="w-full bg-transparent text-[13px] text-[#292522] placeholder:text-[#6E5643] outline-none pr-1"
            />
            <button type="submit" aria-label="Submit search" className="text-[#292522] cursor-pointer">
              <Search className="w-4 h-4" strokeWidth={1.7} />
            </button>
          </form>

          <a
            href="#/account/wishlist"
            aria-label="Wishlist"
            className="relative p-1.5 text-[#292522] hover:text-[#3C2415] transition-colors"
          >
            <Heart className="w-5 h-5" strokeWidth={1.6} />
            {wishlist.length > 0 && (
              <span className="absolute top-0 right-0 min-w-[16px] h-4 px-1 rounded-full bg-[#3C2415] text-[#F5F0E8] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {wishlist.length}
              </span>
            )}
          </a>

          <a
            href="#/bag"
            aria-label="Bag"
            className="relative p-1.5 text-[#292522] hover:text-[#3C2415] transition-colors"
          >
            <ShoppingBag className="w-5 h-5" strokeWidth={1.6} />
            {totals.count > 0 && (
              <span className="absolute top-0 right-0 min-w-[16px] h-4 px-1 rounded-full bg-[#3C2415] text-[#F5F0E8] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {totals.count}
              </span>
            )}
          </a>

          <a
            href="#/login"
            aria-label="Account"
            className="p-1.5 text-[#292522] hover:text-[#3C2415] transition-colors"
          >
            <User className="w-5 h-5" strokeWidth={1.6} />
          </a>
        </div>
      </header>

      {/* Desktop Mega Menu Panel */}
      {activeMega && (
        <div
          onMouseEnter={keepMega}
          onMouseLeave={scheduleCloseMega}
          className="hidden lg:block absolute left-0 right-0 bg-[#F5F0E8] border-y border-[#C6A989] shadow-md z-50"
        >
          <div className="max-w-[1240px] mx-auto px-12 py-8">
            <div className="flex gap-8 items-start justify-between">
              {/* Columns */}
              <div className="flex flex-1 gap-6 flex-wrap">
                {Object.entries(activeMega.columns).map(([colTitle, items]) => (
                  <div key={colTitle} className="flex-1 min-w-[130px]">
                    <h3 className="text-[15px] font-semibold uppercase tracking-[0.02em] text-[#292522] mb-3.5">
                      {colTitle}
                    </h3>
                    <ul className="space-y-1.5">
                      {items.map((item) => {
                        const isHashTag = item.startsWith('#');
                        const href = isHashTag
                          ? `#/collection?search=${encodeURIComponent(item.slice(1))}`
                          : `#/collection?cat=${encodeURIComponent(`${activeMega.id}-${toSlug(item)}`)}`;
                        return (
                          <li key={item}>
                            <a
                              href={href}
                              onClick={() => setActiveMega(null)}
                              className="block py-1 text-[13px] uppercase text-[#292522] hover:text-[#74764A] transition-colors"
                            >
                              {item}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Right Banners */}
              <div className="flex gap-5 shrink-0">
                {activeMega.banners.map((banner) => (
                  <a
                    key={banner.title}
                    href={`#/collection?cat=${encodeURIComponent(banner.catId)}`}
                    onClick={() => setActiveMega(null)}
                    className="relative w-[220px] min-h-[280px] bg-[#3C2415] text-white flex flex-col justify-center gap-3 p-6 overflow-hidden group"
                  >
                    {banner.image && (
                      <>
                        <img
                          src={banner.image}
                          alt={banner.title}
                          className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-black/30" />
                      </>
                    )}
                    <div className="relative z-10 flex flex-col gap-2.5">
                      {banner.badge && <small className="text-sm font-normal">{banner.badge}</small>}
                      <b className="text-xl leading-snug font-semibold">{banner.title}</b>
                      <u className="text-[13px] underline underline-offset-2">Shop now</u>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Bottom Strip (Men) */}
            {activeMega.strip && activeMega.strip.length > 0 && (
              <div className="mt-6 flex justify-center gap-6 flex-wrap">
                {activeMega.strip.map((card) => (
                  <a
                    key={card.title}
                    href={`#/collection?cat=${encodeURIComponent(card.catId)}`}
                    onClick={() => setActiveMega(null)}
                    className="relative w-[220px] min-h-[130px] bg-[#3C2415] text-white flex flex-col justify-center gap-2 p-6 overflow-hidden group"
                  >
                    {card.image && (
                      <>
                        <img
                          src={card.image}
                          alt={card.title}
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-black/35" />
                      </>
                    )}
                    <div className="relative z-10 flex flex-col gap-1.5">
                      {card.badge && <small className="text-sm font-normal">{card.badge}</small>}
                      <b className="text-xl leading-snug font-semibold">{card.title}</b>
                      <u className="text-[13px] underline underline-offset-2">Shop now</u>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="lg:hidden bg-[#F5F0E8] border-y border-[#C6A989] px-4 sm:px-8 py-4 space-y-3"
        >
          <form onSubmit={handleSearch} className="flex items-center bg-[#DDD9CE] rounded-full px-3.5 py-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search"
              className="w-full bg-transparent text-sm text-[#292522] placeholder:text-[#6E5643] outline-none"
            />
            <button type="submit" aria-label="Search" className="text-[#292522]">
              <Search className="w-4 h-4" />
            </button>
          </form>

          <div className="divide-y divide-[#C6A989]/60">
            <a href="#/" className="block py-2.5 text-xs uppercase tracking-[0.06em] font-semibold">
              Home
            </a>
            <a href="#/collection" className="block py-2.5 text-xs uppercase tracking-[0.06em] font-semibold">
              Shop
            </a>
            {MEGA_MENUS.map((group) => (
              <details key={group.id} className="py-2.5">
                <summary className="flex items-center justify-between text-xs uppercase tracking-[0.06em] font-semibold cursor-pointer list-none">
                  <span>{group.label}</span>
                  <ChevronDown className="w-4 h-4 text-[#6E5643]" />
                </summary>
                <div className="pt-2 pl-3 space-y-2">
                  <a
                    href={`#/collection?cat=${encodeURIComponent(group.id)}`}
                    className="block text-xs font-medium text-[#3C2415] py-1"
                  >
                    All {group.label}
                  </a>
                  {Object.entries(group.columns).map(([title, items]) => (
                    <div key={title} className="pt-1">
                      <div className="text-[11px] uppercase tracking-wider text-[#6E5643] mb-1">{title}</div>
                      {items.map((item) => (
                        <a
                          key={item}
                          href={
                            item.startsWith('#')
                              ? `#/collection?search=${encodeURIComponent(item.slice(1))}`
                              : `#/collection?cat=${encodeURIComponent(`${group.id}-${toSlug(item)}`)}`
                          }
                          className="block text-xs text-[#292522] py-1"
                        >
                          {item}
                        </a>
                      ))}
                    </div>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
