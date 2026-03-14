/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The ASP.NET Core backend port — keep in sync with launchSettings.json applicationUrl
const aspnetHttpsPort = process.env.ASPNETCORE_HTTPS_PORT ?? '7260'
const backendTarget = `https://localhost:${aspnetHttpsPort}`

export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        strictPort: true,
        proxy: {
            '/api': {
                target: backendTarget,
                changeOrigin: true,
                secure: false,
            },
        },
    },
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: './src/setupTests.ts',
    },
})
