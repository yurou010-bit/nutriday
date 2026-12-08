import React from 'react';
import { FoodCategory, SixGroupServings } from '../types/nutrition';

export const FOOD_PHOTOS = {
  heroPlate: '/src/assets/images/hero_colorful_plate_1796716502804.jpg',
  bento: '/src/assets/images/food_cat_bento_1796716503390.jpg',
  protein: '/src/assets/images/food_cat_protein_1796716503566.jpg',
  produce: '/src/assets/images/food_cat_produce_1796716503835.jpg',
  snacks: '/src/assets/images/food_cat_snacks_1796716504015.jpg',
  myPlate: '/src/assets/images/library_my_plate_1795498901415.jpg',
  macros: '/src/assets/images/library_macronutrients_1795498901264.jpg',
  hydration: '/src/assets/images/library_hydration_wellness_1795498901478.jpg',
  taiwanBento: '/src/assets/images/library_taiwan_bento_1795498901925.jpg',
};

const CATEGORY_BG: Record<FoodCategory, string> = {
  主食穀物: 'bg-amber-50 dark:bg-amber-950/40',
  豆魚蛋肉: 'bg-rose-50 dark:bg-rose-950/40',
  蔬菜類: 'bg-emerald-50 dark:bg-emerald-950/40',
  水果類: 'bg-orange-50 dark:bg-orange-950/40',
  乳品類: 'bg-sky-50 dark:bg-sky-950/40',
  油脂堅果: 'bg-violet-50 dark:bg-violet-950/40',
  外食便當麵食: 'bg-yellow-50 dark:bg-yellow-950/40',
  飲品與點心: 'bg-teal-50 dark:bg-teal-950/40',
};

const renderCategorySvg = (category: FoodCategory) => {
  switch (category) {
    case '主食穀物':
      return (
        <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
          <path d="M7 18C7 24.5 11.5 29 18 29C24.5 29 29 24.5 29 18H7Z" fill="#E39D5C" />
          <path d="M9 18C9 12.5 13 9 18 9C23 9 27 12.5 27 18H9Z" fill="#FFF7E8" stroke="#D8B98B" strokeWidth="1.2" />
          <circle cx="15" cy="14" r="1" fill="#A67B5B" />
          <circle cx="19" cy="13" r="1" fill="#A67B5B" />
          <circle cx="21" cy="16" r="1" fill="#A67B5B" />
          <rect x="13" y="29" width="10" height="2.2" rx="1.1" fill="#C47C42" />
        </svg>
      );
    case '豆魚蛋肉':
      return (
        <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
          <ellipse cx="18" cy="19" rx="11" ry="8" fill="#F28A72" />
          <path d="M9 19C12 15 17 15 20 19C23 23 27 21 28 19" stroke="#FFD6CC" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <circle cx="24" cy="13" r="4.5" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
          <circle cx="24" cy="13" r="2.2" fill="#F5B041" />
        </svg>
      );
    case '蔬菜類':
      return (
        <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
          <rect x="16" y="20" width="4" height="9" rx="1.5" fill="#77B255" />
          <circle cx="13" cy="16" r="5" fill="#4E9A51" />
          <circle cx="23" cy="16" r="5" fill="#4E9A51" />
          <circle cx="18" cy="12" r="5.5" fill="#63B465" />
        </svg>
      );
    case '水果類':
      return (
        <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
          <path d="M18 11C13 11 9 14.5 9 20C9 25.5 13 29 18 29C23 29 27 25.5 27 20C27 14.5 23 11 18 11Z" fill="#E86A5D" />
          <path d="M18 11C18 8 20.5 6.5 23 7C22 9.5 20 11 18 11Z" fill="#65A86E" />
          <path d="M13 16C12.5 18 12.5 20.5 13.5 22" stroke="#FFB5AD" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case '乳品類':
      return (
        <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
          <path d="M13 10H23L25 15V28C25 29.1 24.1 30 23 30H13C11.9 30 11 29.1 11 28V15L13 10Z" fill="#FFFFFF" stroke="#85B4D4" strokeWidth="1.5" />
          <rect x="12" y="18" width="12" height="7" fill="#CBE4F5" />
          <rect x="13" y="7" width="10" height="3" rx="1" fill="#6FA3C7" />
        </svg>
      );
    case '油脂堅果':
      return (
        <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
          <path d="M18 7C23.5 7 27 13 27 20C27 25.5 23 29 18 29C13 29 9 25.5 9 20C9 13 12.5 7 18 7Z" fill="#82B366" />
          <path d="M18 10C21.5 10 24 14.5 24 19.5C24 23.5 21.5 26 18 26C14.5 26 12 23.5 12 19.5C12 14.5 14.5 10 18 10Z" fill="#DCE89C" />
          <circle cx="18" cy="20" r="4" fill="#9C6B43" />
        </svg>
      );
    case '外食便當麵食':
      return (
        <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
          <rect x="6" y="9" width="24" height="18" rx="4" fill="#D99B66" />
          <rect x="8.5" y="11.5" width="9" height="13" rx="1.5" fill="#FFFDF7" />
          <rect x="19" y="11.5" width="8.5" height="6" rx="1.5" fill="#7AB87E" />
          <rect x="19" y="18.5" width="8.5" height="6" rx="1.5" fill="#F08A6C" />
        </svg>
      );
    case '飲品與點心':
      return (
        <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
          <path d="M11 13H25L23 29H13L11 13Z" fill="#E8C39E" />
          <path d="M10 13H26" stroke="#82A88D" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M20 7L17.5 19" stroke="#5F876B" strokeWidth="2" strokeLinecap="round" />
          <circle cx="15" cy="25" r="1.4" fill="#4A3525" />
          <circle cx="18.5" cy="26" r="1.4" fill="#4A3525" />
          <circle cx="21.5" cy="24.5" r="1.4" fill="#4A3525" />
        </svg>
      );
  }
};

export const FoodCategoryVisual: React.FC<{
  category: FoodCategory;
  size?: 'sm' | 'md';
}> = ({ category, size = 'md' }) => {
  const sizeClass = size === 'sm' ? 'w-9 h-9 rounded-xl' : 'w-11 h-11 rounded-xl';
  return (
    <div
      className={`${sizeClass} ${CATEGORY_BG[category]} border border-black/5 dark:border-white/10 flex items-center justify-center shrink-0`}
    >
      {renderCategorySvg(category)}
    </div>
  );
};

const SIX_GROUP_TO_CAT: Record<keyof SixGroupServings, FoodCategory> = {
  grains: '主食穀物',
  protein: '豆魚蛋肉',
  vegetables: '蔬菜類',
  fruits: '水果類',
  dairy: '乳品類',
  fats: '油脂堅果',
};

export const SixGroupVisual: React.FC<{ groupKey: keyof SixGroupServings }> = ({ groupKey }) => {
  return <FoodCategoryVisual category={SIX_GROUP_TO_CAT[groupKey]} size="sm" />;
};
