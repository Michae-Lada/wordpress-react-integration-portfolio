import * as React from 'react'
import { Parallax, ParallaxLayer } from '@react-spring/parallax'
import { useSpring, a } from '@react-spring/web'
import styles from './styles.module.scss'
import { DescriptionTrail, type PaintingMeta } from './DescriptionTrail'

type DestinationsPainting = PaintingMeta & {
  imageUrl: string
}

type Category = {
  name: string
  images: { index: number }[]
}

const IMAGE_GAP = 1.0
const CATEGORY_GAP = 0.6
const FIRST_OFFSET = 0.8

function TapHint({ onHide }: { onHide: () => void }) {
  return (
    <div
      className={styles.cinemaHint}
      role="presentation"
      onPointerDown={(e) => {
        e.preventDefault()
        e.stopPropagation()
        onHide()
      }}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        onHide()
      }}
    >
      <div className={styles.tapBubble}>
        <div className={styles.tapBopWrap}>
          <img
            className={styles.tapPng}
            src="/portfolio-assets/replace-with-demo-image.png"
            alt=""
            draggable={false}
          />
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const alignFull = { display: 'flex', alignItems: 'center', width: '100%' }

  const [paintings, setPaintings] = React.useState<DestinationsPainting[]>([])
  const [loading, setLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)

  const [selectedIndex, setSelectedIndex] = React.useState<number | null>(null)
  const [infoOpen, setInfoOpen] = React.useState(false)
  const [addOverlayVisible, setAddOverlayVisible] = React.useState(false)

  // ✅ cinema mode hides dropdown + close button
  const [cinemaMode, setCinemaMode] = React.useState(false)

  // ✅ Tap hint (same as Nature/Aficionados)
  const [showTapHint, setShowTapHint] = React.useState(false)
  const tapHintTimerRef = React.useRef<number | null>(null)

  const fireTapHint = React.useCallback(
    (ms = 1800) => {
      if (addOverlayVisible) return

      if (tapHintTimerRef.current) {
        window.clearTimeout(tapHintTimerRef.current)
        tapHintTimerRef.current = null
      }

      setShowTapHint(true)
      tapHintTimerRef.current = window.setTimeout(() => {
        setShowTapHint(false)
        tapHintTimerRef.current = null
      }, ms)
    },
    [addOverlayVisible],
  )

  React.useEffect(() => {
    return () => {
      if (tapHintTimerRef.current) window.clearTimeout(tapHintTimerRef.current)
    }
  }, [])

  React.useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        setLoadError(null)

        const res = await fetch('/wp-json/demo/v1/destinations/products', {
          credentials: 'include',
        })

        if (!res.ok) throw new Error(`HTTP ${res.status}`)

        const json = await res.json()
        const items = (json.items || []) as any[]

        const mapped: DestinationsPainting[] = items.map((item) => ({
          title: item.title,
          medium: item.medium || 'Oil on canvas',
          dimensions: item.dimensions || '',
          price: item.priceLabel || '',
          descriptionLines:
            item.descriptionLines && item.descriptionLines.length
              ? item.descriptionLines
              : ['Original artwork by Portfolio Artist.'],
          productUrl: item.productUrl,
          productId: item.id,
          sold: !!item.sold,
          imageUrl: item.imageUrl,
        }))

        setPaintings(mapped)
      } catch (err: any) {
        // eslint-disable-next-line no-console
        console.warn('Error loading destinations products', err)
        setLoadError('Could not load Destinations paintings. Please refresh.')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const categories: Category[] = React.useMemo(
    () => [
      {
        name: 'Destinations',
        images: paintings.map((_, index) => ({ index })),
      },
    ],
    [paintings],
  )

  // ✅ MATCH Nature: compute based on paintings length directly
  const SCENE_END = React.useMemo(() => {
    const count = paintings.length
    const lastImageOffset = FIRST_OFFSET + Math.max(0, count - 1) * IMAGE_GAP
    return lastImageOffset + 2.2
  }, [paintings.length])

  const totalPages = React.useMemo(() => Math.ceil(SCENE_END + 1), [SCENE_END])

  let currentOffset = FIRST_OFFSET
  const layers: React.ReactNode[] = []

  layers.push(
    <ParallaxLayer
      key="intro"
      offset={0}
      speed={0.3}
      style={{ ...alignFull, justifyContent: 'center' }}
    >
      <p className={styles.scrollText}>
        {loading ? 'Loading Destinations paintings...' : 'Scroll to explore Destinations'}
      </p>
    </ParallaxLayer>,
  )

  categories.forEach((category, catIndex) => {
    const categoryStart = currentOffset
    const categoryEnd = categoryStart + category.images.length * IMAGE_GAP + 0.8

    layers.push(
      <ParallaxLayer
        key={`category-${catIndex}`}
        sticky={{ start: categoryStart, end: SCENE_END }}
        style={{ ...alignFull, justifyContent: 'flex-start', pointerEvents: 'none' }}
      >
        <div className={`${styles.card} ${styles.categoryCard}`} style={{ pointerEvents: 'auto' }}>
          <h2 className={styles.categoryTitle}>{category.name}</h2>
          <p className={styles.categoryMeta}>
            {category.images.length} painting{category.images.length !== 1 ? 's' : ''}
          </p>
          {loadError && <p className={styles.categoryError}>{loadError}</p>}
        </div>
      </ParallaxLayer>,
    )

    category.images.forEach((image, imgIndex) => {
      const offset = categoryStart + imgIndex * IMAGE_GAP
      const painting = paintings[image.index]
      if (!painting) return

      layers.push(
        <ParallaxLayer
          key={`image-${catIndex}-${imgIndex}`}
          offset={offset}
          speed={0}
          style={{ ...alignFull, justifyContent: 'flex-end', pointerEvents: 'auto' }}
        >
          <div
            className={styles.imageCard}
            role="button"
            tabIndex={0}
            onClick={() => {
              setSelectedIndex(image.index)
              setInfoOpen(false)
              setAddOverlayVisible(false)
              setCinemaMode(false)
              setShowTapHint(false)
              fireTapHint(1800)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setSelectedIndex(image.index)
                setInfoOpen(false)
                setAddOverlayVisible(false)
                setCinemaMode(false)
                setShowTapHint(false)
                fireTapHint(1800)
              }
            }}
          >
            <img src={painting.imageUrl} alt={`${category.name} ${imgIndex + 1}`} />
          </div>
        </ParallaxLayer>,
      )
    })

    currentOffset = categoryEnd + CATEGORY_GAP
  })

  layers.push(
    <ParallaxLayer key="tail-spacer" offset={SCENE_END} speed={0}>
      <div style={{ height: '100vh' }} />
    </ParallaxLayer>,
  )

  const handleCloseModal = React.useCallback(() => {
    setSelectedIndex(null)
    setInfoOpen(false)
    setAddOverlayVisible(false)
    setShowTapHint(false)
    setCinemaMode(false)
  }, [])

  const meta: PaintingMeta | undefined = selectedIndex !== null ? paintings[selectedIndex] : undefined

  const expand = useSpring({
    opacity: infoOpen ? 1 : 0,
    maxHeight: infoOpen ? 400 : 0,
    config: { tension: 250, friction: 28 },
  })

  const toggleCinema = () => {
    setCinemaMode(prev => {
      const next = !prev
      if (!next) window.setTimeout(() => fireTapHint(1400), 80)
      else setShowTapHint(false)
      return next
    })
  }

  return (
    <div className={styles.root}>
      <div className={styles.background} />

      <Parallax
        key={paintings.length}
        pages={totalPages}
        className={styles.parallaxRoot}
        style={{ pointerEvents: 'auto', height: '100vh' }}
      >
        {layers}
      </Parallax>

      {selectedIndex !== null && meta && (
        <div
          className={styles.modalOverlay}
          role="presentation"
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) handleCloseModal()
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseModal()
          }}
        >
          <div className={styles.modalContent} role="dialog" aria-modal="true">
            {addOverlayVisible && (
              <div className={styles.addOverlayFullscreen}>
                <div className={styles.addOverlayCheck} aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </div>
              </div>
            )}

            {!addOverlayVisible && showTapHint && !cinemaMode && (
              <TapHint onHide={() => setCinemaMode(true)} />
            )}

            {!cinemaMode && (
              <div className={styles.modalInfo}>
                <button
                  type="button"
                  className={styles.modalInfoToggle}
                  onPointerDown={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setInfoOpen((open) => !open)
                  }}
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                  }}
                >
                  <span className={styles.modalInfoLabel}>{meta.title || 'Details'}</span>
                  <span
                    className={styles.modalInfoChevron}
                    style={{ transform: infoOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                  >
                    ▼
                  </span>
                </button>

                <a.div style={expand} className={styles.modalInfoBody}>
                  <DescriptionTrail
                    open={infoOpen}
                    meta={meta}
                    onAddedToCart={() => {
                      setAddOverlayVisible(true)
                      setShowTapHint(false)
                      window.setTimeout(() => {
                        setAddOverlayVisible(false)
                        handleCloseModal()
                      }, 2400)
                    }}
                  />
                </a.div>
              </div>
            )}

{!cinemaMode && (
  <button
    type="button"
    className={styles.modalCloseButton}
    onClick={handleCloseModal}
    aria-label="Close"
  >
    <span className={styles.modalCloseX}>×</span>
  </button>
)}

            <div
              className={styles.modalImageFrame}
              role="presentation"
              onPointerDown={(e) => {
                e.preventDefault()
                e.stopPropagation()
                toggleCinema()
              }}
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
              }}
            >
              <img
                src={paintings[selectedIndex].imageUrl}
                alt={meta.title}
                className={styles.modalImage}
                draggable={false}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

