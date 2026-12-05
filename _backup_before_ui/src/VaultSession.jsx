import { createContext, useContext, useState } from 'react'

// The vault key, shared by the Vault and "Get help" pages.
// Memory only: it disappears when the app locks back to the calculator
// (this provider sits inside the unlocked part of App).
const VaultSessionContext = createContext({ key: null, setKey: () => {} })

export function VaultSessionProvider({ children }) {
  const [key, setKey] = useState(null)
  return <VaultSessionContext.Provider value={{ key, setKey }}>{children}</VaultSessionContext.Provider>
}

export const useVaultSession = () => useContext(VaultSessionContext)
