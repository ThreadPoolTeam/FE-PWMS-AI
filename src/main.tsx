import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'antd/dist/reset.css'
import '@/app/styles/fonts.css'
import '@/app/styles/global.css'
import '@/app/styles/controls.css'
import '@/app/styles/motion.css'
import { App } from '@/app/app'
import { installControlSounds } from '@/shared/sound/control-sounds'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Missing #root element in index.html')

installControlSounds()

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Shows our own offline page instead of the one of the browser. Missing on plain http addresses.
if ('serviceWorker' in navigator) {
  void navigator.serviceWorker.register('/sw.js')
}
