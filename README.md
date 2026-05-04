# MD to PDF Converter

A desktop application built with **Electron** + **React** that converts Markdown (`.md`) files into PDF documents. Features a drag-and-drop interface, file browser, and uses Electron's built-in PDF renderer — no external services required.

## Features

- Drag & drop a `.md` or `.markdown` file onto the app
- Browse and select a file via the native file picker
- Converts Markdown to a styled, print-ready PDF (A4)
- Saves to any location using the native save dialog
- Ships as a standalone Windows `.exe` installer

## Requirements

- [Node.js](https://nodejs.org/) v16+
- npm v8+
- (Optional) [Docker](https://www.docker.com/) for building the installer in a container

---

## CLI Commands

### Install dependencies

```bash
npm install --legacy-peer-deps
```

### Run in development mode

Starts the Vite dev server and launches Electron pointing at it with hot-reload.

```bash
npm run dev
```

### Build the frontend only

Compiles the React app with Vite and outputs to `dist/`.

```bash
npm run build
```

### Preview the production frontend

Serves the built `dist/` folder locally for inspection.

```bash
npm run preview
```

### Build the Windows installer (.exe)

Builds the frontend then packages everything into a Windows NSIS installer. Output is placed in the `release/` folder.

```bash
npm run dist
```

### Build installer via Docker

Builds the installer inside a Linux Docker container (cross-platform, reproducible). Output is copied to `release-docker/`.

```bash
npm run docker:build
```

Or run the steps manually:

```bash
docker build -t md-to-pdf-builder .
docker create --name md-to-pdf-export md-to-pdf-builder
docker cp md-to-pdf-export:/release ./release-docker
docker rm md-to-pdf-export
```

---

## Project Structure

```
├── electron/
│   ├── main.js        # Electron main process (file I/O, PDF conversion)
│   └── preload.js     # Context bridge (exposes APIs to renderer)
├── src/
│   ├── App.jsx        # React UI (drag & drop, file picker, convert button)
│   ├── App.css        # Styles
│   └── main.jsx       # React entry point
├── Dockerfile         # Multi-stage Docker build for Windows installer
├── vite.config.js     # Vite configuration
└── package.json
```

## How it works

1. The user selects a `.md` file via drag & drop or the file browser.
2. Electron's main process reads the file and converts Markdown to HTML using [`marked`](https://github.com/markedjs/marked).
3. The HTML is loaded into a hidden `BrowserWindow` and rendered using Chromium.
4. `webContents.printToPDF()` exports the rendered page as an A4 PDF.
5. The PDF is written to the path chosen by the user in the save dialog.

## License

MIT
