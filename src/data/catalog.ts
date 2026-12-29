/**
 * Каталог, акции и категории. Товары взяты как пример, цены и скидки примерные.
 * Те же поля читаются из Google Таблицы: см. sheet.ts и data/catalog.csv.
 */
export const categories = [
  { id: 'face', label: 'Уход за лицом', photo: 'snail-essence' },
  { id: 'masks', label: 'Маски', photo: 'collagen-mask' },
  { id: 'health', label: 'БАДы и женьшень', photo: 'hong-sam-won' },
  { id: 'lux', label: 'Люкс', photo: 'ginseng-cream' },
  { id: 'makeup', label: 'Макияж', photo: 'red-cushion' },
  { id: 'hair', label: 'Волосы', photo: 'hair-oil' },
  { id: 'gift', label: 'Подарочные наборы', photo: 'sulwhasoo-set' },
] as const
export type CategoryId = (typeof categories)[number]['id']

export const skins = ['Жирная', 'Сухая', 'Комбинированная', 'Чувствительная']
export const purposes = ['Увлажнение', 'Очищение', 'Анти-акне', 'Сияние', 'Упругость']

/** Слайд карусели. В таблице это одна строка листа «Акции». */
export interface Promo {
  id: string
  title: string
  text: string
  cta: string
  /** Какие товары открыть по клику: название из showcases, категория или слово для поиска, например бренд. */
  show: string
  /** Название из promoColors. */
  color: string
  /** Готовая композиция («слайд-уход»), имя файла с сайта или ссылка на фото. */
  photo: string
}
export const promos: Promo[] = [
  { id: 'promo-1', title: 'Новогодние скидки на корейский уход', text: 'Сыворотки, кремы и SPF любимых брендов', cta: 'Смотреть скидки', show: 'Скидки на уход', color: 'Синий', photo: 'слайд-уход' },
  { id: 'promo-2', title: 'Sulwhasoo: уход с женьшенем', text: 'Люксовая линия для зрелой кожи', cta: 'Смотреть люкс', show: 'Люкс', color: 'Золотой', photo: 'слайд-люкс' },
  { id: 'promo-3', title: 'Красный женьшень из Кореи', text: 'Стики, экстракт и напитки JungKwanJang', cta: 'Выбрать', show: 'БАДы и женьшень', color: 'Красный', photo: 'слайд-женьшень' },
  { id: 'promo-4', title: '3 по цене 2 на маски', text: 'Скидка посчитается в корзине сама', cta: 'Собрать три маски', show: '3 по цене 2', color: 'Селадон', photo: 'слайд-маски' },
]
export const promoColors: Record<string, { bg: string; dark?: boolean }> = {
  Синий: { bg: '#172655', dark: true },
  Золотой: { bg: '#e3c278' },
  Красный: { bg: '#a3202b', dark: true },
  Селадон: { bg: '#b5cfc4' },
  Розовый: { bg: '#f3c6cf' },
  Белый: { bg: '#eef1f7' },
}
/** Готовые подборки для клика по акции. Кроме них подходят названия категорий и слова для поиска. */
export const showcases: Record<string, (p: Product) => boolean> = {
  'Все скидки': (p) => discount(p) > 0,
  'Скидки на уход': (p) => discount(p) > 0 && !p.gift && (p.categories.includes('face') || p.categories.includes('masks')),
  '3 по цене 2': (p) => !!p.threeForTwo,
  Новинки: (p) => p.badge === 'НОВИНКА',
  'Сейчас в тренде': (p) => !!p.trend,
}

export type Badge = 'ХИТ' | 'ТРЕНД' | 'НОВИНКА' | 'GIFT SET'
export interface Option { name: string; price: number; old?: number; color?: string; photo?: string }
export interface Product {
  id: string
  brand: string
  name: string
  categories: CategoryId[]
  badge?: Badge
  /** Полка «Сейчас в тренде». */
  trend?: boolean
  threeForTwo?: boolean
  /** Слова, по которым товар тоже находится в поиске. */
  alias: string
  skin: string[]
  purpose: string[]
  /** Объём, если он один на все варианты. */
  volume?: string
  kind: 'Оттенок' | 'Объём' | 'Вид' | 'Аромат'
  options: Option[]
  photos: string[]
  about: string
  how: string
  gift?: { who: string; items: string[] }
  soldOut?: boolean
}

export const discount = (p: Pick<Product, 'options'>, o = p.options[0]) => (o.old && o.old > o.price ? Math.round((1 - o.price / o.old) * 100) : 0)

const all = skins
const shades = (list: [string, string, string][], price: number, old?: number): Option[] => list.map(([name, color, photo]) => ({ name, color, photo, price, old }))
const one = (name: string, price: number, old?: number): Option[] => [{ name, price, old }]

export const catalog: Product[] = [
  {
    id: 'snail-96-essence', brand: 'COSRX', name: 'Эссенция с муцином улитки Advanced Snail 96', categories: ['face'], badge: 'ХИТ', trend: true,
    alias: 'улитка муцин корейская сыворотка косрикс косаркс', skin: all, purpose: ['Увлажнение', 'Упругость'], volume: '100 мл', kind: 'Объём',
    options: one('100 мл', 9900, 13500), photos: ['snail-essence', 'snail-essence-2'],
    about: 'Самая известная корейская эссенция: 96% фильтрата муцина улитки. Увлажняет, смягчает и помогает коже выглядеть ровнее.',
    how: 'После тонера нанесите пару нажатий на лицо и вбейте ладонями. Сверху крем.',
  },
  {
    id: 'pdrn-serum', brand: 'Medicube', name: 'Ампула PDRN Pink Peptide Serum', categories: ['face'], badge: 'НОВИНКА', trend: true,
    alias: 'ампула сыворотка пдрн пептиды медикьюб лосось', skin: ['Сухая', 'Комбинированная', 'Чувствительная'], purpose: ['Сияние', 'Увлажнение'], volume: '30 мл', kind: 'Объём',
    options: one('30 мл', 11900, 19900), photos: ['pdrn-serum', 'pdrn-serum-2'], about: 'Розовая сыворотка с PDRN, пептидами и ниацинамидом. Выравнивает тон и делает кожу гладкой, с влажным сиянием.', how: 'Нанесите 2–3 капли на чистую кожу после тонера, утром и вечером. Сверху нанесите крем.',
  },
  {
    id: 'ginseng-cream', brand: 'Sulwhasoo', name: 'Крем с женьшенем Concentrated Ginseng', categories: ['lux', 'face'], badge: 'ХИТ', trend: true,
    alias: 'сульвасу соль хва су люкс омолаживающий антивозрастной женьшень', skin: ['Сухая', 'Комбинированная'], purpose: ['Упругость', 'Увлажнение'], volume: '60 мл', kind: 'Объём',
    options: one('60 мл', 129000), photos: ['ginseng-cream', 'ginseng-cream-2'],
    about: 'Знаменитый крем Sulwhasoo на корейском женьшене. Плотная, но не жирная текстура делает кожу более упругой и гладкой.',
    how: 'Нагрейте немного крема в ладонях и прижмите к лицу и шее, утром и вечером.',
  },
  {
    id: 'everytime', brand: 'JungKwanJang', name: 'Красный женьшень в стиках Everytime', categories: ['health'], badge: 'ХИТ', trend: true,
    alias: 'бад женьшень кгк cheong kwan jang энергия тоник чонгванджан', skin: [], purpose: [], kind: 'Объём',
    options: [{ name: '10 стиков', price: 19900 }, { name: '30 стиков', price: 52900, old: 59700 }], photos: ['everytime', 'everytime-2'],
    about: 'Экстракт шестилетнего красного женьшеня в удобных стиках: один в сумку и на весь день. БАД, не лекарство: есть противопоказания, посоветуйтесь с врачом.',
    how: 'Один стик в день, запить водой. Лучше утром или днём.',
  },
  {
    id: 'relief-sun', brand: 'Beauty of Joseon', name: 'Солнцезащитный крем Relief Sun SPF 50+', categories: ['face'], badge: 'ХИТ', trend: true,
    alias: 'спф санскрин рис пробиотики чосон бьюти оф джосон', skin: all, purpose: ['Увлажнение', 'Сияние'], volume: '50 мл', kind: 'Объём',
    options: one('50 мл', 8900, 11500), photos: ['relief-sun', 'relief-sun-2'],
    about: 'SPF 50+ PA++++ с рисом и ниацинамидом. Ложится как лёгкий крем, без белого следа и жирного блеска.',
    how: 'Последний шаг утреннего ухода: две полоски на лицо и шею. Обновляйте каждые два часа на солнце.',
  },
  {
    id: 'red-cushion', brand: 'TIRTIR', name: 'Кушон Mask Fit Red Cushion', categories: ['makeup'], badge: 'ТРЕНД', trend: true,
    alias: 'тональный крем тиртир красный кушон', skin: all, purpose: ['Сияние'], volume: '18 г', kind: 'Оттенок',
    options: shades([['17C Porcelain', '#F1D9C6', 'red-cushion'], ['21N Ivory', '#EBCBAF', 'red-cushion'], ['23N Sand', '#DDB694', 'red-cushion']], 14900), photos: ['red-cushion-2'],
    about: 'Стойкий кушон с плотным покрытием и сияющим финишем. Не забивается в поры и держится весь день.',
    how: 'Наберите немного средства на пуф и вбейте лёгкими движениями от центра лица.',
  },
  {
    id: 'reedle-shot-100', brand: 'VT Cosmetics', name: 'Эссенция Reedle Shot 100', categories: ['face'], badge: 'ТРЕНД', trend: true,
    alias: 'микроиглы ридл шот спикулы вт косметикс', skin: ['Жирная', 'Комбинированная', 'Сухая'], purpose: ['Сияние', 'Упругость'], volume: '50 мл', kind: 'Объём',
    options: one('50 мл', 14900, 18900), photos: ['reedle-shot', 'reedle-shot-2'],
    about: 'Эссенция с микроспикулами: слегка покалывает и помогает следующему уходу впитаться лучше. Первый уровень, для начала.',
    how: 'Вечером после умывания нанесите 2 нажатия, избегая глаз. Затем успокаивающий крем, утром SPF.',
  },
  {
    id: 'lip-sleeping-mask', brand: 'Laneige', name: 'Ночная маска для губ Lip Sleeping Mask', categories: ['face', 'masks'], badge: 'ХИТ', trend: true,
    alias: 'маска губы ланейдж ланеж бальзам', skin: all, purpose: ['Увлажнение'], volume: '20 г', kind: 'Аромат',
    options: shades([['Berry', '#D9536B', 'lip-mask-berry'], ['Peach Iced Tea', '#F0743C', 'lip-mask-peach'], ['Strawberry Shortcake', '#E8506A', 'lip-mask-strawberry'], ['Matcha Bubble Tea', '#A9C08C', 'lip-mask-matcha'], ['Taro Bubble Tea', '#B79BC4', 'lip-mask-taro']], 11900),
    photos: [], about: 'Плотный бальзам, который работает, пока вы спите: утром губы мягкие, без сухих корочек.', how: 'Нанесите щедрый слой перед сном. Утром уберите остатки салфеткой.',
  },
  {
    id: 'collagen-mask', brand: 'Biodance', name: 'Гидрогелевая маска Bio-Collagen Real Deep', categories: ['masks'], badge: 'ХИТ', threeForTwo: true,
    alias: 'тканевая маска коллаген биоданс ночная', skin: ['Сухая', 'Комбинированная', 'Чувствительная'], purpose: ['Увлажнение', 'Сияние'], volume: '1 шт', kind: 'Объём',
    options: one('1 шт', 3500), photos: ['collagen-mask', 'collagen-mask-2'], about: 'Маска, которая становится прозрачной, когда отдаёт сыворотку коже. Утром лицо выглядит отдохнувшим и плотным.', how: 'Держите на чистом лице 3–4 часа или всю ночь. Снимите, когда маска станет прозрачной.',
  },
  {
    id: 'juicy-tint', brand: 'rom&nd', name: 'Тинт для губ Juicy Lasting Tint', categories: ['makeup'], badge: 'ХИТ', trend: true,
    alias: 'роменд romand тинт губы помада', skin: all, purpose: ['Сияние'], volume: '5,5 г', kind: 'Оттенок',
    options: shades([['02 Nucadamia', '#C9745C', 'tint-02'], ['04 Fig Fig', '#8E2F4C', 'tint-04'], ['20 Juju Fig', '#B0524E', 'tint-20'], ['23 Peach Peach Me', '#D9705F', 'tint-23']], 5900), photos: ['tint-swatch'],
    about: 'Сочный глянцевый тинт: цвет остаётся на губах, даже когда блеск сошёл.',
    how: 'Один слой для лёгкого тона, два для насыщенного.',
  },
  {
    id: 'relief-cream', brand: 'Dr. Althea', name: 'Крем 345 Relief Cream', categories: ['face'], badge: 'НОВИНКА', trend: true,
    alias: 'крем успокаивающий доктор алтея 345 прыщи покраснение', skin: ['Жирная', 'Комбинированная', 'Чувствительная'], purpose: ['Анти-акне', 'Увлажнение'], volume: '50 мл', kind: 'Объём',
    options: one('50 мл', 11900), photos: ['relief-cream', 'relief-cream-2'], about: 'Лёгкий восстанавливающий крем, который успокаивает кожу после высыпаний и покраснений. Увлажняет и не оставляет жирной плёнки.', how: 'Нанесите на лицо последним шагом ухода, утром и вечером. Утром завершите SPF.',
  },
  {
    id: 'sulwhasoo-set', brand: 'Sulwhasoo', name: 'Набор бестселлеров Cult Classics', categories: ['gift', 'lux'], badge: 'GIFT SET',
    alias: 'подарок маме новый год 8 марта сульвасу', skin: all, purpose: ['Упругость', 'Увлажнение'], volume: '2 средства и косметичка', kind: 'Объём',
    options: one('2 средства и косметичка', 89900, 112000), photos: ['sulwhasoo-set', 'sulwhasoo-set-2'],
    about: 'Знакомство с люксовой линией: сыворотка First Care и крем с женьшенем в прозрачной косметичке.',
    how: 'Сначала сыворотка на чистую кожу, затем крем.',
    gift: { who: 'Маме', items: ['Сыворотка First Care Activating, 60 мл', 'Крем с женьшенем, 30 мл', 'Прозрачная косметичка'] },
  },
  {
    id: 'snail-trio', brand: 'COSRX', name: 'Набор Snail Mucin Trio', categories: ['gift', 'face'], badge: 'GIFT SET',
    alias: 'подарок подруге улитка набор косрикс', skin: all, purpose: ['Увлажнение'], volume: '3 средства', kind: 'Объём',
    options: one('3 средства', 25900, 33500), photos: ['snail-trio', 'snail-trio-2'],
    about: 'Вся базовая линия с муцином улитки: умывание, эссенция и крем. Готовый уход на утро и вечер.',
    how: 'Умывание, затем эссенция, затем крем.',
    gift: { who: 'Подруге', items: ['Гель для умывания', 'Эссенция Snail 96', 'Крем Snail 92'] },
  },
  {
    id: 'ginseng-gift', brand: 'JungKwanJang', name: 'Подарочный набор с красным женьшенем', categories: ['gift', 'health'], badge: 'GIFT SET',
    alias: 'подарок родителям мужчине женьшень бад', skin: [], purpose: [], volume: 'набор', kind: 'Объём',
    options: one('набор', 62900, 75000), photos: ['ginseng-gift', 'ginseng-gift-2'],
    about: 'Женьшень, завёрнутый в традиционный корейский платок поджаги. Готовый подарок старшим. БАД, не лекарство: есть противопоказания, посоветуйтесь с врачом.',
    how: 'Согласно инструкции на упаковке каждого средства.',
    gift: { who: 'Родителям', items: ['Средства с красным женьшенем', 'Платок поджаги'] },
  },
  {
    id: 'smore-kisses-set', brand: 'Laneige', name: "Набор для губ S'more Kisses", categories: ['gift'], badge: 'GIFT SET',
    alias: 'подарок подруге бокс губы ланейдж новый год 8 марта', skin: all, purpose: ['Увлажнение'], volume: '2 средства', kind: 'Объём',
    options: one('2 средства', 15900, 21200), photos: ['smore-set', 'smore-set-2'], about: 'Лимитированный дуэт со вкусом десерта: ночная маска «Шоколад» и дневной бальзам «Ваниль» в праздничной коробке.', how: 'Бальзам носите днём, маску наносите на ночь.',
    gift: { who: 'Подруге', items: ['Ночная маска для губ, шоколад', 'Бальзам Lip Glowy Balm, ваниль'] },
  },
  {
    id: 'heartleaf-toner', brand: 'Anua', name: 'Успокаивающий тонер Heartleaf 77', categories: ['face'], badge: 'ХИТ',
    alias: 'ануа хауттюйния тоник прыщи покраснение', skin: ['Жирная', 'Комбинированная', 'Чувствительная'], purpose: ['Анти-акне', 'Увлажнение'], kind: 'Объём',
    options: [{ name: '250 мл', price: 10900, old: 13900 }, { name: '500 мл', price: 16900 }], photos: ['heartleaf-toner', 'heartleaf-toner-2'],
    about: 'Лёгкий тонер, где 77% экстракта хауттюйнии. Снимает покраснения и не сушит, подходит на каждый день.',
    how: 'После умывания нанесите ладонями или ватным диском.',
  },
  {
    id: 'heartleaf-oil', brand: 'Anua', name: 'Гидрофильное масло Heartleaf Pore Control', categories: ['face'],
    alias: 'ануа очищение умывание черные точки макияж демакияж', skin: all, purpose: ['Очищение'], volume: '200 мл', kind: 'Объём',
    options: one('200 мл', 10500), photos: ['heartleaf-oil', 'heartleaf-oil-2'],
    about: 'Растворяет макияж, SPF и себум, смывается водой без плёнки.',
    how: 'Массируйте сухое лицо минуту, добавьте воду и смойте. Затем пенка.',
  },
  {
    id: 'centella-ampoule', brand: 'SKIN1004', name: 'Ампула с центеллой Madagascar Centella', categories: ['face'], badge: 'ХИТ',
    alias: 'скин1004 центелла сыворотка успокаивающая', skin: all, purpose: ['Анти-акне', 'Увлажнение'], kind: 'Объём',
    options: [{ name: '30 мл', price: 5900 }, { name: '100 мл', price: 11900, photo: 'centella-ampoule-2' }], photos: ['centella-ampoule'],
    about: 'Чистый экстракт центеллы с Мадагаскара. Успокаивает раздражённую кожу и легко сочетается с любым уходом.',
    how: 'Нанесите несколько капель после тонера, утром и вечером.',
  },
  {
    id: 'dive-in-serum', brand: 'Torriden', name: 'Сыворотка DIVE-IN с гиалуроновой кислотой', categories: ['face'], badge: 'ТРЕНД',
    alias: 'торриден гиалуронка увлажняющая', skin: all, purpose: ['Увлажнение'], volume: '50 мл', kind: 'Объём',
    options: one('50 мл', 9900, 12900), photos: ['dive-in-serum', 'dive-in-serum-2', 'dive-in-serum-3'],
    about: 'Пять видов гиалуроновой кислоты в лёгкой водной текстуре. Убирает стянутость и не липнет.',
    how: 'Нанесите на влажную кожу после тонера, затем крем.',
  },
  {
    id: 'dynasty-cream', brand: 'Beauty of Joseon', name: 'Крем Dynasty Cream', categories: ['face'],
    alias: 'чосон женьшень рис питательный', skin: ['Сухая', 'Комбинированная'], purpose: ['Увлажнение', 'Сияние'], volume: '50 мл', kind: 'Объём',
    options: one('50 мл', 10900), photos: ['dynasty-cream', 'dynasty-cream-2'],
    about: 'Крем по мотивам ухода корейских придворных дам: рисовая вода, женьшень и сквалан. Кожа мягкая и сияющая.',
    how: 'Последним шагом ухода, утром и вечером.',
  },
  {
    id: 'snail-92-cream', brand: 'COSRX', name: 'Крем с муцином улитки Snail 92', categories: ['face'],
    alias: 'улитка крем косрикс', skin: all, purpose: ['Увлажнение', 'Упругость'], volume: '100 г', kind: 'Объём',
    options: one('100 г', 10900), photos: ['snail-cream', 'snail-cream-2'],
    about: 'Гелевый крем, который увлажняет и восстанавливает кожу. Тянется, быстро впитывается и не оставляет жирности.',
    how: 'Нанесите после эссенции и дайте впитаться.',
  },
  {
    id: 'bean-essence', brand: 'Mixsoon', name: 'Эссенция Bean Essence', categories: ['face'], badge: 'НОВИНКА',
    alias: 'миксун соя бобы ферменты', skin: all, purpose: ['Сияние', 'Увлажнение'], volume: '50 мл', kind: 'Объём',
    options: one('50 мл', 13900), photos: ['bean-essence', 'bean-essence-2'],
    about: 'Ферментированная соя в густой тягучей эссенции. Мягко убирает шероховатость и оставляет гладкость.',
    how: 'Помассируйте по коже минуту, затем вбейте остатки.',
  },
  {
    id: 'birch-sunscreen', brand: 'Round Lab', name: 'Солнцезащитный крем Birch Juice SPF 50+', categories: ['face'], badge: 'ХИТ',
    alias: 'spf 50 спф санскрин солнцезащитный береза раунд лаб', skin: ['Сухая', 'Комбинированная', 'Чувствительная'], purpose: ['Увлажнение'], volume: '50 мл', kind: 'Объём',
    options: one('50 мл', 7700, 10900), photos: ['birch-sunscreen', 'birch-sunscreen-2', 'birch-sunscreen-3'], about: 'Увлажняющий SPF 50+ PA++++ с берёзовым соком и гиалуроновой кислотой. Ложится как лёгкий крем, без белого следа, хорош под макияж.', how: 'Нанесите последним шагом утреннего ухода, примерно две полоски крема на лицо и шею.',
  },
  {
    id: 'dokdo-toner', brand: 'Round Lab', name: 'Тонер 1025 Dokdo Toner', categories: ['face'],
    alias: 'тоник раунд лаб докдо', skin: all, purpose: ['Очищение', 'Увлажнение'], kind: 'Объём',
    options: [{ name: '200 мл', price: 8900, photo: 'dokdo-toner' }, { name: '500 мл', price: 15900, photo: 'dokdo-toner-500' }],
    photos: ['dokdo-toner-2'], about: 'Мягкий тонер на морской воде с минералами. Убирает остатки умывания, освежает и готовит кожу к сыворотке.', how: 'После умывания протрите лицо ватным диском или нанесите ладонями.',
  },
  {
    id: 'zero-pore-pad', brand: 'Medicube', name: 'Пэды для пор Zero Pore Pad 2.0', categories: ['face'], badge: 'НОВИНКА',
    alias: 'пэды диски кислоты поры aha bha медикьюб черные точки', skin: ['Жирная', 'Комбинированная'], purpose: ['Очищение', 'Анти-акне'], volume: '70 шт', kind: 'Объём',
    options: one('70 шт', 11200, 14900), photos: ['zero-pore-pad', 'zero-pore-pad-2'], about: 'Пропитанные диски с AHA и BHA: рельефной стороной отшелушивают, гладкой успокаивают. Поры выглядят чище и меньше.', how: 'Протрите лицо рельефной стороной, затем гладкой. Начните с 2–3 раз в неделю, днём обязателен SPF.',
  },
  {
    id: 'mediheal-mask', brand: 'Mediheal', name: 'Тканевая маска Essential Mask', categories: ['masks'], threeForTwo: true,
    alias: 'тканевая маска чайное дерево коллаген медихил', skin: all, purpose: ['Увлажнение', 'Анти-акне'], volume: '1 шт', kind: 'Вид',
    options: [{ name: 'Чайное дерево', price: 990, photo: 'teatree-mask' }, { name: 'Коллаген', price: 990, photo: 'collagen-essential' }],
    photos: ['teatree-mask-2'], about: 'Маска на каждый день. С чайным деревом успокаивает высыпания, с коллагеном увлажняет и разглаживает.', how: 'Наложите на чистую кожу на 15–20 минут, остатки сыворотки вбейте пальцами.',
  },
  {
    id: 'recharging-mask', brand: 'Sulwhasoo', name: 'Ночная маска Overnight Recharging', categories: ['lux', 'masks'],
    alias: 'сульвасу ночная маска восстановление', skin: ['Сухая', 'Комбинированная'], purpose: ['Увлажнение', 'Упругость'], volume: '120 мл', kind: 'Объём',
    options: one('120 мл', 35900), photos: ['recharging-mask', 'recharging-mask-2'],
    about: 'Кремовая маска, которая работает, пока вы спите. Утром кожа отдохнувшая и мягкая.',
    how: 'Последним шагом вечернего ухода, 2–3 раза в неделю.',
  },
  {
    id: 'first-care', brand: 'Sulwhasoo', name: 'Сыворотка First Care Activating', categories: ['lux', 'face'], badge: 'ХИТ',
    alias: 'сульвасу активатор первый шаг', skin: all, purpose: ['Упругость', 'Сияние'], kind: 'Объём',
    options: [{ name: '60 мл', price: 47900 }, { name: '90 мл', price: 59900, old: 69900 }], photos: ['first-care', 'first-care-2'],
    about: 'Главная сыворотка бренда. Наносится сразу после умывания и готовит кожу к остальному уходу.',
    how: '2–3 нажатия на чистую кожу, вбейте ладонями. Затем тонер и крем.',
  },
  {
    id: 'lux-cushion', brand: 'Sulwhasoo', name: 'Кушон Perfecting Cushion', categories: ['lux', 'makeup'],
    alias: 'сульвасу тональный кушон', skin: all, purpose: ['Сияние'], volume: '15 г', kind: 'Объём',
    options: one('15 г', 39900), photos: ['lux-cushion'],
    about: 'Лёгкий тон с SPF 46 и полуматовым финишем. Выравнивает кожу и не ощущается на лице.',
    how: 'Вбейте пуфом от центра лица к краям.',
  },
  {
    id: 'ginseng-extract', brand: 'JungKwanJang', name: 'Экстракт красного женьшеня', categories: ['health'],
    alias: 'бад женьшень корень энергия паста', skin: [], purpose: [], kind: 'Объём',
    options: [{ name: '50 г', price: 27900 }, { name: '120 г', price: 57900 }], photos: ['ginseng-extract', 'ginseng-extract-2'],
    about: 'Густой концентрат из шестилетнего корня, без добавок. Классика корейских подарков старшим. БАД, не лекарство: есть противопоказания, посоветуйтесь с врачом.',
    how: 'Мерную ложечку развести в тёплой воде, можно с мёдом.',
  },
  {
    id: 'collagen-shot', brand: 'JungKwanJang', name: 'Коллаген с женьшенем Everytime Adapto', categories: ['health'], badge: 'НОВИНКА',
    alias: 'питьевой коллаген бад кожа гранат волосы ногти', skin: [], purpose: [], volume: '10 бутылочек', kind: 'Объём',
    options: one('10 бутылочек', 19900, 24900), photos: ['collagen-shot', 'collagen-shot-2'],
    about: 'Питьевой коллаген с красным женьшенем и гранатом, одна бутылочка на день. БАД, не лекарство: есть противопоказания, посоветуйтесь с врачом.',
    how: 'Одна бутылочка в день, перед употреблением встряхнуть.',
  },
  {
    id: 'hong-sam-won', brand: 'JungKwanJang', name: 'Напиток с женьшенем Hong Sam Won', categories: ['health'],
    alias: 'бад женьшень напиток пакетики имбирь ягоды годжи', skin: [], purpose: [], volume: '20 пакетиков', kind: 'Объём',
    options: one('20 пакетиков', 12900), photos: ['hong-sam-won', 'hong-sam-won-2'],
    about: 'Мягкий вкус женьшеня с травами. Самый лёгкий способ познакомиться с корейским женьшенем. БАД, не лекарство: есть противопоказания, посоветуйтесь с врачом.',
    how: '1–2 пакетика в день, холодным или тёплым.',
  },
  {
    id: 'bb-cream', brand: 'Missha', name: 'BB-крем M Perfect Cover Serum', categories: ['makeup'],
    alias: 'миша бб крем тональный', skin: all, purpose: ['Увлажнение'], volume: '50 мл', kind: 'Оттенок',
    options: shades([['21 Light Beige', '#EBCDB2', 'bb-cream'], ['23 Natural Beige', '#DDB896', 'bb-cream']], 8900, 10900), photos: [],
    about: 'BB-крем с сывороткой в составе, продолжение знаменитого M Perfect Cover. Ровный тон на каждый день.',
    how: 'Распределите тонким слоем пальцами или спонжем.',
  },
  {
    id: 'cer-100', brand: 'Elizavecca', name: 'Маска для волос CER-100 с коллагеном', categories: ['hair'], badge: 'ХИТ',
    alias: 'элизавекка волосы восстановление керамиды', skin: [], purpose: ['Увлажнение'], volume: '100 мл', kind: 'Объём',
    options: one('100 мл', 4500), photos: ['cer-100', 'cer-100-2'],
    about: 'Протеиновая маска для сухих и окрашенных волос. После неё волосы гладкие и легко расчёсываются.',
    how: 'Нанесите на влажные волосы на 5–10 минут, смойте.',
  },
  {
    id: 'keratin-pack', brand: 'La\'dor', name: 'Несмываемая маска Keratin Power Glue', categories: ['hair'],
    alias: 'ладор кератин клей секущиеся кончики', skin: [], purpose: ['Увлажнение'], volume: '150 мл', kind: 'Объём',
    options: one('150 мл', 7900, 9900), photos: ['keratin-pack', 'keratin-pack-2'],
    about: 'Уход с кератином, который «склеивает» секущиеся кончики. Волосы плотнее и послушнее.',
    how: 'Немного средства на влажные кончики, не смывать.',
  },
  {
    id: 'hair-oil', brand: 'La\'dor', name: 'Масло для волос Wonder Hair Oil', categories: ['hair'],
    alias: 'ладор масло блеск кончики', skin: [], purpose: ['Сияние'], volume: '100 мл', kind: 'Объём',
    options: one('100 мл', 8900), photos: ['hair-oil'],
    about: 'Лёгкое масло для блеска, защищает от фена и не утяжеляет.',
    how: '2–3 капли на влажные или сухие кончики.',
  },
]
