import * as React from 'react'
import { useTrail, a, useSpring } from '@react-spring/web'
import { useDrag } from 'react-use-gesture'
import styles from './styles.module.scss'

export type PaintingMeta = {
  title: string
  medium: string
  dimensions: string
  price: string
  descriptionLines: string[]
  productUrl?: string
  productId?: number
  sold?: boolean
}

interface DescriptionTrailProps {
  open: boolean
  meta: PaintingMeta
  onAddedToCart?: () => void
}

export const DescriptionTrail: React.FC<DescriptionTrailProps> = ({ open, meta, onAddedToCart }) => {
  // ✅ Build the “header” lines with optional dimensions
  const baseLines = [
  meta.title,
  '',                // ✅ space between title and medium
  meta.medium,
  meta.dimensions,
  '',                // ✅ space between dimensions and price
  meta.price,
];

const lines = [...baseLines, ...meta.descriptionLines];

  const trail = useTrail(lines.length, {
    config: { mass: 5, tension: 2000, friction: 200 },
    opacity: open ? 1 : 0,
    x: open ? 0 : 20,
    height: open ? 20 : 0,
    from: { opacity: 0, x: 20, height: 0 },
  })

  // We want to style the “dimensions” row differently.
  // It will be at index 2 ONLY if dimensions exists; otherwise it won’t be in the array.
  const hasDimensions = !!meta.dimensions?.trim()
  const dimensionsIndex = hasDimensions ? 2 : -1

  return (
    <div className={styles.modalTrailContainer}>
      {trail.map(({ height, x, ...style }, index) => (
        <a.div
          key={index}
          className={`${styles.modalTrailRow} ${index === dimensionsIndex ? styles.modalTrailRowDim : ''}`}
          style={{
            ...style,
            transform: x.to((val) => `translate3d(0,${val}px,0)`),
          }}
        >
          <a.div style={{ height }}>{lines[index]}</a.div>
        </a.div>
      ))}

      <div className={styles.modalTrailFooter}>
        <SlideToCart meta={meta} onAddedToCart={onAddedToCart} />
        {meta.sold && <span className={styles.modalSoldBadge}>SOLD</span>}
      </div>
    </div>
  )
}

type SlideToCartProps = {
  meta: PaintingMeta
  onAddedToCart?: () => void
}

const SlideToCart: React.FC<SlideToCartProps> = ({ meta, onAddedToCart }) => {
  const [hasAdded, setHasAdded] = React.useState(false)

  const [{ x, bg, scale }, api] = useSpring(() => ({
    x: 0,
    scale: 1,
    bg: 'linear-gradient(120deg, #4b5563 0%, #0f172a 100%)',
  }))

  const isUnavailable = meta.sold === true || !meta.productId
  const isDisabled = isUnavailable || hasAdded

  const addToCart = async () => {
    if (!meta.productId || isUnavailable || hasAdded) return

    try {
      const res = await fetch('/?wc-ajax=add_to_cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: new URLSearchParams({
          product_id: String(meta.productId),
          quantity: '1',
        }),
        credentials: 'same-origin',
      })

      if (!res.ok) throw new Error(`Add to cart failed: HTTP ${res.status}`)

      setHasAdded(true)
      onAddedToCart?.()

      if (window.PORTFOLIO_CART?.sync) {
        await window.PORTFOLIO_CART.sync()
      } else if (window.PORTFOLIO_CART?.bump) {
        window.PORTFOLIO_CART.bump(1)
      }
    } catch (err) {
      console.error('Error adding to cart', err)
    }
  }

  const bind = useDrag(({ down, movement: [mx], last }) => {
    if (isDisabled) return

    const clamped = Math.max(-140, Math.min(140, mx))
    const isRight = clamped > 0

    api.start({
      x: down ? clamped : 0,
      scale: down ? 1.05 : 1,
      bg: isRight
        ? 'linear-gradient(120deg, #4ade80 0%, #22c55e 100%)'
        : 'linear-gradient(120deg, #4b5563 0%, #0f172a 100%)',
      immediate: (name) => down && name === 'x',
    })

    if (last) {
      if (clamped > 90) void addToCart()

      setTimeout(() => {
        api.start({
          x: 0,
          scale: 1,
          bg: 'linear-gradient(120deg, #4b5563 0%, #0f172a 100%)',
        })
      }, 400)
    }
  })

  let label = 'Slide to add to cart'
  if (meta.sold) label = 'Unavailable'
  else if (hasAdded) label = 'Added'
  else if (!meta.productId) label = 'Not configured'

  return (
    <div className={styles.slideGestureWrapper}>
      <a.div
        {...(!isDisabled ? bind() : {})}
        className={styles.slideGesture}
        style={{
          x: isDisabled ? 0 : x,
          background: bg,
          scale: isDisabled ? 1 : scale,
          opacity: isDisabled ? 0.55 : 1,
          cursor: isDisabled ? 'not-allowed' : 'grab',
        }}
      >
        {label}
      </a.div>
    </div>
  )
}

declare global {
  interface Window {
    PORTFOLIO_CART?: {
      bump?: (delta?: number) => void
      setCount?: (count: number) => void
      sync?: () => Promise<void>
    }
  }
}
