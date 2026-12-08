import React from 'react';
import { MEDIA_ASSETS, STORE_INFO } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from './SocialIcons';

export const Footer: React.FC = () => {
  const { theme, jumpToCategory, navigate, toggleTheme, storeSettings } = useStore();

  return (
    <footer className="border-t border-stone-200 dark:border-zinc-800 bg-[#FAF9F6] dark:bg-[#08080A] transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-16 sm:pt-20 pb-6 sm:pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-stone-200 dark:border-zinc-800">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center cursor-pointer"
            >
              <img
                src={theme === 'dark' ? MEDIA_ASSETS.logoWhite : MEDIA_ASSETS.logoBlack}
                alt="SPARTA"
                referrerPolicy="no-referrer"
                className="h-5 sm:h-6 w-auto object-contain"
              />
            </button>
            <p className="text-sm text-stone-600 dark:text-zinc-400 max-w-sm leading-relaxed">
              Contemporary luxury apparel, tailored trousers, court footwear, and signature fragrances. Cash on Delivery nationwide across Bangladesh.
            </p>
          </div>

          {/* Archive Links */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-medium text-stone-500 dark:text-zinc-400">
              Archive
            </h3>
            <ul className="space-y-2.5 text-sm text-[#111111] dark:text-zinc-300">
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('Upperwear')}
                  className="hover:opacity-65 transition-opacity cursor-pointer"
                >
                  Upperwear
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('Bottomwear')}
                  className="hover:opacity-65 transition-opacity cursor-pointer"
                >
                  Bottomwear
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('Shoes/Sneakers')}
                  className="hover:opacity-65 transition-opacity cursor-pointer"
                >
                  Shoes &amp; Sneakers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('Perfume')}
                  className="hover:opacity-65 transition-opacity cursor-pointer"
                >
                  Perfume
                </button>
              </li>
            </ul>
          </div>

          {/* Client Concierge */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-medium text-stone-500 dark:text-zinc-400">
              Concierge &amp; Socials
            </h3>
            <div className="space-y-2 text-sm text-stone-600 dark:text-zinc-400">
              <p>
                WhatsApp:{' '}
                <a
                  href={`https://wa.me/${(storeSettings.whatsappNumber || STORE_INFO.whatsappNumber).replace(/\D/g, '')}?text=${encodeURIComponent(
                    'Hello SPARTA Support!'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono tabular-nums text-[#111111] dark:text-zinc-200 hover:underline"
                >
                  {storeSettings.whatsappNumber ? `+${storeSettings.whatsappNumber.replace(/\D/g, '')}` : STORE_INFO.phone}
                </a>
              </p>
              <p>
                Email:{' '}
                <a
                  href={`mailto:${STORE_INFO.email}`}
                  className="text-[#111111] dark:text-zinc-200 hover:underline"
                >
                  {STORE_INFO.email}
                </a>
              </p>
              <div className="pt-3 flex items-center gap-3">
                {storeSettings.facebookUrl?.trim() && (
                  <a
                    href={
                      /^https?:\/\//i.test(storeSettings.facebookUrl.trim())
                        ? storeSettings.facebookUrl.trim()
                        : `https://${storeSettings.facebookUrl.trim()}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Follow SPARTA on Facebook"
                    className="p-2.5 rounded-full bg-stone-100 dark:bg-white/5 hover:bg-stone-200 dark:hover:bg-white/10 text-[#111111] dark:text-zinc-200 transition-colors"
                  >
                    <FacebookIcon className="w-4 h-4" />
                  </a>
                )}
                {storeSettings.instagramUrl?.trim() && (
                  <a
                    href={
                      /^https?:\/\//i.test(storeSettings.instagramUrl.trim())
                        ? storeSettings.instagramUrl.trim()
                        : `https://${storeSettings.instagramUrl.trim()}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Follow SPARTA on Instagram"
                    className="p-2.5 rounded-full bg-stone-100 dark:bg-white/5 hover:bg-stone-200 dark:hover:bg-white/10 text-[#111111] dark:text-zinc-200 transition-colors"
                  >
                    <InstagramIcon className="w-4 h-4" />
                  </a>
                )}
                {storeSettings.tiktokUrl?.trim() && (
                  <a
                    href={
                      /^https?:\/\//i.test(storeSettings.tiktokUrl.trim())
                        ? storeSettings.tiktokUrl.trim()
                        : `https://${storeSettings.tiktokUrl.trim()}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Follow SPARTA on TikTok"
                    className="p-2.5 rounded-full bg-stone-100 dark:bg-white/5 hover:bg-stone-200 dark:hover:bg-white/10 text-[#111111] dark:text-zinc-200 transition-colors"
                  >
                    <TikTokIcon className="w-4 h-4" />
                  </a>
                )}
                {storeSettings.whatsappNumber?.trim() && (
                  <a
                    href={`https://wa.me/${storeSettings.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
                      'Hello SPARTA!'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Chat with SPARTA on WhatsApp"
                    className="p-2.5 rounded-full bg-stone-100 dark:bg-white/5 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-[#111111] dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500 dark:text-zinc-400">
          <p>&copy; 2026 SPARTA. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Cash on Delivery Only</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => toggleTheme()}
              className="underline underline-offset-4 hover:text-[#111111] dark:hover:text-white transition-colors cursor-pointer"
            >
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="underline underline-offset-4 hover:text-[#111111] dark:hover:text-white transition-colors cursor-pointer"
            >
              Atelier Portal
            </button>
          </div>
        </div>

        {/* Oversized Architectural Brand Wordmark (Exact Official Logotype) */}
        <div
          aria-hidden="true"
          className="mt-10 sm:mt-12 overflow-hidden select-none pointer-events-none"
        >
          <img
            src={theme === 'dark' ? MEDIA_ASSETS.logoWhite : MEDIA_ASSETS.logoBlack}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full max-w-[1080px] h-auto object-contain object-left opacity-[0.15] transition-opacity duration-200"
          />
        </div>
      </div>
    </footer>
  );
};
