/* Écrit src/assets/ink-noise.bin : node scripts/noise.mjs */
import { mkdirSync, writeFileSync } from 'node:fs'
import { bakeNoise } from './ink-noise.mjs'

mkdirSync('src/assets', { recursive: true })
writeFileSync('src/assets/ink-noise.bin', bakeNoise())
console.log('src/assets/ink-noise.bin écrit')
