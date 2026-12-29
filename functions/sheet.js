/**
 * Cloudflare Pages: отдаёт каталог из Google Таблицы через кэш.
 * Сколько бы людей ни зашло, к Google уходит не больше запроса в минуту с одного узла.
 * Если Google не отвечает, покупатели видят последнюю удачную копию.
 */
import { store } from '../src/config/store.ts'

const LISTS = ['catalog', 'promo']
const FRESH = 60_000

const csv = (body, at) =>
  new Response(body, { headers: { 'content-type': 'text/csv; charset=utf-8', 'cache-control': 'public, max-age=604800', 'x-saved-at': String(at) } })
const reply = (r) => {
  const out = new Response(r.body, r)
  out.headers.set('cache-control', 'no-store')
  return out
}

export async function onRequestGet({ request, waitUntil }) {
  const list = new URL(request.url).searchParams.get('list')
  if (!LISTS.includes(list) || !store.api) return new Response('Нет такого листа', { status: 404 })
  const key = new Request(new URL(`/sheet?list=${list}`, request.url))
  const copy = await caches.default.match(key)
  if (copy && Date.now() - Number(copy.headers.get('x-saved-at')) < FRESH) return reply(copy)
  try {
    const r = await fetch(`${store.api}?list=${list}`, { signal: AbortSignal.timeout(15000) })
    const body = await r.text()
    // при ошибке скрипт отвечает страницей, а не таблицей
    if (!r.ok || !body || /^\s*</.test(body)) throw new Error(String(r.status))
    const at = Date.now()
    waitUntil(caches.default.put(key, csv(body, at)))
    return reply(csv(body, at))
  } catch {
    return copy ? reply(copy) : new Response('Таблица не ответила', { status: 502 })
  }
}
