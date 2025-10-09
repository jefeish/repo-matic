# 🚀 GitHub Repository Manager

A desktop application for managing GitHub repositories. Built with React, TypeScript, and Electron.

![screenshot](./screenshot.png)

## ✨ Features

- **Repository Management**: View, search, and manage your GitHub repositories
- **Bulk Operations**: Select multiple repositories for batch actions
- **Repository Details**: View size, creation date, last updated, and more
- **Fork Management**: Easily identify and manage forked repositories
- **Desktop Native**: Runs as a native desktop application on macOS, Windows, and Linux
- **Secure Authentication**: GitHub token-based authentication with secure storage
- **Real-time Updates**: Live repository data with refresh capabilities
- **Modern UI**: Clean, responsive interface built with Tailwind CSS and Radix UI

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS
- **Desktop**: Electron
- **UI Components**: Radix UI, GitHub Spark
- **Build Tool**: Vite
- **Icons**: Phosphor Icons, Heroicons
- **HTTP Client**: Octokit (GitHub API)
- **State Management**: React hooks with persistent storage

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- Git
- GitHub personal access token

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd github-repo-man-foam
```

2. Install dependencies:
```bash
npm install
```

3. Set up your GitHub token:
   - Create a GitHub personal access token with repository permissions
   - The app will prompt you to enter your token on first use

## 🖥️ Available Scripts

### Development
- `npm run dev` - Start Vite development server (web version)
- `npm run electron-dev` - Start both Vite dev server and Electron app
- `npm run electron` - Run Electron app with built files

### Building
- `npm run build` - Build the web application
- `npm run lint` - Run ESLint
- `npm run preview` - Preview the built web application

### Electron Distribution
- `npm run electron-build` - Build web app and create Electron package
- `npm run dist` - Create platform-specific distributables (DMG, EXE, AppImage)

## 📁 Project Structure

```
github-repo-man-foam/
├── electron/                 # Electron main process files
│   ├── main.cjs             # Main Electron process
│   └── preload.cjs          # Preload script for secure IPC
├── src/
│   ├── components/          # React components
│   │   └── ui/             # Reusable UI components
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utility functions
│   ├── styles/             # CSS and theme files
│   ├── types/              # TypeScript definitions
│   │   └── electron.d.ts   # Electron API types
│   ├── App.tsx             # Main application component
│   └── main.tsx            # Application entry point
├── dist/                   # Built web files
├── release/                # Electron distribution files
└── package.json            # Project dependencies and scripts
```

## 🔧 Development Workflow

### Web Development
```bash
npm run dev
```
Use this for rapid development of React components and UI features.

### Desktop Development
```bash
npm run electron-dev
```
Use this to test desktop-specific features and Electron integration.

### Production Build
```bash
npm run build
npm run electron
```
Test the built application before creating distribution packages.

### Create Installers
```bash
npm run dist
```
Creates platform-specific installers:
- **macOS**: DMG installer (Intel and Apple Silicon)
- **Windows**: NSIS installer (x64 and x86)
- **Linux**: AppImage (x64)

## 🔐 Security

The application follows Electron security best practices:
- Context isolation enabled
- Node integration disabled in renderer
- Secure preload script for IPC communication
- Remote module disabled
- GitHub tokens stored securely

## 🎯 Usage

1. **Launch the application** using any of the run scripts
2. **Enter your GitHub token** when prompted (first-time setup)
3. **Browse repositories** in the main interface
4. **Use search and filters** to find specific repositories
5. **Select repositories** for bulk operations
6. **Manage settings** through the application menu

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License. See the LICENSE file for details.

## 🙏 Acknowledgments

- Built with [GitHub Spark](https://github.com/github/spark) components
- UI components from [Radix UI](https://radix-ui.com/)
- Icons from [Phosphor Icons](https://phosphoricons.com/) and [Heroicons](https://heroicons.com/)
- Desktop functionality powered by [Electron](https://electronjs.org/)
