import { store } from '@/config/store'
import type { Option, Product } from '@/data/catalog'

export interface Line { product: Product; option: Option; qty: number }
export const money = (n: number) => `${n.toLocaleString('ru-RU').replace(/\s/g, '\u00A0')}\u00A0₸`

export function plural(n: number, one: string, few: string, many: string) {
  const d = n % 10
  const h = n % 100
  if (d === 1 && h !== 11) return one
  return d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many
}

/** «10 мл, оттенок Ribbon» или просто «200 мл». */
export const optionLabel = (p: Product, o: Option) =>
  [p.volume, o.name === p.volume ? '' : p.kind === 'Объём' || p.kind === 'Вид' ? o.name.toLowerCase() : `${p.kind.toLowerCase()} ${o.name}`].filter(Boolean).join(', ')

/** Сумма, выгода по старым ценам и каждая третья маска бесплатно (самая дешёвая из набора). */
export function totals(lines: Line[]) {
  const sum = (f: (l: Line) => number) => lines.reduce((s, l) => s + f(l) * l.qty, 0)
  const goods = sum((l) => l.option.price)
  const units = lines.filter((l) => l.product.threeForTwo).flatMap((l) => Array<number>(l.qty).fill(l.option.price)).sort((a, b) => a - b)
  const masks = units.slice(0, Math.floor(units.length / 3)).reduce((s, x) => s + x, 0)
  const full = sum((l) => Math.max(l.option.old ?? 0, l.option.price))
  return { goods, masks, total: goods - masks, saved: full - goods + masks, full, masksLeft: units.length ? (3 - (units.length % 3)) % 3 : 0 }
}

export interface Form { name: string; phone: string; delivery: string; address: string; shop: string }

/** Номер заказа одинаковый в WhatsApp и в таблице: «2912-K7QMX» (день, месяц и пять случайных знаков). */
export function orderId(now = new Date()) {
  const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const two = (n: number) => String(n).padStart(2, '0')
  return `${two(now.getDate())}${two(now.getMonth() + 1)}-${[...crypto.getRandomValues(new Uint8Array(5))].map((x) => abc[x % abc.length]).join('')}`
}

const getting = (form: Form) => {
  const way = store.delivery.find((d) => d.id === form.delivery) ?? store.delivery[0]
  const where = way.ask ? form.address.trim() : form.shop
  return `${way.label}${where ? `, ${where}` : ''}`
}

export function orderUrl(id: string, lines: Line[], form: Form) {
  const t = totals(lines)
  const text = [
    `Здравствуйте! Хочу оформить заказ в *${store.name}*`,
    `Заказ № ${id}`,
    '',
    ...lines.map((l, i) => `${i + 1}. *${l.product.brand}*, ${l.product.name}\n    ${optionLabel(l.product, l.option)}\n    ${l.qty} шт × ${money(l.option.price)} = ${money(l.option.price * l.qty)}`),
    '',
    ...(t.masks ? [`Акция «3 по цене 2»: −${money(t.masks)}`] : []),
    `*Итого: ${money(t.total)}*`,
    ...(t.saved ? [`Моя выгода: ${money(t.saved)}`] : []),
    '',
    `Имя: ${form.name.trim()}`,
    `Телефон: ${form.phone.trim()}`,
    `Получение: ${getting(form)}`,
  ].join('\n')
  return `https://wa.me/${store.orderWhatsapp}?text=${encodeURIComponent(text)}`
}

/** Записывает заказ в лист «Заказы». Покупателя не задерживает: если таблица не ответит, заказ всё равно уйдёт в WhatsApp. */
export function saveOrder(id: string, lines: Line[], form: Form) {
  if (!store.api) return
  const body = JSON.stringify({
    id,
    name: form.name.trim(),
    phone: form.phone.trim(),
    getting: getting(form),
    items: lines.map((l) => ({ title: `${l.product.brand}, ${l.product.name} (${optionLabel(l.product, l.option)})`, qty: l.qty, price: l.option.price })),
    total: totals(lines).total,
  })
  // простой текст, чтобы браузер не спрашивал у Google разрешения; повтор безопасен: скрипт узнаёт заказ по номеру
  const send = () => fetch(store.api, { method: 'POST', body, keepalive: true }).then((r) => { if (!r.ok) throw new Error(String(r.status)) })
  send().catch(() => setTimeout(() => send().catch(() => {}), 4000))
}
