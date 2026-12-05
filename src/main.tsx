import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserTicker } from './infra/browserTicker'
import { createLocalStorageStore } from './infra/localStorageStore'
import { createSystemClock } from './infra/systemClock'
import { App } from './ui/App'
import './ui/tokens.css'

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

const store = createLocalStorageStore(() => window.localStorage)
const clock = createSystemClock()
const ticker = createBrowserTicker()

createRoot(root).render(
  <StrictMode>
    <App store={store} clock={clock} ticker={ticker} />
  </StrictMode>,
)
