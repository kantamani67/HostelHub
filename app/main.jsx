import { createRoot, hydrateRoot } from 'react-dom/client'
import Hub from './page'
import './globals.css'

const root = document.getElementById('root')
if (root.hasChildNodes() && location.hash !== '#owner-setup') {
  hydrateRoot(root, <Hub />)
} else {
  createRoot(root).render(<Hub />)
}
