import { StrictMode } from 'react'
import * as ReactDOMClient from 'react-dom/client'
import './index.css'
import App from './App.tsx'

console.log('ReactDOMClient exports:', ReactDOMClient);

// Handle potential ESM/CJS interop issues with React 19
// @ts-ignore
const createRoot = ReactDOMClient.createRoot || ReactDOMClient.default?.createRoot;

if (!createRoot) {
  console.error('Failed to resolve createRoot from react-dom/client');
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
