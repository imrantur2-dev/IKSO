/**
 * Связь сайта ИКСО с этой таблицей.
 * Отдаёт сайту только листы «Каталог» и «Акции», а заказы с сайта записывает в лист «Заказы».
 * Сами заказы наружу не отдаются: имена и телефоны покупателей видит только тот, у кого есть доступ к таблице.
 */
const LISTS = { catalog: 'Каталог', promo: 'Акции' }
const ORDERS = 'Заказы'
const FIRST = 3 // первая строка заказов: сверху итоги и заголовки

function doGet(e) {
  const name = LISTS[(e && e.parameter && e.parameter.list) || '']
  if (!name) return answer('нет такого листа')
  const cache = CacheService.getScriptCache()
  let csv = cache.get(name)
  if (!csv) {
    const rows = SpreadsheetApp.getActive().getSheetByName(name).getDataRange().getDisplayValues()
    csv = rows.map((r) => r.map((c) => (/[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c)).join(',')).join('\n')
    try {
      cache.put(name, csv, 60)
    } catch (err) {
      // каталог больше 100 КБ в кэш не помещается, просто читаем его каждый раз
    }
  }
  return answer(csv)
}

function doPost(e) {
  const order = read(e && e.postData && e.postData.contents)
  if (!order) return answer('заказ не разобран')
  const cache = CacheService.getScriptCache()
  const minute = 'n' + Math.floor(Date.now() / 60000)
  const lock = LockService.getScriptLock()
  lock.waitLock(20000)
  try {
    // защита от спама: не больше 40 заказов в минуту
    const count = Number(cache.get(minute) || 0)
    if (count >= 40) return answer('слишком много заказов')
    cache.put(minute, String(count + 1), 120)

    const sheet = SpreadsheetApp.getActive().getSheetByName(ORDERS)
    const last = sheet.getLastRow()
    const ids = last >= FIRST ? sheet.getRange(FIRST, 1, last - FIRST + 1, 1).getDisplayValues().map((r) => r[0]) : []
    const at = ids.indexOf(order.id)
    if (at >= 0) {
      // покупатель вернулся и поправил корзину: обновляем заказ, пока его не обработали
      const row = FIRST + at
      if (sheet.getRange(row, 9).getValue() !== true) sheet.getRange(row, 3, 1, 6).setValues([cells(order)])
      return answer('ok')
    }
    sheet.insertRowBefore(FIRST)
    const row = sheet.getRange(FIRST, 1, 1, 10)
    row.clearFormat().setVerticalAlignment('top').setWrap(true).setFontFamily('Arial').setFontSize(10)
    sheet.getRange(FIRST, 1).setNumberFormat('@').setValue(order.id)
    sheet.getRange(FIRST, 2).setNumberFormat('dd.MM.yyyy HH:mm').setValue(new Date())
    sheet.getRange(FIRST, 4).setNumberFormat('@')
    sheet.getRange(FIRST, 7).setNumberFormat('#,##0 "₸"').setFontWeight('bold')
    sheet.getRange(FIRST, 3, 1, 6).setValues([cells(order)])
    sheet.getRange(FIRST, 9).insertCheckboxes().setHorizontalAlignment('center')
    return answer('ok')
  } finally {
    lock.releaseLock()
  }
}

/** Имя, телефон, что заказали, сколько штук, итого, как получить. */
const cells = (o) => [
  safe(o.name),
  o.phone, // столбец текстовый, в номере остаются только цифры, плюс, скобки и дефис
  safe(o.items.map((x, i) => i + 1 + '. ' + x.title + ': ' + x.qty + ' шт × ' + money(x.price)).join('\n')),
  o.items.reduce((s, x) => s + x.qty, 0),
  o.total,
  safe(o.getting),
]
const money = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ') + ' ₸'
/** Текст покупателя никогда не станет формулой. */
const safe = (s) => (/^[=+\-@\t]/.test(s) ? "'" + s : s)
const text = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, max)
const whole = (v, max) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)))

function read(body) {
  if (!body || body.length > 50000) return null
  let o
  try {
    o = JSON.parse(body)
  } catch (err) {
    return null
  }
  if (!o || !/^\d{4}-[A-Z0-9]{5}$/.test(o.id) || !Array.isArray(o.items) || !o.items.length || o.items.length > 100) return null
  const items = o.items.map((x) => ({ title: text(x && x.title, 200), qty: whole(x && x.qty, 99), price: whole(x && x.price, 1e8) })).filter((x) => x.title && x.qty)
  const order = { id: o.id, name: text(o.name, 80), phone: text(o.phone, 30).replace(/[^\d+() -]/g, ''), getting: text(o.getting, 300), items: items, total: whole(o.total, 1e10) }
  return order.name && order.phone && items.length ? order : null
}

const answer = (s) => ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT)
