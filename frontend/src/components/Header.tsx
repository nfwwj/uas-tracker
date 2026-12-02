import { Plane } from "lucide-react"
import { PermitSearch } from "./searchBar"
import { AddPermitDialog } from "./addPermit"
import { UserBadge } from "./home/userBadge"
import type { Permit } from "@/types/permit"

export function Header({onSelect} : {onSelect: (permit: Permit | null) => void}){
    return(
        <>
            <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-background px-6 py-3"> 
            
            <div className='flex items-center cursor-pointer'>
                <Plane className='h-5 w-5' />
                <span className="text-lg font-semibold">AirTrack</span>
            </div>
            
            <nav className="flex gap-2">
                <PermitSearch onSelect={onSelect} />
                <AddPermitDialog />
                <UserBadge />
        
            </nav>
        </header>
        </>
    )
}