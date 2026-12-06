/**
 * Rebuild SnapType's social preview using the Cantilever AR brand system:
 * node scripts/generate-snaptype-og.mjs
 */
import { readFile, writeFile } from 'node:fs/promises'
import satori from 'satori'
import { Resvg } from '@resvg/resvg-js'

const BRAND = {
  bgPrimary: '#08090D',
  bgSurface: '#101525',
  inkLight: '#E9EAF0',
  inkMuted: '#9AA0B4',
  inkSubtle: '#6F768C',
  accent: '#F18A50',
  hairline: 'rgba(233, 234, 240, 0.11)',
  surfaceBorder: 'rgba(233, 234, 240, 0.16)',
}

const text = (children, style = {}) => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children },
})

const monogram = {
  type: 'svg',
  props: {
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: '0 0 100 100',
    width: 34,
    height: 34,
    fill: 'none',
    children: [
      {
        type: 'path',
        props: {
          d: 'M 8 86 L 45 14 L 55 14 L 55 86 L 45 86 L 45 35.88 L 19.24 86 Z',
          fill: BRAND.inkLight,
        },
      },
      {
        type: 'path',
        props: {
          d: 'M 55 14 L 70 14 A 19 19 0 0 1 70 52 L 55 52 Z M 55 24 L 55 42 L 70 42 A 9 9 0 0 0 70 24 Z',
          fill: BRAND.inkLight,
          fillRule: 'evenodd',
        },
      },
      {
        type: 'path',
        props: {
          d: 'M 60.23 48 L 71.47 48 L 91 86 L 79.76 86 Z',
          fill: BRAND.inkLight,
        },
      },
      {
        type: 'path',
        props: {
          d: 'M 31.95 57 L 41 57 L 41 66 L 27.32 66 Z',
          fill: BRAND.accent,
        },
      },
    ],
  },
}

const image = text(
  [
    text(
      [
        text([monogram, text('ABDUL REHMAN / OPEN-SOURCE SOFTWARE', { color: BRAND.inkMuted, fontSize: 18, letterSpacing: 2.2 })], { alignItems: 'center', gap: 16 }),
        text('WINDOWS · PYTHON', {
          fontSize: 16,
          letterSpacing: 1.8,
          color: BRAND.accent,
          backgroundColor: BRAND.bgSurface,
          border: `1px solid ${BRAND.surfaceBorder}`,
          borderRadius: 999,
          padding: '8px 18px',
        }),
      ],
      { alignItems: 'center', justifyContent: 'space-between', width: '100%' },
    ),
    text(
      [
        text('SnapType', { fontSize: 96, letterSpacing: -4, lineHeight: 1 }),
        text('Free, open-source text expander for Windows', {
          color: BRAND.inkMuted,
          fontSize: 34,
          marginTop: 10,
        }),
        text(
          [
            text('omw', {
              backgroundColor: BRAND.bgSurface,
              border: `1px solid ${BRAND.surfaceBorder}`,
              borderRadius: 12,
              padding: '14px 26px',
              color: BRAND.inkLight,
            }),
            text('>>', { color: BRAND.accent, padding: '0 26px' }),
            text('on my way', { color: BRAND.inkLight }),
          ],
          { alignItems: 'center', fontSize: 44, marginTop: 34 },
        ),
      ],
      { flexDirection: 'column', width: '100%' },
    ),
    text(
      [
        text('LOCAL SNIPPETS · PER-APP RULES · INSTANT UNDO', {
          color: BRAND.inkSubtle,
          fontSize: 17,
          letterSpacing: 1.4,
        }),
        text('IAMABDULREHMAN.VERCEL.APP/PROJECTS/SNAPTYPE', {
          color: BRAND.inkMuted,
          fontSize: 17,
          letterSpacing: 1.4,
        }),
      ],
      {
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        borderTop: `1px solid ${BRAND.hairline}`,
        paddingTop: 22,
      },
    ),
  ],
  {
    width: 1200,
    height: 630,
    padding: '52px 72px 48px',
    flexDirection: 'column',
    justifyContent: 'space-between',
    backgroundColor: BRAND.bgPrimary,
    backgroundImage: `radial-gradient(ellipse at 92% 12%, ${BRAND.bgSurface} 0%, ${BRAND.bgPrimary} 62%)`,
    color: BRAND.inkLight,
    fontFamily: 'Geist',
    borderBottom: `6px solid ${BRAND.accent}`,
  },
)

const svg = await satori(image, {
  width: 1200,
  height: 630,
  fonts: [
    {
      name: 'Geist',
      data: await readFile(new URL('../assets-src/fonts/geist-600.ttf', import.meta.url)),
      weight: 600,
      style: 'normal',
    },
  ],
})
await writeFile(
  new URL('../public/og/snaptype.png', import.meta.url),
  new Resvg(svg).render().asPng(),
)
