# ─── Stage 1: Build ───────────────────────────────────────────────────────────
# electronuserland/builder:wine includes Node.js, Wine, and all native deps
# required to cross-compile a Windows NSIS installer from Linux.
FROM electronuserland/builder:wine AS builder

WORKDIR /app

# Use npmmirror for all npm installs (registry.npmjs.org may be blocked)
ENV NPM_CONFIG_REGISTRY=https://registry.npmmirror.com
# Use npmmirror for Electron binary download (github releases may be blocked)
ENV ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/

# Copy dependency manifests first for better layer caching
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm install --legacy-peer-deps

# Copy the rest of the source code
COPY . .

# Build the Vite frontend (outputs to /app/dist)
RUN npm run build

# Package with electron-builder → produces Windows NSIS installer in /app/release
RUN npx electron-builder --win --x64

# ─── Stage 2: Export ──────────────────────────────────────────────────────────
# Minimal image that only contains the built installer, ready to copy out.
FROM alpine:3.19 AS release

WORKDIR /release

COPY --from=builder /app/release/*.exe .
COPY --from=builder /app/release/*.yml .
