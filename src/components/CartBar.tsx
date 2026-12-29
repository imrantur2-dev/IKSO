import { AnimatePresence, motion } from 'motion/react'
import { money, plural } from '@/lib/order'
import { useCart } from '@/store/cart'

export function CartBar({ onOpen }: { onOpen: () => void }) {
  const cart = useCart()
  return (
    <AnimatePresence>
      {cart.count > 0 && (
        <motion.div animate={{ opacity: 1 }} className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(12px,env(safe-area-inset-bottom))]" exit={{ opacity: 0 }} initial={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          <div className="pointer-events-auto mx-auto max-w-[480px]">
            <button className="flex w-full items-center justify-between gap-3 rounded-lg bg-ink py-2 pr-2 pl-5 text-left text-white shadow-[0_12px_32px_rgb(12_20_52/0.35)] ring-1 ring-gold/70" onClick={onOpen} type="button">
              <span className="num min-w-0">
                <span className="block text-[13px] leading-tight text-white/75">
                  {cart.count} {plural(cart.count, 'товар', 'товара', 'товаров')}
                  {cart.saved > 0 && <span className="text-gold">, выгода {money(cart.saved)}</span>}
                </span>
                <span className="block font-display text-[20px] leading-tight font-bold">{money(cart.total)}</span>
              </span>
              <span className="shrink-0 notch bg-gold px-5 py-3.5 text-[16px] leading-none font-semibold text-ink">Корзина</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
