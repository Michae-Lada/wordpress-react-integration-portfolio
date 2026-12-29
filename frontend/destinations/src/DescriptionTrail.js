import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
import { useTrail, a, useSpring } from '@react-spring/web';
import { useDrag } from 'react-use-gesture';
import styles from './styles.module.scss';
export const DescriptionTrail = ({ open, meta, onAddedToCart }) => {
    // ✅ Build the “header” lines with optional dimensions
    const baseLines = [
        meta.title,
        '', // ✅ space between title and medium
        meta.medium,
        meta.dimensions,
        '', // ✅ space between dimensions and price
        meta.price,
    ];
    const lines = [...baseLines, ...meta.descriptionLines];
    const trail = useTrail(lines.length, {
        config: { mass: 5, tension: 2000, friction: 200 },
        opacity: open ? 1 : 0,
        x: open ? 0 : 20,
        height: open ? 20 : 0,
        from: { opacity: 0, x: 20, height: 0 },
    });
    // We want to style the “dimensions” row differently.
    // It will be at index 2 ONLY if dimensions exists; otherwise it won’t be in the array.
    const hasDimensions = !!meta.dimensions?.trim();
    const dimensionsIndex = hasDimensions ? 2 : -1;
    return (_jsxs("div", { className: styles.modalTrailContainer, children: [trail.map(({ height, x, ...style }, index) => (_jsx(a.div, { className: `${styles.modalTrailRow} ${index === dimensionsIndex ? styles.modalTrailRowDim : ''}`, style: {
                    ...style,
                    transform: x.to((val) => `translate3d(0,${val}px,0)`),
                }, children: _jsx(a.div, { style: { height }, children: lines[index] }) }, index))), _jsxs("div", { className: styles.modalTrailFooter, children: [_jsx(SlideToCart, { meta: meta, onAddedToCart: onAddedToCart }), meta.sold && _jsx("span", { className: styles.modalSoldBadge, children: "SOLD" })] })] }));
};
const SlideToCart = ({ meta, onAddedToCart }) => {
    const [hasAdded, setHasAdded] = React.useState(false);
    const [{ x, bg, scale }, api] = useSpring(() => ({
        x: 0,
        scale: 1,
        bg: 'linear-gradient(120deg, #4b5563 0%, #0f172a 100%)',
    }));
    const isUnavailable = meta.sold === true || !meta.productId;
    const isDisabled = isUnavailable || hasAdded;
    const addToCart = async () => {
        if (!meta.productId || isUnavailable || hasAdded)
            return;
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
            });
            if (!res.ok)
                throw new Error(`Add to cart failed: HTTP ${res.status}`);
            setHasAdded(true);
            onAddedToCart?.();
            if (window.PORTFOLIO_CART?.sync) {
                await window.PORTFOLIO_CART.sync();
            }
            else if (window.PORTFOLIO_CART?.bump) {
                window.PORTFOLIO_CART.bump(1);
            }
        }
        catch (err) {
            console.error('Error adding to cart', err);
        }
    };
    const bind = useDrag(({ down, movement: [mx], last }) => {
        if (isDisabled)
            return;
        const clamped = Math.max(-140, Math.min(140, mx));
        const isRight = clamped > 0;
        api.start({
            x: down ? clamped : 0,
            scale: down ? 1.05 : 1,
            bg: isRight
                ? 'linear-gradient(120deg, #4ade80 0%, #22c55e 100%)'
                : 'linear-gradient(120deg, #4b5563 0%, #0f172a 100%)',
            immediate: (name) => down && name === 'x',
        });
        if (last) {
            if (clamped > 90)
                void addToCart();
            setTimeout(() => {
                api.start({
                    x: 0,
                    scale: 1,
                    bg: 'linear-gradient(120deg, #4b5563 0%, #0f172a 100%)',
                });
            }, 400);
        }
    });
    let label = 'Slide to add to cart';
    if (meta.sold)
        label = 'Unavailable';
    else if (hasAdded)
        label = 'Added';
    else if (!meta.productId)
        label = 'Not configured';
    return (_jsx("div", { className: styles.slideGestureWrapper, children: _jsx(a.div, { ...(!isDisabled ? bind() : {}), className: styles.slideGesture, style: {
                x: isDisabled ? 0 : x,
                background: bg,
                scale: isDisabled ? 1 : scale,
                opacity: isDisabled ? 0.55 : 1,
                cursor: isDisabled ? 'not-allowed' : 'grab',
            }, children: label }) }));
};
