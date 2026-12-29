import { useEffect, useMemo, useRef, useState } from 'react'
import { useTrail, a } from '@react-spring/web'
import styles from './styles.module.scss'

type TrailProps = {
  open: boolean
  children: React.ReactNode
}

function Trail({ open, children }: TrailProps) {
  const items = useMemo(
    () => (Array.isArray(children) ? children : [children]),
    [children]
  )

  const trail = useTrail(items.length, {
    config: { mass: 5, tension: 2000, friction: 200 },
    opacity: open ? 1 : 0,
    x: open ? 0 : 20,
    height: open ? 110 : 0,
    from: { opacity: 0, x: 20, height: 0 },
  })

  return (
    <div className={styles.trailsWrap}>
      {trail.map(({ height, ...style }, index) => (
        <a.div key={index} className={styles.trailsText} style={style}>
          <a.div style={{ height }}>{items[index]}</a.div>
        </a.div>
      ))}
    </div>
  )
}

type Category = { name: string; href: string }

const categories: Category[] = [
  { name: 'Aficionados', href: '/demo/aficionados/' },
  { name: 'Destinations', href: '/demo/destinations/' },
  { name: 'Companions', href: '/demo/companions/' },
  { name: 'Photography', href: '/demo/photography/' },
  { name: 'Nature', href: '/demo/nature/' },
]

export default function App() {
  const [open, setOpen] = useState(true)

  // ✅ overlay starts visible (glassy), then fades out after click
  const [maskVisible, setMaskVisible] = useState(true)

  // when maskVisible=false we should remove pointer events so background becomes clickable
  const [maskInteractive, setMaskInteractive] = useState(true)

  const hideTimer = useRef<number | null>(null)

  const clearTimer = () => {
    if (hideTimer.current) {
      window.clearTimeout(hideTimer.current)
      hideTimer.current = null
    }
  }

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target) return

      // ✅ Clicking category titles should NOT toggle anything
      if (target.closest(`.${styles.link}`) || target.closest('a')) return

      // Toggle trails open/close
      setOpen((s) => !s)

      // Manage overlay:
      // - if currently visible -> start 1s fade OUT (and after fade completes, make it non-interactive)
      // - if currently hidden -> fade IN immediately + make interactive right away
      clearTimer()

      if (maskVisible) {
        // Start fade out now
        setMaskVisible(false)

        // After fade duration ends, remove pointer-events so background is clickable
        hideTimer.current = window.setTimeout(() => {
          setMaskInteractive(false)
          hideTimer.current = null
        }, 1000) // ✅ 1s
      } else {
        // Fade back in smoothly + restore interactivity
        setMaskInteractive(true)
        setMaskVisible(true)
      }
    }

    document.addEventListener('click', onDocClick, true)
    return () => {
      document.removeEventListener('click', onDocClick, true)
      clearTimer()
    }
  }, [maskVisible])

  return (
    <div className={styles.container}>
      {/* ✅ Glassy tint overlay (CSS handles glass + 1s fade) */}
      <div
        className={[
          styles.tintOverlay,
          maskVisible ? '' : styles.tintHidden,
          maskInteractive ? '' : styles.tintPassThrough,
        ].join(' ')}
        aria-hidden
      />

      <Trail open={open}>
        {categories.map((c) => (
          <a key={c.name} href={c.href} className={styles.link}>
            {c.name}
          </a>
        ))}
      </Trail>
    </div>
  )
}
