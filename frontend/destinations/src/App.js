import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
import { Parallax, ParallaxLayer } from '@react-spring/parallax';
import { useSpring, a } from '@react-spring/web';
import styles from './styles.module.scss';
import { DescriptionTrail } from './DescriptionTrail';
const IMAGE_GAP = 1.0;
const CATEGORY_GAP = 0.6;
const FIRST_OFFSET = 0.8;
function TapHint({ onHide }) {
    return (_jsx("div", { className: styles.cinemaHint, role: "presentation", onPointerDown: (e) => {
            e.preventDefault();
            e.stopPropagation();
            onHide();
        }, onClick: (e) => {
            e.preventDefault();
            e.stopPropagation();
            onHide();
        }, children: _jsx("div", { className: styles.tapBubble, children: _jsx("div", { className: styles.tapBopWrap, children: _jsx("img", { className: styles.tapPng, src: "/portfolio-assets/replace-with-demo-image.png", alt: "", draggable: false }) }) }) }));
}
export default function App() {
    const alignFull = { display: 'flex', alignItems: 'center', width: '100%' };
    const [paintings, setPaintings] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [loadError, setLoadError] = React.useState(null);
    const [selectedIndex, setSelectedIndex] = React.useState(null);
    const [infoOpen, setInfoOpen] = React.useState(false);
    const [addOverlayVisible, setAddOverlayVisible] = React.useState(false);
    // ✅ cinema mode hides dropdown + close button
    const [cinemaMode, setCinemaMode] = React.useState(false);
    // ✅ Tap hint (same as Nature/Aficionados)
    const [showTapHint, setShowTapHint] = React.useState(false);
    const tapHintTimerRef = React.useRef(null);
    const fireTapHint = React.useCallback((ms = 1800) => {
        if (addOverlayVisible)
            return;
        if (tapHintTimerRef.current) {
            window.clearTimeout(tapHintTimerRef.current);
            tapHintTimerRef.current = null;
        }
        setShowTapHint(true);
        tapHintTimerRef.current = window.setTimeout(() => {
            setShowTapHint(false);
            tapHintTimerRef.current = null;
        }, ms);
    }, [addOverlayVisible]);
    React.useEffect(() => {
        return () => {
            if (tapHintTimerRef.current)
                window.clearTimeout(tapHintTimerRef.current);
        };
    }, []);
    React.useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setLoadError(null);
                const res = await fetch('/wp-json/demo/v1/destinations/products', {
                    credentials: 'include',
                });
                if (!res.ok)
                    throw new Error(`HTTP ${res.status}`);
                const json = await res.json();
                const items = (json.items || []);
                const mapped = items.map((item) => ({
                    title: item.title,
                    medium: item.medium || 'Oil on canvas',
                    dimensions: item.dimensions || '',
                    price: item.priceLabel || '',
                    descriptionLines: item.descriptionLines && item.descriptionLines.length
                        ? item.descriptionLines
                        : ['Original artwork by Portfolio Artist.'],
                    productUrl: item.productUrl,
                    productId: item.id,
                    sold: !!item.sold,
                    imageUrl: item.imageUrl,
                }));
                setPaintings(mapped);
            }
            catch (err) {
                // eslint-disable-next-line no-console
                console.warn('Error loading destinations products', err);
                setLoadError('Could not load Destinations paintings. Please refresh.');
            }
            finally {
                setLoading(false);
            }
        };
        load();
    }, []);
    const categories = React.useMemo(() => [
        {
            name: 'Destinations',
            images: paintings.map((_, index) => ({ index })),
        },
    ], [paintings]);
    // ✅ MATCH Nature: compute based on paintings length directly
    const SCENE_END = React.useMemo(() => {
        const count = paintings.length;
        const lastImageOffset = FIRST_OFFSET + Math.max(0, count - 1) * IMAGE_GAP;
        return lastImageOffset + 2.2;
    }, [paintings.length]);
    const totalPages = React.useMemo(() => Math.ceil(SCENE_END + 1), [SCENE_END]);
    let currentOffset = FIRST_OFFSET;
    const layers = [];
    layers.push(_jsx(ParallaxLayer, { offset: 0, speed: 0.3, style: { ...alignFull, justifyContent: 'center' }, children: _jsx("p", { className: styles.scrollText, children: loading ? 'Loading Destinations paintings...' : 'Scroll to explore Destinations' }) }, "intro"));
    categories.forEach((category, catIndex) => {
        const categoryStart = currentOffset;
        const categoryEnd = categoryStart + category.images.length * IMAGE_GAP + 0.8;
        layers.push(_jsx(ParallaxLayer, { sticky: { start: categoryStart, end: SCENE_END }, style: { ...alignFull, justifyContent: 'flex-start', pointerEvents: 'none' }, children: _jsxs("div", { className: `${styles.card} ${styles.categoryCard}`, style: { pointerEvents: 'auto' }, children: [_jsx("h2", { className: styles.categoryTitle, children: category.name }), _jsxs("p", { className: styles.categoryMeta, children: [category.images.length, " painting", category.images.length !== 1 ? 's' : ''] }), loadError && _jsx("p", { className: styles.categoryError, children: loadError })] }) }, `category-${catIndex}`));
        category.images.forEach((image, imgIndex) => {
            const offset = categoryStart + imgIndex * IMAGE_GAP;
            const painting = paintings[image.index];
            if (!painting)
                return;
            layers.push(_jsx(ParallaxLayer, { offset: offset, speed: 0, style: { ...alignFull, justifyContent: 'flex-end', pointerEvents: 'auto' }, children: _jsx("div", { className: styles.imageCard, role: "button", tabIndex: 0, onClick: () => {
                        setSelectedIndex(image.index);
                        setInfoOpen(false);
                        setAddOverlayVisible(false);
                        setCinemaMode(false);
                        setShowTapHint(false);
                        fireTapHint(1800);
                    }, onKeyDown: (e) => {
                        if (e.key === 'Enter') {
                            setSelectedIndex(image.index);
                            setInfoOpen(false);
                            setAddOverlayVisible(false);
                            setCinemaMode(false);
                            setShowTapHint(false);
                            fireTapHint(1800);
                        }
                    }, children: _jsx("img", { src: painting.imageUrl, alt: `${category.name} ${imgIndex + 1}` }) }) }, `image-${catIndex}-${imgIndex}`));
        });
        currentOffset = categoryEnd + CATEGORY_GAP;
    });
    layers.push(_jsx(ParallaxLayer, { offset: SCENE_END, speed: 0, children: _jsx("div", { style: { height: '100vh' } }) }, "tail-spacer"));
    const handleCloseModal = React.useCallback(() => {
        setSelectedIndex(null);
        setInfoOpen(false);
        setAddOverlayVisible(false);
        setShowTapHint(false);
        setCinemaMode(false);
    }, []);
    const meta = selectedIndex !== null ? paintings[selectedIndex] : undefined;
    const expand = useSpring({
        opacity: infoOpen ? 1 : 0,
        maxHeight: infoOpen ? 400 : 0,
        config: { tension: 250, friction: 28 },
    });
    const toggleCinema = () => {
        setCinemaMode(prev => {
            const next = !prev;
            if (!next)
                window.setTimeout(() => fireTapHint(1400), 80);
            else
                setShowTapHint(false);
            return next;
        });
    };
    return (_jsxs("div", { className: styles.root, children: [_jsx("div", { className: styles.background }), _jsx(Parallax, { pages: totalPages, className: styles.parallaxRoot, style: { pointerEvents: 'auto', height: '100vh' }, children: layers }, paintings.length), selectedIndex !== null && meta && (_jsx("div", { className: styles.modalOverlay, role: "presentation", onPointerDown: (e) => {
                    if (e.target === e.currentTarget)
                        handleCloseModal();
                }, onClick: (e) => {
                    if (e.target === e.currentTarget)
                        handleCloseModal();
                }, children: _jsxs("div", { className: styles.modalContent, role: "dialog", "aria-modal": "true", children: [addOverlayVisible && (_jsx("div", { className: styles.addOverlayFullscreen, children: _jsx("div", { className: styles.addOverlayCheck, "aria-hidden": "true", children: _jsx("svg", { viewBox: "0 0 24 24", children: _jsx("path", { d: "M20 6L9 17l-5-5" }) }) }) })), !addOverlayVisible && showTapHint && !cinemaMode && (_jsx(TapHint, { onHide: () => setCinemaMode(true) })), !cinemaMode && (_jsxs("div", { className: styles.modalInfo, children: [_jsxs("button", { type: "button", className: styles.modalInfoToggle, onPointerDown: (e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setInfoOpen((open) => !open);
                                    }, onClick: (e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                    }, children: [_jsx("span", { className: styles.modalInfoLabel, children: meta.title || 'Details' }), _jsx("span", { className: styles.modalInfoChevron, style: { transform: infoOpen ? 'rotate(180deg)' : 'rotate(0deg)' }, children: "\u25BC" })] }), _jsx(a.div, { style: expand, className: styles.modalInfoBody, children: _jsx(DescriptionTrail, { open: infoOpen, meta: meta, onAddedToCart: () => {
                                            setAddOverlayVisible(true);
                                            setShowTapHint(false);
                                            window.setTimeout(() => {
                                                setAddOverlayVisible(false);
                                                handleCloseModal();
                                            }, 2400);
                                        } }) })] })), !cinemaMode && (_jsx("button", { type: "button", className: styles.modalCloseButton, onClick: handleCloseModal, "aria-label": "Close", children: _jsx("span", { className: styles.modalCloseX, children: "\u00D7" }) })), _jsx("div", { className: styles.modalImageFrame, role: "presentation", onPointerDown: (e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                toggleCinema();
                            }, onClick: (e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }, children: _jsx("img", { src: paintings[selectedIndex].imageUrl, alt: meta.title, className: styles.modalImage, draggable: false }) })] }) }))] }));
}
