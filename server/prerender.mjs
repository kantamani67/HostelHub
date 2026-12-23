import { readFile, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'
import assert from 'node:assert/strict'

// Render only the public tour, without a session or database connection.
const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
})
try {
  const Tour = (await vite.ssrLoadModule('/app/tour.jsx')).default
  const tour = renderToString(createElement(Tour))
  assert.match(tour, /Rogal Villas/)
  assert.doesNotMatch(tour, /Student access|Export CSV|type="password"/)
  const path = 'dist/index.html'
  const html = await readFile(path, 'utf8')
  const root = '<div id="root"></div>'
  assert.ok(html.includes(root))
  await writeFile(
    path,
    html.replace(root, () => '<div id="root">' + tour + '</div>'),
  )
} finally {
  await vite.close()
}
