import { useEffect, useRef } from 'react'
import { categories, type CategoryId } from '@/data/catalog'
import { photo } from '@/lib/photos'
import { cn } from '@/lib/utils'

/** Категории с превью. Лента прилипает под шапкой, выбранная категория сама въезжает в экран. */
export function Chips({ value, onChange }: { value: CategoryId | null; onChange: (c: CategoryId | null) => void }) {
  const rail = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = rail.current
    const on = el?.querySelector<HTMLElement>('[aria-pressed=true]')
    if (el && on) el.scrollTo({ left: on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' })
  }, [value])
  return (
    <nav aria-label="Категории" className="sticky top-[64px] z-30 border-b border-line bg-white">
      <div className="no-scrollbar shell relative flex gap-2 overflow-x-auto py-2" ref={rail}>
        {[{ id: null, label: 'Все товары', photo: '' }, ...categories].map((c) => (
          <button aria-pressed={value === c.id} className={cn('pill', c.photo && 'pl-1.5')} key={c.label} onClick={() => onChange(c.id)} type="button">
            {c.photo && <img alt="" className="mr-2 size-9 rounded-full bg-card object-cover ring-1 ring-gold" height={32} src={photo(c.photo)} width={32} />}
            {c.label}
          </button>
        ))}
      </div>
    </nav>
  )
}
