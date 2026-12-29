# Build and setup guide

This repository contains four separate Vite projects. Run the commands from each project's own folder. Do not run `npm install` from the repository root.

## Before you start

- Install a current Node.js LTS release. npm is included with Node.js.
- Extract the repository to a folder on your computer.
- Open PowerShell in the repository folder.
- Do not copy `node_modules` or `dist` folders into GitHub.

## Build all four applications on Windows

Copy and run these commands in PowerShell. They install the exact dependency versions from each lockfile and then run the production build.

```powershell
$apps = @("cart", "checkout", "navigation", "destinations")

foreach ($app in $apps) {
    Write-Host "`n--- Installing $app ---" -ForegroundColor Cyan
    Push-Location "frontend/$app"
    npm ci
    if ($LASTEXITCODE -ne 0) {
        throw "Dependency installation failed for $app. Stop and review the error above."
    }

    Write-Host "--- Building $app ---" -ForegroundColor Cyan
    npm run build
    if ($LASTEXITCODE -ne 0) {
        throw "Production build failed for $app. Stop and review the error above."
    }
    Pop-Location
}

Write-Host "All four applications installed and built successfully." -ForegroundColor Green
```

If a command fails, note which application failed and copy the complete error message. Do not continue to publish until the failure is understood.

## Run one application during development

For example, to run the cart app:

```powershell
cd frontend/cart
npm ci
npm run dev
```

Vite prints a local address in the terminal. Open that address in your browser. The app may show incomplete data until it is connected to a compatible WordPress/WooCommerce test backend.

## Previous verification results

- TypeScript checks passed for all four sanitized application copies during the earlier review.
- PHP syntax checks passed for the sanitized PHP examples.
- A complete Vite production build has not yet been confirmed. The earlier review environment had platform-specific dependency issues because the uploaded `node_modules` came from a different operating system.
- The repository intentionally excludes `node_modules`; a fresh `npm ci` on the target Windows computer is the correct next test.

Update this section only after running the commands above on a clean install. Record the Node.js version, date, and any failures accurately.
