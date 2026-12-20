export const siteConfig = {
  name: 'DynoCore',
  slogan: 'Точная настройка мощности. Без лишнего риска.',
  description:
    'Чип-тюнинг и диагностика ЭБУ в Беларуси. Калибровка под автомобиль, резервная копия заводской прошивки.',
  url: import.meta.env.SITE_URL ?? 'https://dynocore.by',
  locale: 'ru_BY',
  // TODO: placeholder number, replace with the real phone before launch.
  phone: '+375 29 000-00-00',
  email: 'hello@dynocore.by',
  address: 'Минск, адрес сервиса уточняется',
  workingHours: 'Пн-Сб 09:00-19:00',
  messengers: {
    telegram: 'https://t.me/dynocore',
    viber: 'viber://chat?number=%2B375290000000',
    whatsapp: 'https://wa.me/375290000000',
    instagram: 'https://www.instagram.com/dynocore.by/'
  }
};

export const phoneHref = `tel:${siteConfig.phone.replace(/[^\d+]/g, '')}`;

export const mainNav: { href: string; label: string; match?: string[] }[] = [
  { href: '/chip-tyuning/', label: 'Чип-тюнинг' },
  {
    href: '/diagnostika-egr/',
    label: 'DPF / EGR / AdBlue',
    match: ['/problemy-dpf-fap/', '/diagnostika-adblue-scr/']
  },
  { href: '/ceny/', label: 'Цены' },
  { href: '/raboty/', label: 'Работы' },
  { href: '/blog/', label: 'Блог' },
  { href: '/kontakty/', label: 'Контакты' }
];

export const footerNav = [
  { href: '/chip-tyuning-dizel/', label: 'Дизель' },
  { href: '/chip-tyuning-benzin/', label: 'Бензин' },
  { href: '/problemy-dpf-fap/', label: 'DPF/FAP' },
  { href: '/diagnostika-adblue-scr/', label: 'AdBlue/SCR' },
];
