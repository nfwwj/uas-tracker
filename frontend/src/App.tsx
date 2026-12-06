import { useEffect, useState} from 'react'

import { type Permit } from './types/permit'

import { Home } from './components/Home'

import { Toaster } from "@/components/ui/toast"

import { ThemeProvider } from "@/components/theme-provider"

import { useAuthStore } from './store/authStore'
import { Spinner } from './components/ui/spinner'

import { AllNOTAMs } from './components/allNOTAMs'
import {getMe} from "./api/authAPI"
import {LoginPage} from './components/home/loginPage'

import { Header } from './components/Header'

import { AllPermits } from './components/allPermits'
import { StatsStrip } from './components/home/permitSummary'

export default function App() {
  const user = useAuthStore((state) => state.user)
  const checked = useAuthStore((state) => state.checked)
  const [selectedPermit, setSelectedPermit] = useState<Permit | null>(null)
  const [view, setView] = useState<'Home' | "Permit" | "NOTAM">('Home')

  function selectPermit(permit: Permit | null) {
    setSelectedPermit(permit)
    setView("Home")         
}

  useEffect(() => {
  getMe()
    .then((currentUser) => useAuthStore.getState().setUser(currentUser)) 
    .catch(() => useAuthStore.getState().setUser(null))                    // server unreachable
}, [])

  if (!checked) return <Spinner />

  if (!user){
    return(
      <>
      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
          <Toaster timeout={3500} />
        <LoginPage />        
        </ThemeProvider>
      </>
    )
  }
   
  return(
    <>
    <Header onSelect={selectPermit} onNavigate={setView} view={view}></Header>
     <div className='stats-column'>
            <StatsStrip></StatsStrip>
    </div>
    {view == "Home" && <Home selectedPermit={selectedPermit} onSelect={setSelectedPermit}></Home>}
    {view == "Permit" && <AllPermits onSelect={selectPermit}></AllPermits>}
    {view == "NOTAM" && <AllNOTAMs onSelect={selectPermit}></AllNOTAMs>}
    </>
  )
}
