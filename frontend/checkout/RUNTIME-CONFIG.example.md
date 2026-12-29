# Runtime configuration (example only)

The production page supplies a `window.PORTFOLIO_CHECKOUT` object. Use non-production test identifiers and a local/dev WordPress instance when testing. Never put a Square access token or other secret in this browser object.

Expected frontend fields observed in the source include a REST URL, WordPress nonce, Square application ID, Square location ID, and optional public Mapbox token. Values are intentionally omitted.
