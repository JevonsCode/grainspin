import { build } from 'esbuild'
await build({
  entryPoints: ['src/app.js'],
  bundle: true,
  format: 'esm',
  target: 'es2021',
  outfile: 'studio.js',
  minify: true,
  legalComments: 'eof',
})
