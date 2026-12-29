import * as React from 'react';
import { useEffect, useState } from 'react';
import { useTrail, a, useSpring } from '@react-spring/web';
import { useDrag } from 'react-use-gesture';
import styles from './styles.module.scss';

type CartItem = {
  key: string;
  id: number;
  title: string;
  priceNumber: number;
  priceLabel: string;
  qty: number;
  imageUrl: string;
};

declare global {
  interface Window {
    PORTFOLIO_CART?: {
      removeUrl: string;
      nonce: string;
    };
  }
}

type ItemTrailProps = {
  item: CartItem;
};

const ItemTrail: React.FC<ItemTrailProps> = ({ item }) => {
  const lines = [
    `Title: ${item.title}`,
    `Qty: ${item.qty}`,
    `Price: ${item.priceLabel}`,
  ];

  const trail = useTrail(lines.length, {
    config: { mass: 5, tension: 2000, friction: 200 },
    opacity: 1,
    x: 0,
    height: 26,
    from: { opacity: 0, x: 20, height: 0 },
  });

  return (
    <div className={styles.itemTrailBlock}>
      {trail.map(({ height, x, ...style }, index) => (
        <a.div
          key={index}
          className={styles.trailsText}
          style={{
            ...style,
            transform: x.to(v => `translate3d(0,${v}px,0)`),
          }}
        >
          <a.div style={{ height }}>{lines[index]}</a.div>
        </a.div>
      ))}
    </div>
  );
};

/* ========================= */
/* Slide-to-purchase pill   */
/* EXACT match to checkout  */
/* ========================= */

const SlideToCheckout: React.FC = () => {
  const [{ x, bg, scale }, api] = useSpring(() => ({
    x: 0,
    scale: 1,
    bg: 'linear-gradient(120deg, #4b5563 0%, #0f172a 100%)',
  }));

  const bind = useDrag(({ down, movement: [mx], last }) => {
    const clamped = Math.max(-140, Math.min(140, mx));
    const isRight = clamped > 0;

    api.start({
      x: down ? clamped : 0,
      scale: down ? 1.05 : 1,
      bg: isRight
        ? 'linear-gradient(120deg, #4ade80 0%, #22c55e 100%)'
        : 'linear-gradient(120deg, #4b5563 0%, #0f172a 100%)',
      immediate: name => down && name === 'x',
    });

    if (last) {
      if (clamped > 90) {
        window.location.href = '/cart/';
      }

      setTimeout(() => {
        api.start({
          x: 0,
          scale: 1,
          bg: 'linear-gradient(120deg, #4b5563 0%, #0f172a 100%)',
        });
      }, 400);
    }
  });

  return (
    <div className={styles.slideGestureWrapper}>
      <a.div
        {...bind()}
        className={styles.slideGesture}
        style={{ x, background: bg, scale }}
      >
        SLIDE TO PURCHASE
      </a.div>
    </div>
  );
};

/* ========================= */
/* Main Cart App             */
/* ========================= */

export default function App() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadFromStoreApi = async () => {
    const urls = [
      '/index.php?rest_route=/wc/store/v1/cart',
      '/wp-json/wc/store/v1/cart',
    ];

    for (const url of urls) {
      try {
        const res = await fetch(url, { credentials: 'include' });
        if (!res.ok) continue;

        const data = await res.json();

        const mapped: CartItem[] = (data.items || []).map((i: any) => {
          const cents = parseInt(i.totals?.line_total ?? '0', 10) || 0;
          const amount = cents / 100;

          return {
            key: i.key,
            id: i.id,
            title: i.name,
            priceNumber: amount,
            priceLabel: `$${amount.toFixed(2)}`,
            qty: i.quantity ?? 1,
            imageUrl: i.images?.[0]?.src || '',
          };
        });

        setItems(mapped);
        setLoadError(null);
        return;
      } catch {}
    }

    setItems([]);
    setLoadError('We could not load your cart. Please refresh.');
  };

  const reload = async () => {
    setLoading(true);
    await loadFromStoreApi();
    setLoading(false);
  };

  const handleRemove = async (key: string) => {
    setItems(prev => prev.filter(item => item.key !== key));

    try {
      const res = await fetch(
        window.PORTFOLIO_CART?.removeUrl ||
          '/wp-json/demo/v1/cart/remove',
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-WP-Nonce': window.PORTFOLIO_CART?.nonce || '',
          },
          body: JSON.stringify({ key }),
        }
      );

      if (!res.ok) await reload();
    } catch {
      await reload();
    }
  };

  useEffect(() => {
    reload();
  }, []);

  if (loading) {
    return (
      <div className={styles.cartRoot}>
        <div className={styles.cartInner}>Loading…</div>
      </div>
    );
  }

  const total = items.reduce((sum, item) => sum + item.priceNumber, 0);

  return (
    <div className={styles.cartRoot}>
      <div className={styles.cartInner}>
        <header className={styles.cartHeader}>
          <h1 className={styles.cartTitle}>Your Cart</h1>
          <p className={styles.cartSubtitle}>
            {items.length} item{items.length !== 1 ? 's' : ''} ready to purchase
          </p>

          <div className={styles.cartTotalRow}>
            <span className={styles.cartTotalLabel}>Total</span>
            <span className={styles.cartTotalValue}>
              ${total.toFixed(2)}
            </span>
          </div>

          {loadError && <p className={styles.cartNotice}>{loadError}</p>}
        </header>

        <div className={styles.cartList}>
          {items.map(item => (
            <div key={item.key} className={styles.cartItemRow}>
              <div className={styles.cartItemLeft}>
                <ItemTrail item={item} />
              </div>

              <div className={styles.cartItemRight}>
                <div className={styles.cartImageWrapper}>
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className={styles.cartImage}
                    />
                  )}

                  <button
                    className={styles.cartRemoveButton}
                    onClick={() => handleRemove(item.key)}
                    type="button"
                    aria-label="Remove item"
                  >
                    ×
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <footer className={styles.cartFooter}>
            <SlideToCheckout />
          </footer>
        )}
      </div>
    </div>
  );
}
