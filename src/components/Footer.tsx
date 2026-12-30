import React, { useState } from 'react';
import { STORE_CONFIG } from '../data/catalog';
import { useStore } from '../context/StoreContext';

export function Footer() {
  const { showToast } = useStore();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setEmail('');
    showToast('Thanks for subscribing');
  };

  return (
    <footer className="border-t border-[#C6A989] mt-10 py-11 pb-7">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:justify-between lg:items-start gap-7 flex-wrap">
          {/* Newsletter Card */}
          <div className="sm:col-span-2 lg:w-[320px] shrink-0 bg-[#DDD9CE] border border-[#C6A989] rounded-2xl p-6">
            <h3 className="font-mark italic text-[22px] leading-[30px] text-[#3C2415] mb-1">Newsletter</h3>
            <p className="text-[13px] text-[#3C2415] leading-relaxed mb-3 max-w-[32ch]">
              Get the latest news, exclusive offers and early access to new arrivals.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-wrap gap-2">
              <label htmlFor="newsletter-email" className="sr-only">
                Email
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full bg-[#F5F0E8] border border-[#C6A989] rounded-lg px-3 py-2.5 text-sm text-[#292522] placeholder:text-[#6E5643] outline-none focus:border-[#292522]"
              />
              <button
                type="submit"
                className="px-6 py-3.5 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em] hover:opacity-85 transition-opacity cursor-pointer"
              >
                Subscribe
              </button>
            </form>
          </div>

          <div className="lg:pt-6">
            <h3 className="text-xl font-medium uppercase leading-[30px] tracking-[0.01em] text-[#292522] mb-4">Shop</h3>
            <ul className="space-y-3.5 text-sm">
              <li><a href="#/collection" className="text-[#74764A] hover:text-[#292522] transition-colors">Shop all</a></li>
              <li><a href="#/collection?tag=new" className="text-[#74764A] hover:text-[#292522] transition-colors">New</a></li>
              <li><a href="#/collection?tag=bestseller" className="text-[#74764A] hover:text-[#292522] transition-colors">Best sellers</a></li>
              <li><a href="#/collection?tag=sale" className="text-[#74764A] hover:text-[#292522] transition-colors">Sale</a></li>
            </ul>
          </div>

          <div className="lg:pt-6">
            <h3 className="text-xl font-medium uppercase leading-[30px] tracking-[0.01em] text-[#292522] mb-4">Customer care</h3>
            <ul className="space-y-3.5 text-sm">
              <li><a href="#/info/shipping" className="text-[#74764A] hover:text-[#292522] transition-colors">Shipping and delivery</a></li>
              <li><a href="#/return/ORD-10462" className="text-[#74764A] hover:text-[#292522] transition-colors">Returns</a></li>
              <li><a href="#/info/size-guide" className="text-[#74764A] hover:text-[#292522] transition-colors">Size guide</a></li>
              <li><a href="#/info/contact" className="text-[#74764A] hover:text-[#292522] transition-colors">Contact us</a></li>
            </ul>
          </div>

          <div className="lg:pt-6">
            <h3 className="text-xl font-medium uppercase leading-[30px] tracking-[0.01em] text-[#292522] mb-4">Info / legal</h3>
            <ul className="space-y-3.5 text-sm">
              <li><a href="#/info/about" className="text-[#74764A] hover:text-[#292522] transition-colors">About us</a></li>
              <li><a href="#/info/terms" className="text-[#74764A] hover:text-[#292522] transition-colors">Terms and conditions</a></li>
              <li><a href="#/info/privacy" className="text-[#74764A] hover:text-[#292522] transition-colors">Privacy policy</a></li>
            </ul>
          </div>

          <div className="lg:pt-6">
            <h3 className="text-xl font-medium uppercase leading-[30px] tracking-[0.01em] text-[#292522] mb-4">Find us</h3>
            <ul className="space-y-3.5 text-sm">
              <li>
                <a
                  href="#/collection?tag=new"
                  onClick={() => showToast('Opening Aren Vogue Instagram lookbook')}
                  className="text-[#74764A] hover:text-[#292522] transition-colors"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href="#/collection?cat=men-3-piece-suits"
                  onClick={() => showToast('Opening Aren Vogue Pinterest boards')}
                  className="text-[#74764A] hover:text-[#292522] transition-colors"
                >
                  Pinterest
                </a>
              </li>
              <li>
                <a
                  href="#/collection?cat=men-suits"
                  onClick={() => showToast('Opening Aren Vogue TikTok showcase')}
                  className="text-[#74764A] hover:text-[#292522] transition-colors"
                >
                  TikTok
                </a>
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-9 text-xs text-[#6E5643]">{STORE_CONFIG.copyright}</p>
      </div>
    </footer>
  );
}
