// Application entry point: mounts the React root into index.html and loads global Tailwind styles.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  // StrictMode enables extra development checks for side effects and deprecated APIs
  <StrictMode>
    <App />
  </StrictMode>,
)
