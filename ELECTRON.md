# Electron Setup for GitHub Repository Manager

This application has been successfully converted to an Electron desktop app!

## Available Scripts

### Development
- `npm run dev` - Run Vite development server only (web version)
- `npm run electron-dev` - Run both Vite dev server and Electron app for development
- `npm run electron` - Run Electron app with built files

### Building
- `npm run build` - Build the web application
- `npm run electron-build` - Build the web app and create Electron distribution
- `npm run dist` - Create platform-specific distributables (DMG, EXE, AppImage)

## Project Structure

```
github-repo-man-foam/
├── electron/
│   ├── main.cjs          # Main Electron process
│   └── preload.cjs       # Preload script for secure IPC
├── src/
│   ├── types/
│   │   └── electron.d.ts # TypeScript definitions for Electron API
│   └── ... (your React components)
└── dist/                 # Built web files (created after npm run build)
```

## Development Workflow

1. **For web development**: Use `npm run dev` to work on your React components
2. **For Electron development**: Use `npm run electron-dev` to test desktop-specific features
3. **For distribution**: Use `npm run dist` to create installers for your platform

## Features Added

- ✅ Native desktop application window
- ✅ Custom application menu (File, Edit, View, Window)
- ✅ Security best practices (context isolation, no node integration)
- ✅ Development and production builds
- ✅ Cross-platform support (macOS, Windows, Linux)
- ✅ Auto-updater ready configuration
- ✅ Proper TypeScript support

## Platform-Specific Builds

The app can be built for:
- **macOS**: DMG installer (supports both Intel and Apple Silicon)
- **Windows**: NSIS installer (supports x64 and x86)
- **Linux**: AppImage (supports x64)

## Security

The Electron setup follows security best practices:
- Context isolation enabled
- Node integration disabled in renderer
- Preload script for secure IPC communication
- Remote module disabled

## Customization

To customize the Electron app:
1. Edit `electron/main.cjs` for main process behavior (window management, menus)
2. Edit `electron/preload.cjs` to expose APIs to your React app
3. Update the build configuration in `package.json` under the "build" section
4. Add icons by placing them in an `assets/` folder and updating the build config

Enjoy your new desktop app! 🚀