import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { nitro } from 'nitro/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import mdx from '@mdx-js/rollup'
import remarkGfm from 'remark-gfm'
import remarkFrontmatter from 'remark-frontmatter'
import remarkMdxFrontmatter from 'remark-mdx-frontmatter'
import rehypeSlug from 'rehype-slug'
import rehypeShiki from '@shikijs/rehype'
import { remarkReadingStats } from './src/lib/mdx/remark-reading-stats.ts'

const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    {
      enforce: 'pre',
      ...mdx({
        remarkPlugins: [
          remarkGfm,
          remarkFrontmatter,
          remarkMdxFrontmatter,
          remarkReadingStats,
        ],
        rehypePlugins: [
          rehypeSlug,
          // Syntax highlighting happens at build time — zero runtime JS
          [rehypeShiki, { theme: 'vesper' }],
        ],
      }),
    },
    tailwindcss(),
    tanstackStart(),
    // Pre-compressed assets (gzip + brotli) + security & indexing headers
    nitro({
      compressPublicAssets: { gzip: true, brotli: true },
      routeRules: {
        '/**': {
          headers: securityHeaders,
        },
        '/dashboard': {
          headers: {
            ...securityHeaders,
            'X-Robots-Tag': 'noindex, nofollow',
          },
        },
        '/dashboard/**': {
          headers: {
            ...securityHeaders,
            'X-Robots-Tag': 'noindex, nofollow',
          },
        },
        '/studio': {
          headers: {
            ...securityHeaders,
            'X-Robots-Tag': 'noindex, nofollow',
          },
        },
        '/studio/**': {
          headers: {
            ...securityHeaders,
            'X-Robots-Tag': 'noindex, nofollow',
          },
        },
        '/_serverFn/**': {
          headers: {
            ...securityHeaders,
            'X-Robots-Tag': 'noindex, nofollow',
          },
        },
        '/resume/abdul-rehman.html': {
          headers: {
            ...securityHeaders,
            'X-Robots-Tag': 'noindex, nofollow',
          },
        },
      },
    }),
    viteReact(),
  ],
})

export default config
