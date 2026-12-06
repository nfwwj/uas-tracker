import { useEffect, useState, useRef,  } from "react"
import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query"

import { cn } from "cn"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import GlitchText from '@/components/ui/GlitchText';

import { Ghost, ChevronLeft, ChevronRight } from "lucide-react"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

import { getAllPermits } from "@/api/permitAPI"

import { Badge } from "@/components/ui/badge"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
 import {CircleCheck} from "lucide-react"
import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldError
} from "@/components/ui/field"

import { Card, CardAction, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card"

import { getActivities, getAllNOTAMs } from "@/api/activityAPI"

import axios from "axios"

import type { Permit } from "@/types/permit"

export function AllNOTAMs({onSelect}:{onSelect: (permit: Permit | null) => void}){
    const [currentPage, setcurrentPage] = useState<number>(1)

    const queryClient = useQueryClient()

    const notamQuery = useQuery({
        queryKey: ["notams", "all", currentPage],
        queryFn: () => getAllNOTAMs(currentPage),
        placeholderData: keepPreviousData,
    })

  if (notamQuery.isPending) return <Spinner></Spinner>

  if (notamQuery.error) return <p>({String(notamQuery.error)})</p>

  if (!notamQuery){
    return
  }

  function handlePageChange(operator: string){
    if (operator == "next" ){
      currentPage < (notamQuery.data?.total_pages ?? 1) ? setcurrentPage((prev)=>prev + 1) : setcurrentPage(currentPage)
    }
    else if (operator == "prev"){
      currentPage > 1 ? setcurrentPage((prev)=>prev - 1) : setcurrentPage(1)
    }
  }



  return (
    <>
    <main className="main-layout">
    <Card className="min-h-(--column-h) max-h-(--column-h) flex-1 animate-enter max-w-none gap-0 overflow-hidden py-0 [&_[data-slot=table-container]]:min-h-0 [&_[data-slot=table-container]]:flex-1 [&_[data-slot=table-container]]:overflow-x-hidden [&_[data-slot=table-container]]:rounded-none [&_[data-slot=table-container]]:ring-0 [&_[data-slot=table-container]]:border-t" style={{ animationDelay: "100ms" }}>
      <CardHeader className="py-4">
        <CardAction className="text-sm text-muted-foreground">
          {notamQuery.data.total} NOTAMs
        </CardAction>
      </CardHeader>

    <div className=" flex min-h-0 flex-1 flex-col rounded-xl">
    
    {notamQuery.data.total == 0 ? (
          <Empty>
            <EmptyHeader>
        
              <EmptyMedia><Ghost className='size-40 opacity-50'>
                </Ghost>
              </EmptyMedia>
            
              <EmptyTitle>Hmm... Nothing to show here.</EmptyTitle>
              <EmptyDescription>Be the first to add one!</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>

            </EmptyContent>
          </Empty>
    ) : (
        <Table>
        <TableHeader className="sticky top-0 z-10 bg-card [&_th]:shadow-[inset_0_-1px_0_var(--border)]">
          <TableRow className="cursor-default select-none hover:bg-transparent">
        
            <TableHead>Mref</TableHead>
            <TableHead>Taken By</TableHead>
             <TableHead>NOTAM Start</TableHead>

          </TableRow>
        </TableHeader>

        <TableBody className="text-lg">

          {notamQuery.data.data.map((notam, i)=>{
            // const activityQuery = useQuery({
            //     queryKey: ["activity", notam.mref],
            //     queryFn: () => getActivities(notam.permitId, notam.mref),             
            // })
        
            return(
              <TableRow key={notam.mref} onClick={() => onSelect(notam.permit)} className="animate-enter h-[calc((var(--column-h)-10rem)/5)]" style={{ animationDelay: `${i * 100}ms` }}>                    <TableCell>
                   
                        <span>{notam.mref}</span>
                
                    </TableCell>
                     <TableCell>{notam.takenBy.toLowerCase().trim() == "model" ?  
                                        <GlitchText
                                            mode="slices"
                                            trigger="always"
                                            speed={0.5}
                                            intensity={0.2}
                                            burstDuration={0.3}
                                            offset={3}
                                            skew={2}
                                            flicker={false}
                                            fontWeight={600}
                                            enableShadows
                                            shadowColors={["#ff0000","#00ffff"]}
                                            fontSize="inherit"
                                            className='custom-class'
                                          >
                                            {notam.takenBy}
                                          </GlitchText>
                                       : notam.takenBy}</TableCell>    

                    <TableCell className="font-mono">{formatDate(notam.activityDateTime)}</TableCell>

                    <TableCell className="text-right">
                      <Button variant="ghost">
                        <ChevronRight className="opacity-50"></ChevronRight>
                      </Button>
                    </TableCell>
                </TableRow>
            )
          })}
            
        </TableBody>
      </Table>
    )
    }
    </div>

   <CardFooter className="text-muted-foreground justify-between">

      <div className="flex items-center ml-auto -mr-2.5">
        <Button variant="ghost" className="cursor-pointer"
          disabled={currentPage <= 1} onClick={() => handlePageChange("prev")}>
          <ChevronLeft />
        </Button>

        <span>Page {currentPage} of {notamQuery.data.total_pages}</span>

        <Button variant="ghost" className="cursor-pointer"
          disabled={currentPage >= notamQuery.data.total_pages} onClick={() => handlePageChange("next")}>
          <ChevronRight />
        </Button>
      </div>
      
  </CardFooter>
    </Card>
    </main>
    </>
  )
}


function formatDate(value: string) {
  if (!value){
    return null
  }
    let date = new Date(value);
    const day = date.toLocaleString('default', { day: '2-digit' });
    const month = date.toLocaleString('default', { month: 'short' });
    const year = date.toLocaleString('default', { year: 'numeric' });
    return day + ' ' + month + ' ' + year;
}

