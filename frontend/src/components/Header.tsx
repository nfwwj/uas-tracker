import { Plane } from "lucide-react"
import { PermitSearch } from "./searchBar"
import { AddPermitDialog } from "./addPermit"
import { UserBadge } from "./home/userBadge"
import type { Permit } from "@/types/permit"
import { Button } from "./ui/button"

export function Header({onSelect, onNavigate, view} : {onSelect: (permit: Permit | null) => void, onNavigate: (view: "Home" | "Permit")=>void, view: "Home" | "Permit"}){
    return(
        <>
            <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-background px-6 py-3"> 
            
            <div className='flex items-center cursor-pointer'>
                <Plane className='h-5 w-5' />
                <span className="text-lg font-semibold">AirTrack</span>
            </div>

             <div className="mr-auto ml-6 flex gap-2">
                     <Button variant={view === "Home" ? "secondary" : "ghost"} aria-current={view === "Home" ? "page" : undefined}
                    className="cursor-pointer" onClick={() => onNavigate("Home")}>Home</Button>
                    <Button variant={view === "Permit" ? "secondary" : "ghost"} aria-current={view === "Permit" ? "page" : undefined}
                    className="cursor-pointer" onClick={() => onNavigate("Permit")}>Permits</Button>
                </div>
            
            <nav className="flex gap-2">
            
                <PermitSearch onSelect={onSelect} onSearch={onNavigate}/>
                <AddPermitDialog />
                <UserBadge />
        
            </nav>
        </header>
        </>
    )
}