# Scorpion GG Desktop (Rust + Tauri v2)

## Requirements on your PC
1. **Node.js 18+** (with npm)
2. **Rust** via [rustup.rs](https://rustup.rs/)
3. **WebView2 / Build Tools** (on Windows, Rustup will install MSVC Build Tools; WebView2 is preinstalled on Windows 10/11)

## Run in Development Mode
```bash
npm install
npm run tauri:dev
```

## Build Installer (.exe / .msi / .AppImage)
```bash
npm install
npm run tauri:build
```
The compiled desktop installer will be created inside:
`src-tauri/target/release/bundle/`

## Web Build (Netlify)
The same codebase still builds for the web via:
```bash
npm run build
```
