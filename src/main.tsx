import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'antd/dist/reset.css'
import '@/app/fonts.css'
import '@/app/global.css'
import '@/app/controls.css'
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
