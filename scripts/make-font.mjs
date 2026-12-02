// Converte a Baloo 2 ExtraBold (fontsource) para o formato "typeface" do three.js,
// usado pelas letras infladas do hero. Rode: node scripts/make-font.mjs
import opentype from 'opentype.js'
import { readFileSync, writeFileSync } from 'node:fs'

const src = 'node_modules/@fontsource/baloo-2/files/baloo-2-latin-800-normal.woff'
const buf = readFileSync(src)
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzÁÉÍÓÚáéíóúãõç0123456789!?.,-&@ '
const scale = 1000 / font.unitsPerEm
const r = (v) => Math.round(v * scale)
const glyphs = {}
for (const ch of chars) {
  const g = font.charToGlyph(ch)
  if (!g) continue
  const o = []
  for (const c of g.path.commands) {
    if (c.type === 'M') o.push('m', r(c.x), r(c.y))
    else if (c.type === 'L') o.push('l', r(c.x), r(c.y))
    else if (c.type === 'Q') o.push('q', r(c.x), r(c.y), r(c.x1), r(c.y1))
    else if (c.type === 'C') o.push('b', r(c.x), r(c.y), r(c.x1), r(c.y1), r(c.x2), r(c.y2))
  }
  const bb = g.getBoundingBox()
  glyphs[ch] = { ha: r(g.advanceWidth), x_min: r(bb.x1), x_max: r(bb.x2), o: o.join(' ') }
}
const out = {
  glyphs,
  familyName: 'Baloo 2',
  ascender: r(font.ascender),
  descender: r(font.descender),
  underlinePosition: r(font.tables.post.underlinePosition),
  underlineThickness: r(font.tables.post.underlineThickness),
  boundingBox: { xMin: r(font.tables.head.xMin), yMin: r(font.tables.head.yMin), xMax: r(font.tables.head.xMax), yMax: r(font.tables.head.yMax) },
  resolution: 1000,
  original_font_information: { format: 0, fontFamily: 'Baloo 2', fontSubfamily: 'ExtraBold' },
}
writeFileSync('public/fonts/baloo2-800.typeface.json', JSON.stringify(out))
console.log('glyphs:', Object.keys(glyphs).length)
