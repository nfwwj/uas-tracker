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

import axios from "axios"

import type { Permit } from "@/types/permit"

export function AllPermits({onSelect}:{onSelect: (permit: Permit | null) => void}){
    const [currentPage, setcurrentPage] = useState<number>(1)

    const queryClient = useQueryClient()

    const permitsQuery = useQuery({
        queryKey: ["permits", "all", currentPage],
        queryFn: () => getAllPermits(currentPage),
        placeholderData: keepPreviousData,
    })

  if (permitsQuery.isPending) return <Spinner></Spinner>

  if (permitsQuery.error) return <p>({String(permitsQuery.error)})</p>

  if (!permitsQuery){
    return
  }

  function handlePageChange(operator: string){
    if (operator == "next" ){
      currentPage < (permitsQuery.data?.total_pages ?? 1) ? setcurrentPage((prev)=>prev + 1) : setcurrentPage(currentPage)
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
          {permitsQuery.data.total} permits
        </CardAction>
      </CardHeader>

    <div className=" flex min-h-0 flex-1 flex-col rounded-xl">
    
    {permitsQuery.data.total == 0 ? (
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
        
            <TableHead>Application Number</TableHead>
            <TableHead>Next Activity</TableHead>
            <TableHead>Number of activities left</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody className="text-lg">

          {permitsQuery.data.data.map((permit, i)=>{

            const next = formatDate(permit.activities[0]?.activityDateTime)
  
            const left = permit._count.activities

            let status
            if (!next){
              status = "Completed"
            }
            else{
              status = "Pending"
            }
  
            return(
                <TableRow key={permit.id} onClick={() => {onSelect(permit)}} className="animate-enter h-[calc((var(--column-h)-10rem)/5)]" style={{ animationDelay: `${i * 100}ms` }}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span>{permit.applicationNum}</span>
                        <span className="text-xs text-muted-foreground">{permit.permitNo}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono">{next ? next : "-"}</TableCell>
                    <TableCell>{next ? left : "-"}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={status === "Pending" ? "bg-yellow-400/15! text-yellow-400!" : ""}>{status}</Badge>
                    </TableCell>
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

        <span>Page {currentPage} of {permitsQuery.data.total_pages}</span>

        <Button variant="ghost" className="cursor-pointer"
          disabled={currentPage >= permitsQuery.data.total_pages} onClick={() => handlePageChange("next")}>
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

