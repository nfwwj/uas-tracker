import { useState, useEffect } from 'react'
import { getPermits, getTotalNumPermits } from '../../api/permitAPI'
import { type Permit} from '../../types/permit'
import { Ghost, TriangleExclamationPoint } from 'lucide-react'
import {
  useQuery,
  useMutation,
  useQueryClient,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'

import { AddPermitDialog } from '../addPermit'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
  ItemMedia
} from "@/components/ui/item"
import { cn } from "cn"
import { ChevronRightIcon, ExternalLinkIcon, Inbox } from "lucide-react"
import { Card, CardAction, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty"

import { Spinner } from "@/components/ui/spinner"

export function DisplayPermits({ onSelect, selectedId }: {onSelect: (permit: Permit) => void, selectedId: number | null}){
  const { data: permits = [], error, isPending } = useQuery({
    queryKey: ["permits"],
    queryFn: getPermits,
  })

  const { data: total } = useQuery({
    queryKey: ["permits", "count"],
    queryFn: getTotalNumPermits,
  })

  if (isPending){
    return (
      <>
       <div className='flex flex-1 min-h-(--column-h) max-h-(--column-h)'>
    <Card className='flex-1 max-w-none!'>
      <Empty>
        <EmptyHeader>
          {/* <EmptyMedia><Ghost className='size-40 opacity-50'></Ghost></EmptyMedia> */}
          <Spinner></Spinner>
          <EmptyTitle>Loading permits...</EmptyTitle>
        </EmptyHeader>
      </Empty>
    </Card>
    </div>
      </>
     
  )
  } 
  if (error){
      return (
      <>
       <div className='flex flex-1 min-h-(--column-h) max-h-(--column-h)'>
    <Card className='flex-1 max-w-none!'>
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon" className="size-10">
            <TriangleExclamationPoint className='size-5'></TriangleExclamationPoint>
            </EmptyMedia>
          <EmptyTitle>Something went wrong.</EmptyTitle>
          <EmptyDescription>{String(error)}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </Card>
    </div>
      </>  
  )
  }
 
  if (!permits || permits.length == 0){
    return (
      <>
       {/* nothing selected: fill the row; a permit selected: shrink to the normal 16rem permit column */}
       <div className={selectedId ? "permit-column" : "flex flex-1"}>
    <Card className="min-h-(--column-h) max-h-(--column-h) flex-1 max-w-none! animate-enter">
      <Empty>
        <EmptyHeader>
          <EmptyMedia><Ghost className='size-40 opacity-50'></Ghost></EmptyMedia>
          <EmptyTitle>No outstanding permits to show.</EmptyTitle>
          <EmptyDescription>Be the first to add one!</EmptyDescription>
          <AddPermitDialog />
        </EmptyHeader>
      </Empty>
    </Card>
    </div>
      </>  
  )
  }

  return(
   <>
   <div className="permit-column">
      {permits.map((permit, i)=>(
        <div key={permit.id} className="animate-enter" style={{ animationDelay: `${i * 100}ms` }}>
          <PermitCard permit={permit} onSelect={onSelect} selected={permit.id === selectedId}/>
        </div>
      ))}
       <p className='text-sm text-muted-foreground animate-enter' style={{animationDelay:`${permits.length * 400}ms` }}>Dislaying {permits.length} of {total} permits</p>  
  </div>
  </>
  )
}

export function PermitCard({ permit, onSelect, selected }: { permit: Permit, onSelect: (permit: Permit) => void , selected: boolean | null}){

  const date = new Date(permit.activities[0].activityDateTime)
  const day = date.toLocaleDateString('en-GB', { day: '2-digit', timeZone: 'Asia/Singapore' })        // "19"
  const month = date.toLocaleDateString('en-GB', { month: 'short', timeZone: 'Asia/Singapore' })      // "Nov"

  
  return(
    <Item
      variant="outline"
      size="default"
      render={<button type="button" />}
      onClick={() => onSelect(permit)}
      className={cn(
        'cursor-pointer hover:bg-muted min-h-28',
        selected && ("bg-white text-black hover:bg-white")
      )}    
    >
      <div className='items-enter'>
        <ItemMedia className="w-10 flex-col gap-0">
            <span className="text-3xl font-bold leading-none">{day}</span>
            <span className="text-md font-semibold uppercase">{month}</span>
      </ItemMedia>
      </div>
      
      <ItemContent>
        <ItemTitle className="font-mono">{permit.applicationNum}</ItemTitle>
        <ItemDescription>{permit._count.activities} pending</ItemDescription>
      </ItemContent>
      <ItemActions>
        
        <ChevronRightIcon className="size-4" />
      </ItemActions>
    </Item>
  )
}


