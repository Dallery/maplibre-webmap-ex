import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
    base: "/12h10",
    plugins: [
        tailwindcss(),
    ],
})