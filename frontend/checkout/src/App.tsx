// app.tsx — CLEAN (no header plates) + Province⇄State + Unit + Mapbox + Square + Slide-to-pay

import * as React from 'react'
import { useEffect, useRef, useState } from 'react'
import { useTrail, a, useSpring } from '@react-spring/web'
import { useDrag } from 'react-use-gesture'
import { AddressAutofill } from '@mapbox/search-js-react'
import styles from './styles.module.scss'

declare global {
  interface Window {
    Square?: any
    PORTFOLIO_CHECKOUT?: {
      restUrl: string
      wpNonce: string
      squareAppId: string
      squareLocationId: string
      environment: 'sandbox' | 'production'
      mapboxToken?: string
    }
  }
}

type CheckoutItem = {
  key: string
  id: number
  title: string
  qty: number
  priceNumber: number
  priceLabel: string
}

type Billing = {
  first_name: string
  last_name: string
  email: string
  phone: string // digits only
  address_1: string
  address_unit: string // Unit / Apt / Suite
  province: string // province OR state code
  city: string
  postcode: string
  country: string // 'CA' | 'US'
}

const initialBilling: Billing = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  address_1: '',
  address_unit: '',
  province: '',
  city: '',
  postcode: '',
  country: 'CA',
}

type ItemTrailProps = { item: CheckoutItem }

const ItemTrail: React.FC<ItemTrailProps> = ({ item }) => {
  const lines = [`Title: ${item.title}`, `Qty: ${item.qty}`, `Price: ${item.priceLabel}`]

  const trail = useTrail(lines.length, {
    config: { mass: 5, tension: 2000, friction: 200 },
    opacity: 1,
    x: 0,
    height: 26,
    from: { opacity: 0, x: 20, height: 0 },
  })

  return (
    <div className={styles.itemTrailBlock}>
      {trail.map(({ height, x, ...style }, index) => (
        <a.div
          key={index}
          className={styles.trailsText}
          style={{
            ...style,
            transform: x.to((v) => `translate3d(0,${v}px,0)`),
          }}
        >
          <a.div style={{ height }}>{lines[index]}</a.div>
        </a.div>
      ))}
    </div>
  )
}

type SlideToPayProps = { onConfirm: () => void; disabled?: boolean }

const SlideToPay: React.FC<SlideToPayProps> = ({ onConfirm, disabled }) => {
  const [{ x, bg, scale }, api] = useSpring(() => ({
    x: 0,
    scale: 1,
    bg: 'linear-gradient(120deg, #4b5563 0%, #0f172a 100%)',
  }))

  const bind = useDrag(({ down, movement: [mx], last }) => {
    if (disabled) return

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
      if (clamped > 90 && !disabled) onConfirm()

      window.setTimeout(() => {
        api.start({
          x: 0,
          scale: 1,
          bg: 'linear-gradient(120deg, #4b5563 0%, #0f172a 100%)',
        })
      }, 400)
    }
  })

  return (
    <div className={styles.slideGestureWrapper}>
      <a.div
        {...bind()}
        className={styles.slideGesture}
        style={{ x, background: bg, scale, opacity: disabled ? 0.6 : 1 }}
      >
        SLIDE TO CONFIRM &amp; PAY
      </a.div>
    </div>
  )
}

const currency = 'CAD'
const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

// ---------- PHONE ----------
const digitsOnly = (s: string) => (s || '').replace(/\D+/g, '')
const formatPhoneCA = (digits: string) => {
  const d = digitsOnly(digits).slice(0, 11)
  const hasCountry = d.length === 11 && d.startsWith('1')
  const core = hasCountry ? d.slice(1) : d

  const a = core.slice(0, 3)
  const b = core.slice(3, 6)
  const c = core.slice(6, 10)

  let out = ''
  if (a) out = `(${a}`
  if (a && a.length === 3) out += ')'
  if (b) out += ` ${b}`
  if (c) out += `-${c}`

  return hasCountry ? `1 ${out}` : out
}
const isValidPhone = (digits: string) => {
  const d = digitsOnly(digits)
  return d.length === 10 || (d.length === 11 && d.startsWith('1'))
}

// ---------- POSTAL ----------
const formatPostal = (raw: string, country: string) => {
  const c = (country || '').toUpperCase()

  if (c === 'CA') {
    const src = (raw || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
    const wantLetter = (i: number) => i % 2 === 0
    let out = ''
    for (let i = 0, j = 0; i < 6 && j < src.length; ) {
      const ch = src[j++]
      const isL = /^[A-Z]$/.test(ch)
      const isD = /^[0-9]$/.test(ch)
      if ((wantLetter(i) && isL) || (!wantLetter(i) && isD)) {
        out += ch
        i++
      }
    }
    if (out.length <= 3) return out
    return `${out.slice(0, 3)} ${out.slice(3)}`
  }

  const digits = (raw || '').replace(/\D/g, '').slice(0, 9)
  if (digits.length <= 5) return digits
  return `${digits.slice(0, 5)}-${digits.slice(5)}`
}

const isValidPostal = (value: string, country: string) => {
  const c = (country || '').toUpperCase()
  const v = (value || '').trim().toUpperCase()

  if (c === 'CA') {
    const compact = v.replace(/\s/g, '')
    return /^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(compact)
  }
  return /^\d{5}(-\d{4})?$/.test(v)
}

const CA_PROVINCES: Array<{ code: string; name: string }> = [
  { code: 'AB', name: 'Alberta' },
  { code: 'BC', name: 'British Columbia' },
  { code: 'MB', name: 'Manitoba' },
  { code: 'NB', name: 'New Brunswick' },
  { code: 'NL', name: 'Newfoundland and Labrador' },
  { code: 'NS', name: 'Nova Scotia' },
  { code: 'NT', name: 'Northwest Territories' },
  { code: 'NU', name: 'Nunavut' },
  { code: 'ON', name: 'Ontario' },
  { code: 'PE', name: 'Prince Edward Island' },
  { code: 'QC', name: 'Quebec' },
  { code: 'SK', name: 'Saskatchewan' },
  { code: 'YT', name: 'Yukon' },
]

const US_STATES: Array<{ code: string; name: string }> = [
  { code: 'AL', name: 'Alabama' },
  { code: 'AK', name: 'Alaska' },
  { code: 'AZ', name: 'Arizona' },
  { code: 'AR', name: 'Arkansas' },
  { code: 'CA', name: 'California' },
  { code: 'CO', name: 'Colorado' },
  { code: 'CT', name: 'Connecticut' },
  { code: 'DE', name: 'Delaware' },
  { code: 'FL', name: 'Florida' },
  { code: 'GA', name: 'Georgia' },
  { code: 'HI', name: 'Hawaii' },
  { code: 'ID', name: 'Idaho' },
  { code: 'IL', name: 'Illinois' },
  { code: 'IN', name: 'Indiana' },
  { code: 'IA', name: 'Iowa' },
  { code: 'KS', name: 'Kansas' },
  { code: 'KY', name: 'Kentucky' },
  { code: 'LA', name: 'Louisiana' },
  { code: 'ME', name: 'Maine' },
  { code: 'MD', name: 'Maryland' },
  { code: 'MA', name: 'Massachusetts' },
  { code: 'MI', name: 'Michigan' },
  { code: 'MN', name: 'Minnesota' },
  { code: 'MS', name: 'Mississippi' },
  { code: 'MO', name: 'Missouri' },
  { code: 'MT', name: 'Montana' },
  { code: 'NE', name: 'Nebraska' },
  { code: 'NV', name: 'Nevada' },
  { code: 'NH', name: 'New Hampshire' },
  { code: 'NJ', name: 'New Jersey' },
  { code: 'NM', name: 'New Mexico' },
  { code: 'NY', name: 'New York' },
  { code: 'NC', name: 'North Carolina' },
  { code: 'ND', name: 'North Dakota' },
  { code: 'OH', name: 'Ohio' },
  { code: 'OK', name: 'Oklahoma' },
  { code: 'OR', name: 'Oregon' },
  { code: 'PA', name: 'Pennsylvania' },
  { code: 'RI', name: 'Rhode Island' },
  { code: 'SC', name: 'South Carolina' },
  { code: 'SD', name: 'South Dakota' },
  { code: 'TN', name: 'Tennessee' },
  { code: 'TX', name: 'Texas' },
  { code: 'UT', name: 'Utah' },
  { code: 'VT', name: 'Vermont' },
  { code: 'VA', name: 'Virginia' },
  { code: 'WA', name: 'Washington' },
  { code: 'WV', name: 'West Virginia' },
  { code: 'WI', name: 'Wisconsin' },
  { code: 'WY', name: 'Wyoming' },
]

const COUNTRIES: Array<{ code: string; name: string }> = [
  { code: 'CA', name: 'Canada' },
  { code: 'US', name: 'United States' },
]

// ---------- SYNC POSTAL TO SQUARE (best-effort) ----------
const syncPostalToSquare = async (cardEl: any, postal: string, country: string) => {
  const formatted = formatPostal(postal || '', country || 'CA')
  if (!formatted) return false

  try {
    if (typeof cardEl?.postalCode === 'function') {
      await cardEl.postalCode(formatted)
      return true
    }
    if (typeof cardEl?.setPostalCode === 'function') {
      await cardEl.setPostalCode(formatted)
      return true
    }
    if (typeof cardEl?.setValue === 'function') {
      await cardEl.setValue({ postalCode: formatted })
      return true
    }
  } catch {
    // ignore
  }
  return false
}

// ==============================
// Animated dropdown field
// ==============================
type DropdownOption = { value: string; label: string }

type AnimatedDropdownFieldProps = {
  label: string
  value: string
  options: DropdownOption[]
  onChange: (v: string) => void
  disabled?: boolean
  placeholder?: string
  hideValue?: boolean
}

const AnimatedDropdownField: React.FC<AnimatedDropdownFieldProps> = ({
  label,
  value,
  options,
  onChange,
  disabled,
  placeholder = '',
  hideValue = false,
}) => {
  const [open, setOpen] = React.useState(false)
  const wrapRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    if (!open) return
    const onDown = (e: Event) => {
      if (!wrapRef.current) return
      const t = e.target as Node | null
      if (t && !wrapRef.current.contains(t)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown, { passive: true })
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  const expand = useSpring({
    opacity: open ? 1 : 0,
    maxHeight: open ? 260 : 0,
    config: { tension: 250, friction: 28 },
  })

  const resolved = value ? options.find((o) => o.value === value)?.label ?? '' : placeholder
  const shown = hideValue ? '' : resolved

  return (
    <div ref={wrapRef} className={styles.dropdownField}>
      <div className={styles.dropdownLabelRow}>{label}</div>

      <button
        type="button"
        className={styles.dropdownButton}
        onClick={() => !disabled && setOpen((v) => !v)}
        disabled={!!disabled}
        aria-expanded={open}
      >
        <span className={styles.dropdownValue}>{shown}</span>

        <span
          className={styles.dropdownChevron}
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
          aria-hidden="true"
        >
          ▼
        </span>
      </button>

      <a.div style={expand} className={styles.dropdownPanel}>
        <div className={styles.dropdownPanelInner}>
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              className={styles.dropdownOption}
              onClick={() => {
                onChange(o.value)
                setOpen(false)
              }}
            >
              {o.label}
            </button>
          ))}
        </div>
      </a.div>
    </div>
  )
}

export default function App() {
  const [items, setItems] = useState<CheckoutItem[]>([])
  const [cartLoading, setCartLoading] = useState(true)
  const [cartError, setCartError] = useState<string | null>(null)
  const [totalAmount, setTotalAmount] = useState(0)
  const totalString = totalAmount.toFixed(2)

  const [billing, setBilling] = useState<Billing>(initialBilling)

  const [phoneDisplay, setPhoneDisplay] = useState('')
  const [emailError, setEmailError] = useState('')
  const [phoneError, setPhoneError] = useState('')
  const [addressError, setAddressError] = useState('')
  const [postalError, setPostalError] = useState('')

  const [payments, setPayments] = useState<any>(null)
  const [card, setCard] = useState<any>(null)

  const cardRef = useRef<HTMLDivElement | null>(null)
  const walletRef = useRef<HTMLDivElement | null>(null)

  const [walletAttached, setWalletAttached] = useState(false)
  const [initialising, setInitialising] = useState(true)
  const [paying, setPaying] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    setPhoneDisplay(formatPhoneCA(billing.phone))
  }, [billing.phone])

  // Load cart from Woo Store API
  useEffect(() => {
    const loadCartFromWoo = async () => {
      setCartLoading(true)
      setCartError(null)

      const urls = ['/index.php?rest_route=/wc/store/v1/cart', '/wp-json/wc/store/v1/cart']
      let lastError: any = null

      for (const url of urls) {
        try {
          const res = await fetch(url, { credentials: 'include' })
          if (!res.ok) {
            lastError = new Error(`${url} HTTP ${res.status}`)
            continue
          }

          const contentType = res.headers.get('content-type') || ''
          if (!contentType.includes('application/json')) {
            lastError = new Error(`${url} did not return JSON`)
            continue
          }

          const data = await res.json()

          const mapped: CheckoutItem[] = (data.items || []).map((i: any) => {
            const raw = i.totals?.line_total ?? '0'
            const cents = parseInt(raw, 10) || 0
            const amount = cents / 100

            return {
              key: i.key,
              id: i.id,
              title: i.name,
              qty: i.quantity ?? 1,
              priceNumber: amount,
              priceLabel: `$${amount.toFixed(2)}`,
            }
          })

          const rawTotal = data.totals?.total ?? null
          if (rawTotal !== null) {
            const totalCents = parseInt(rawTotal, 10) || 0
            setTotalAmount(totalCents / 100)
          } else {
            const sum = mapped.reduce((s, it) => s + it.priceNumber, 0)
            setTotalAmount(sum)
          }

          setItems(mapped)
          setCartLoading(false)
          return
        } catch (err) {
          console.warn('Checkout Store API try failed for', url, err)
          lastError = err
        }
      }

      setItems([])
      setTotalAmount(0)
      setCartLoading(false)
      setCartError('We could not load your cart. Please refresh this page.')
      console.error('Woo Store API not reachable', lastError)
    }

    loadCartFromWoo()
  }, [])

  // Init Square after cart load
  useEffect(() => {
    const initSquare = async () => {
      try {
        if (!window.Square || !window.PORTFOLIO_CHECKOUT) throw new Error('Square SDK or configuration missing.')
        if (payments || card) {
          setInitialising(false)
          return
        }

        setInitialising(true)

        const cfg = window.PORTFOLIO_CHECKOUT
        const paymentsInstance = window.Square.payments(cfg.squareAppId, cfg.squareLocationId)
        setPayments(paymentsInstance)

        const cardElement = await paymentsInstance.card({
          style: {
            input: {
              backgroundColor: 'transparent',
              color: '#F9FAFB',
              fontSize: '14px',
              fontFamily: 'Arial',
            },
            '.message-text': { color: '#F87171' },
          },
        })

        if (cardRef.current) {
          await cardElement.attach(cardRef.current)
        }
        setCard(cardElement)

        // Wallet button (Apple Pay / Google Pay)
        try {
          const paymentRequest = paymentsInstance.paymentRequest({
            countryCode: 'CA',
            currencyCode: currency,
            total: { amount: totalString, label: 'Order total' },
          })

          const walletButton = await paymentsInstance.paymentRequestButton({ paymentRequest })
          const canUse = await walletButton.isSupported()
          if (canUse && walletRef.current) {
            await walletButton.attach(walletRef.current)
            setWalletAttached(true)
          }
        } catch (walletError) {
          console.warn('Digital wallet not available:', walletError)
        }
      } catch (err: any) {
        console.error(err)
        setErrorMessage(err?.message || 'Error initialising payment form.')
      } finally {
        setInitialising(false)
      }
    }

    if (!cartLoading) initSquare()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartLoading, totalString])

  const updateBilling = (field: keyof Billing, value: string) => {
    setBilling((prev) => ({ ...prev, [field]: value }))
  }

  // Clear province/state if invalid for chosen country
  useEffect(() => {
    const isUSNow = (billing.country || '').toUpperCase() === 'US'
    const list = isUSNow ? US_STATES : CA_PROVINCES
    const ok = list.some((x) => x.code === billing.province)
    if (!ok && billing.province) updateBilling('province', '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [billing.country])

  // Keep postcode formatted
  useEffect(() => {
    if (!billing.postcode) return
    const formatted = formatPostal(billing.postcode, billing.country)
    if (formatted !== billing.postcode) updateBilling('postcode', formatted)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [billing.postcode, billing.country])

  // Best-effort: push formatted postal into Square (if supported)
  useEffect(() => {
    if (!card) return
    if (!billing.postcode) return

    const formatted = formatPostal(billing.postcode, billing.country)
    const ready =
      billing.country.toUpperCase() === 'CA'
        ? formatted.replace(/\s/g, '').length === 6
        : formatted.length >= 5
    if (!ready) return

    void syncPostalToSquare(card, formatted, billing.country)
  }, [card, billing.postcode, billing.country])

  const isFormValid =
    !!billing.first_name.trim() &&
    !!billing.last_name.trim() &&
    isValidEmail(billing.email) &&
    isValidPhone(billing.phone) &&
    !!billing.address_1.trim() &&
    !!billing.city.trim() &&
    !!billing.province.trim() &&
    isValidPostal(billing.postcode, billing.country) &&
    !!billing.country.trim()

  const validateBilling = (): string | null => {
    if (!billing.first_name || !billing.last_name) return 'Please enter your first and last name.'
    if (!billing.email) return 'Please enter your email address.'
    if (!isValidEmail(billing.email)) return 'Please enter a valid email address.'
    if (!billing.phone) return 'Please enter your phone number.'
    if (!isValidPhone(billing.phone)) return 'Please enter a valid phone number.'
    if (!billing.address_1) return 'Please enter your address.'
    if (!billing.city || !billing.province)
      return (billing.country || '').toUpperCase() === 'US'
        ? 'Please enter your city and state.'
        : 'Please enter your city and province.'
    if (!billing.postcode) return 'Please enter your postal/zip code.'
    if (!isValidPostal(billing.postcode, billing.country)) return 'Please enter a valid postal/zip code.'
    if (!billing.country) return 'Please choose a country.'
    return null
  }

  const handleSlideConfirm = async () => {
    if (!card || !payments) {
      setErrorMessage('Payment form not ready. Please wait a moment and try again.')
      return
    }

    if (items.length === 0) {
      setErrorMessage('Your cart is empty.')
      return
    }

    const validationError = validateBilling()
    if (validationError) {
      setErrorMessage(validationError)
      return
    }

    if (!window.PORTFOLIO_CHECKOUT) {
      setErrorMessage('Configuration missing. Please refresh the page.')
      return
    }

    setErrorMessage(null)
    setPaying(true)

    try {
      const result = await card.tokenize()
      if (result.status !== 'OK') throw new Error('We could not process your card. Please check the details.')

      // verify buyer using billing address
      let verificationToken: string | null = null
      try {
        const addressLines = [
          billing.address_1,
          ...(billing.address_unit?.trim() ? [billing.address_unit.trim()] : []),
        ]

        const verificationDetails = {
          amount: totalString,
          currencyCode: currency,
          intent: 'CHARGE',
          billingContact: {
            givenName: billing.first_name,
            familyName: billing.last_name,
            email: billing.email,
            phone: digitsOnly(billing.phone),
            addressLines,
            locality: billing.city,
            administrativeDistrictLevel1: billing.province,
            postalCode: billing.postcode.replace(/\s/g, ''),
            countryCode: billing.country,
          },
        }

        const verificationResult = await payments.verifyBuyer(result.token, verificationDetails)
        verificationToken = verificationResult?.token || null
        if (!verificationToken) throw new Error('Missing verification token.')
      } catch {
        throw new Error('Card verification failed. Please confirm your billing address and try again.')
      }

      const cfg = window.PORTFOLIO_CHECKOUT

      const response = await fetch(cfg.restUrl, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': cfg.wpNonce,
        },
        body: JSON.stringify({
          token: result.token,
          verificationToken,
          currency,
          payment_method: 'card',
          billing: {
            first_name: billing.first_name,
            last_name: billing.last_name,
            email: billing.email,
            phone: billing.phone,
            address_1: billing.address_1,
            address_2: billing.address_unit, // Unit -> Woo address_2
            province: billing.province,
            city: billing.city,
            postcode: billing.postcode,
            country: billing.country,
          },
        }),
      })

      const raw = await response.text()
      let data: any = null
      try {
        data = JSON.parse(raw)
      } catch {}

      if (!response.ok) throw new Error(data?.message || raw || `HTTP ${response.status}`)
      if (!data || data.status !== 'success') throw new Error(data?.message || raw || 'Payment failed.')

      window.location.assign(data.redirect_url || '/checkout/complete/')
    } catch (err: any) {
      console.error(err)
      setErrorMessage(err?.message || 'Payment failed. Please try again.')
      setPaying(false)
    }
  }

  const mapboxToken = window.PORTFOLIO_CHECKOUT?.mapboxToken || ''

  // Dynamic Province/State logic
  const isUS = (billing.country || '').toUpperCase() === 'US'
  const regionLabel = isUS ? 'State' : 'Province'
  const regionPlaceholder = isUS ? 'Select state' : 'Select province'
  const regionList = isUS ? US_STATES : CA_PROVINCES
  const provinceOptions: DropdownOption[] = regionList.map((p) => ({ value: p.code, label: p.name }))
  const countryOptions: DropdownOption[] = COUNTRIES.map((c) => ({ value: c.code, label: c.name }))

  return (
    <div className={styles.root}>
      <div className={styles.background} aria-hidden />

      <div className={styles.checkoutShell}>
        <div className={styles.checkoutRoot}>
          <div className={styles.checkoutInner}>
            {cartLoading ? (
              <div>Loading…</div>
            ) : (
              <>
                <header className={styles.checkoutHeader}>
                  <h1 className={styles.checkoutTitle}>Checkout</h1>
                  <p className={styles.checkoutSubtitle}>
                    {items.length} item{items.length !== 1 ? 's' : ''} to purchase
                  </p>

                  <div className={styles.checkoutTotalRow}>
                    <span className={styles.checkoutTotalLabel}>Total</span>
                    <span className={styles.checkoutTotalValue}>${totalString}</span>
                  </div>
                </header>

                {cartError && <div className={styles.checkoutErrorBanner}>{cartError}</div>}
                {errorMessage && !cartError && <div className={styles.checkoutErrorBanner}>{errorMessage}</div>}

                <div className={styles.checkoutBody}>
                  <section className={styles.summaryColumn}>
                    <h2 className={styles.columnTitle}>Order Summary</h2>
                    <div className={styles.summaryList}>
                      {items.map((item) => (
                        <div key={item.key} className={styles.summaryItem}>
                          <ItemTrail item={item} />
                        </div>
                      ))}
                      {items.length === 0 && !cartError && (
                        <div className={styles.emptyMessage}>Your cart is empty.</div>
                      )}
                    </div>
                  </section>

                  <section className={styles.formColumn}>
                    <h2 className={styles.columnTitle}>Billing &amp; Shipping</h2>

                    <form className={styles.checkoutForm} onSubmit={(e) => e.preventDefault()}>
                      <div className={styles.formRow}>
                        <label>
                          First Name
                          <input
                            type="text"
                            name="first_name"
                            autoComplete="given-name"
                            value={billing.first_name}
                            onChange={(e) => updateBilling('first_name', e.target.value)}
                          />
                        </label>
                        <label>
                          Last Name
                          <input
                            type="text"
                            name="last_name"
                            autoComplete="family-name"
                            value={billing.last_name}
                            onChange={(e) => updateBilling('last_name', e.target.value)}
                          />
                        </label>
                      </div>

                      <div className={styles.formRow}>
                        <label className={styles.wideField}>
                          Email
                          <input
                            type="email"
                            name="email"
                            autoComplete="email"
                            value={billing.email}
                            onChange={(e) => {
                              updateBilling('email', e.target.value)
                              if (emailError) setEmailError('')
                            }}
                            onBlur={() => {
                              if (!billing.email.trim()) setEmailError('Email is required.')
                              else if (!isValidEmail(billing.email)) setEmailError('Please enter a valid email.')
                              else setEmailError('')
                            }}
                          />
                          {emailError && <div className={styles.fieldError}>{emailError}</div>}
                        </label>

                        <label className={styles.shortField}>
                          Telephone
                          <input
                            type="tel"
                            name="phone"
                            autoComplete="tel"
                            inputMode="numeric"
                            
                            value={phoneDisplay}
                            onChange={(e) => {
                              const d = digitsOnly(e.target.value).slice(0, 11)
                              setPhoneDisplay(formatPhoneCA(d))
                              updateBilling('phone', d)
                              if (phoneError) setPhoneError('')
                            }}
                            onBlur={() => {
                              if (!billing.phone.trim()) setPhoneError('Telephone is required.')
                              else if (!isValidPhone(billing.phone)) setPhoneError('Please enter a valid phone number.')
                              else setPhoneError('')
                            }}
                          />
                          {phoneError && <div className={styles.fieldError}>{phoneError}</div>}
                        </label>
                      </div>

                      {/* Address + Unit (3/4 + 1/4) */}
                      <div className={styles.formRow}>
                        <div className={styles.addressRow}>
                          <label className={styles.addressMain}>
                            Address
                            {mapboxToken ? (
                              <AddressAutofill
                                accessToken={mapboxToken}
                                onRetrieve={(res: any) => {
                                  const f = res?.features?.[0]
                                  const p = f?.properties || {}

                                  updateBilling('address_1', p.address_line1 || billing.address_1)
                                  updateBilling('city', p.place || billing.city)

                                  const rawCountry = (p.country || '').toString()
                                  const normalizedCountry =
                                    rawCountry.toUpperCase() === 'CA' || rawCountry.toLowerCase() === 'canada'
                                      ? 'CA'
                                      : rawCountry.toUpperCase() === 'US' ||
                                          rawCountry.toLowerCase() === 'united states'
                                        ? 'US'
                                        : billing.country
                                  updateBilling('country', normalizedCountry || billing.country)

                                  const gotPost = (p.postcode || '').toString()
                                  if (gotPost) {
                                    updateBilling('postcode', formatPostal(gotPost, normalizedCountry || billing.country))
                                  }

                                  const region = (p.region || p.state || p.place_region || '').toString()
                                  const isUSFromAuto = (normalizedCountry || billing.country).toUpperCase() === 'US'
                                  const pool = isUSFromAuto ? US_STATES : CA_PROVINCES
                                  const norm = region.trim().toLowerCase()

                                  const found =
                                    pool.find((x) => x.code.toLowerCase() === norm || x.name.toLowerCase() === norm) ||
                                    null
                                  if (found) updateBilling('province', found.code)

                                  setAddressError('')
                                  setPostalError('')
                                }}
                              >
                                <input
                                  type="text"
                                  name="address_1"
                                  autoComplete="address-line1"
                                  value={billing.address_1}
                                  onChange={(e) => {
                                    updateBilling('address_1', e.target.value)
                                    if (addressError) setAddressError('')
                                  }}
                                  onBlur={() => {
                                    if (!billing.address_1.trim()) setAddressError('Address is required.')
                                    else setAddressError('')
                                  }}
                                />
                              </AddressAutofill>
                            ) : (
                              <input
                                type="text"
                                name="address_1"
                                autoComplete="address-line1"
                                value={billing.address_1}
                                onChange={(e) => {
                                  updateBilling('address_1', e.target.value)
                                  if (addressError) setAddressError('')
                                }}
                                onBlur={() => {
                                  if (!billing.address_1.trim()) setAddressError('Address is required.')
                                  else setAddressError('')
                                }}
                              />
                            )}
                            {addressError && <div className={styles.fieldError}>{addressError}</div>}
                          </label>

                          <label className={styles.addressUnit}>
                            Unit
                            <input
                              type="text"
                              name="address_unit"
                              autoComplete="address-line2"
                              value={billing.address_unit}
                              onChange={(e) => updateBilling('address_unit', e.target.value)}
                              placeholder="Unit #"
                            />
                          </label>
                        </div>
                      </div>

                      <div className={styles.formRow}>
                        <label className={styles.shortField}>
                          City
                          <input
                            type="text"
                            name="city"
                            autoComplete="address-level2"
                            value={billing.city}
                            onChange={(e) => updateBilling('city', e.target.value)}
                          />
                        </label>

                        <AnimatedDropdownField
                          label={regionLabel}
                          value={billing.province}
                          options={provinceOptions}
                          onChange={(v) => updateBilling('province', v)}
                          placeholder={regionPlaceholder}
                          hideValue={false}
                        />
                      </div>

                      <div className={styles.formRow}>
                        <label className={styles.shortField}>
                          {isUS ? 'ZIP Code' : 'Postal Code'}
                          <input
                            type="text"
                            name="postcode"
                            autoComplete="postal-code"
                            inputMode={billing.country === 'CA' ? 'text' : 'numeric'}
                            value={billing.postcode}
                            onChange={(e) => {
                              const formatted = formatPostal(e.target.value, billing.country)
                              updateBilling('postcode', formatted)
                              if (postalError) setPostalError('')
                            }}
                            onBlur={() => {
                              if (!billing.postcode.trim())
                                setPostalError(isUS ? 'ZIP code is required.' : 'Postal code is required.')
                              else if (!isValidPostal(billing.postcode, billing.country))
                                setPostalError(isUS ? 'Invalid ZIP code.' : 'Invalid Canadian postal code.')
                              else setPostalError('')
                            }}
                          />
                          {postalError && <div className={styles.fieldError}>{postalError}</div>}
                        </label>

                        <AnimatedDropdownField
                          label="Country"
                          value={billing.country}
                          options={countryOptions}
                          onChange={(v) => {
                            updateBilling('country', v)
                            if (postalError) setPostalError('')
                          }}
                          placeholder="Select country"
                          hideValue={false}
                        />
                      </div>
                    </form>
                    
                    <h2 className={styles.columnTitle}>Payment</h2>

                    {/* Payment section (NO plate/wrapper around title) */}
                    <div className={styles.paymentSection}>
                      <div className={styles.squareCardWrapper}>
                        <div ref={cardRef} className={styles.cardField} />
                      </div>
                    </div>

                    {walletAttached && (
                      <>
                        <div className={styles.walletLabel}>Express checkout</div>
                        <div className={styles.walletFieldWrapper}>
                          <div ref={walletRef} className={styles.walletButtonContainer} />
                        </div>
                      </>
                    )}

                    {initialising && <div className={styles.checkoutLoadingText}>Initialising payment form…</div>}
                  </section>
                </div>

                {items.length > 0 && !cartError && (
                  <footer className={styles.checkoutFooter}>
                    <SlideToPay
                      onConfirm={handleSlideConfirm}
                      disabled={initialising || paying || cartLoading || !isFormValid}
                    />
                  </footer>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
