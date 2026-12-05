import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"


import { Ghost } from "lucide-react"

import { useEffect, useState , Fragment} from 'react'

import DetailsCard from './home/detailsCard'
import { DisplayPermits } from './home/DisplayPermits'
import { type Permit } from '../types/permit'


import ShowActivityTable from './home/activityTable'
import { Toaster } from "@/components/ui/toast"

import { ThemeProvider } from "@/components/theme-provider"

import { useQuery } from "@tanstack/react-query"
import { getPermits } from "@/api/permitAPI"
import ShowPreviousMrefs from "./home/previousNotams"



import { StatsStrip } from './home/permitSummary'

export function Home({selectedPermit, onSelect}: {selectedPermit: Permit | null, onSelect: (permit: Permit | null) => void}){
    // const [selectedPermit, setSelectedPermit] = useState<Permit | null>(null)
    const { data: permits } = useQuery({ queryKey: ["permits"], queryFn: getPermits })   // same key as DisplayPermits

    return(
        <>
        <main className="main-layout">
            <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
                <Toaster timeout={3500} />

                <DisplayPermits onSelect={onSelect} selectedId={selectedPermit?.id ?? null} />

                {!selectedPermit && permits && permits.length > 0 && (
                    <NoneSelected />
                )}

                {selectedPermit && (
                    <div className="details-column">
                        <Fragment key={selectedPermit.id}>
                            <DetailsCard permit={selectedPermit} onDelete={onSelect}/>
                            <ShowPreviousMrefs  permitId={selectedPermit.id} />
                        </Fragment>
                    </div>
                )}

                {selectedPermit && (
                    <div className='activity-table'>
                    <ShowActivityTable key= {selectedPermit.id } permitId={selectedPermit.id}></ShowActivityTable>
                    </div>
                )}

            </ThemeProvider>
        </main>

        </>
        )
}

function NoneSelected(){
    return(
        <>
            <div className='flex flex-1 min-h-(--column-h) max-h-(--column-h)'>
            <Card className='flex-1 max-w-none! animate-enter' style={{ animationDelay: `500ms` }}>
            <Empty>
               <EmptyHeader>
                    <EmptyMedia><Ghost className='size-40 opacity-50'></Ghost></EmptyMedia>
                    <EmptyTitle>No permit selected.</EmptyTitle>
                    <EmptyDescription>Select a permit to view.</EmptyDescription>
                </EmptyHeader>
            </Empty>
            </Card>
            </div>
            </>   

    )
}