import { ChevronLeft, ChevronRight } from 'lucide-react'
import { type PointerEvent, useEffect, useRef, useState } from 'react'
import { categories, type CategoryId } from '@/data/catalog'
import { photo } from '@/lib/photos'
import { cn } from '@/lib/utils'

/** Карусель категорий: свайп, перетаскивание мышью и стрелки. Прилипает под шапкой, выбранная категория сама въезжает в экран. */
export function Chips({ value, onChange }: { value: CategoryId | null; onChange: (c: CategoryId | null) => void }) {
  const rail = useRef<HTMLDivElement>(null)
  const [long, setLong] = useState(false)
  const drag = useRef({ on: false, moved: false, x: 0, left: 0 })

  useEffect(() => {
    const el = rail.current
    if (!el) return
    const measure = () => setLong(el.scrollWidth > el.clientWidth + 2)
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    for (const c of el.children) ro.observe(c)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    const el = rail.current
    const on = el?.querySelector<HTMLElement>('[aria-pressed=true]')
    if (el && on) el.scrollTo({ left: on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' })
  }, [value])

  /** Листает почти на экран. С края лента возвращается к другому концу. */
  const move = (by: 1 | -1) => {
    const el = rail.current
    if (!el) return
    const end = el.scrollWidth - el.clientWidth
    const edge = by > 0 ? el.scrollLeft >= end - 4 : el.scrollLeft <= 4
    el.scrollTo({ left: edge ? (by > 0 ? 0 : end) : el.scrollLeft + by * el.clientWidth * 0.7, behavior: 'smooth' })
  }
  const down = (e: PointerEvent) => {
    drag.current = { on: e.pointerType === 'mouse' && e.button === 0, moved: false, x: e.clientX, left: rail.current?.scrollLeft ?? 0 }
  }
  const drift = (e: PointerEvent) => {
    const d = drag.current
    const el = rail.current
    if (!d.on || !el) return
    if (!d.moved && Math.abs(e.clientX - d.x) > 5) {
      d.moved = true
      el.setPointerCapture(e.pointerId)
    }
    if (d.moved) el.scrollLeft = d.left - (e.clientX - d.x)
  }
  const up = () => {
    drag.current.on = false
  }
  const arrow = 'flex size-11 shrink-0 items-center justify-center rounded-full bg-ink text-gold'

  return (
    <nav aria-label="Категории" className="sticky top-[64px] z-30 border-b border-line bg-white">
      <div className="shell flex items-center gap-2 py-2">
        {long && (
          <button aria-label="Предыдущие категории" className={arrow} onClick={() => move(-1)} type="button">
            <ChevronLeft className="size-5" />
          </button>
        )}
        <div
          className={cn('no-scrollbar relative flex min-w-0 flex-1 gap-2 overflow-x-auto select-none', long && 'cursor-grab active:cursor-grabbing')}
          onClickCapture={(e) => {
            if (drag.current.moved) {
              e.preventDefault()
              e.stopPropagation()
              drag.current.moved = false
            }
          }}
          onPointerCancel={up}
          onPointerDown={down}
          onPointerMove={drift}
          onPointerUp={up}
          ref={rail}
        >
          {[{ id: null, label: 'Все товары', photo: '' }, ...categories].map((c) => (
            <button aria-pressed={value === c.id} className={cn('pill', c.photo && 'pl-1.5')} key={c.label} onClick={() => onChange(c.id)} type="button">
              {c.photo && <img alt="" className="mr-2 size-9 rounded-full bg-card object-cover ring-1 ring-gold" draggable={false} height={32} src={photo(c.photo)} width={32} />}
              {c.label}
            </button>
          ))}
        </div>
        {long && (
          <button aria-label="Следующие категории" className={arrow} onClick={() => move(1)} type="button">
            <ChevronRight className="size-5" />
          </button>
        )}
      </div>
    </nav>
  )
}
