import { Search, ShoppingBag, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useRef, useState } from 'react'
import { store } from '@/config/store'
import { useCart } from '@/store/cart'
import { Logo } from './Logo'

const hints = ['Женьшень', 'Коллаген', 'SPF', 'Улитка', 'Sulwhasoo', 'COSRX', 'Подарок']

export function Header({ query, onQuery, onCart, onHome }: { query: string; onQuery: (q: string) => void; onCart: () => void; onHome: () => void }) {
  const { count } = useCart()
  const input = useRef<HTMLInputElement>(null)
  const [focus, setFocus] = useState(false)
  return (
    <header className="sticky top-0 z-40 bg-ink text-white">
      <div className="shell flex items-center gap-3 py-2 lg:gap-8">
        <button aria-label={`${store.name}, на главную`} className="flex shrink-0 items-center gap-2 text-left font-display leading-none" onClick={onHome} type="button">
          <Logo className="size-12 lg:size-14" />
          <span className="pt-1 text-[22px] font-bold text-gold max-[359px]:hidden lg:text-[30px]">{store.name}</span>
        </button>
        <form className="relative min-w-0 flex-1" onSubmit={(e) => (e.preventDefault(), input.current?.blur())} role="search">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] text-ink -translate-y-1/2" />
          <input
            aria-label="Поиск по бренду, товару или задаче"
            className={`h-11 w-full rounded-md bg-white pl-10 text-ink ${query ? 'pr-11' : 'pr-3'} text-[16px] outline-none placeholder:text-ellipsis placeholder:text-muted focus:ring-2 focus:ring-gold`}
            enterKeyHint="search"
            onBlur={() => setFocus(false)}
            onChange={(e) => onQuery(e.target.value)}
            onFocus={() => setFocus(true)}
            placeholder="Найти товар"
            ref={input}
            type="search"
            value={query}
          />
          {query && (
            <button aria-label="Очистить поиск" className="absolute top-0 right-0 flex text-ink size-11 items-center justify-center" onClick={() => (onQuery(''), input.current?.focus())} type="button">
              <X className="size-4" />
            </button>
          )}
        </form>
        <button aria-label={`Корзина, товаров: ${count}`} className="relative -mr-1.5 flex size-11 shrink-0 items-center justify-center" onClick={onCart} type="button">
          <ShoppingBag className="size-6" strokeWidth={1.8} />
          {count > 0 && (
            <motion.span animate={{ scale: 1 }} className="num absolute top-0.5 right-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[12px] text-ink font-semibold" initial={{ scale: 0.4 }} key={count} transition={{ type: 'spring', stiffness: 500, damping: 15 }}>
              {count}
            </motion.span>
          )}
        </button>
      </div>
      {focus && !query && (
        <div className="absolute inset-x-0 top-full bg-white pb-3 text-ink shadow-[0_16px_24px_-16px_rgb(12_20_52/0.25)]">
          <div className="shell no-scrollbar flex gap-2 overflow-x-auto pt-1">
            {hints.map((h) => (
              <button className="pill" key={h} onClick={() => onQuery(h)} onPointerDown={(e) => e.preventDefault()} type="button">
                {h}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}
