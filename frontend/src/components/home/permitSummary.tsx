import {
  Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle,
} from "@/components/ui/card"

import CountUp from '../ui/CountUp'

import { Progress } from "@/components/ui/progress"

import NumberFlow from '@number-flow/react'

import { useQuery } from "@tanstack/react-query"
import { getMonthSummary } from "../../api/permitAPI"

export function StatsStrip() {
    const { data, isPending } = useQuery({
    queryKey: ["permits", "summary"],
    queryFn: getMonthSummary,
  })

   if (isPending){
    return (
    <div className="flex items-center gap-2 text-muted-foreground">
      <span>Generating summary...</span>
    </div>
  )
  }

  if (!data){
    return
  }

   const months = [
    { label: "This month", summary: data?.current },
    { label: "Next month", summary: data?.next },
  ]

  return (
    <>
   
     <div className="flex flex-[6] gap-3">
      {months.map(({ label, summary }) => {
        const data = summary.data[0]

        const left = data.pending - data.expired
        const takeable = data.total - data.expired
        const coveredPct = takeable === 0 ? 0 : Math.round(data.completed / takeable * 100)
 
        return (
          <Card key={summary.month} className="flex-1 max-w-none! min-w-auto! whitespace-nowrap">
            <CardHeader>
              <CardTitle className="text-2xl">{summary.month} {summary.year}</CardTitle>
            <CardDescription>{data.permits} {data.permits === 1 ? "Permit" : "Permits"} · {data.total} Activities</CardDescription>
           
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
            
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-semibold font-mono">
                  <CountUp
                    from={0}
                    to={left}
                    mode="roll"
                    easing="easeOut"
                    duration={3.5}
                    trigger="load"
                  />
                </span>
                <span className="text-muted-foreground">{left == 1 ? "activity" : "activities"} remaining</span>
                 {data.expired > 0 && (
                   <span className="ml-auto rounded-sm bg-destructive/10 px-2 py-0.5 text-xs text-destructive/80">{data.expired} expired</span>
                    )}
              </div>
              <Progress value={coveredPct} className="[&_[data-slot=progress-indicator]]:bg-yellow-400"/>
 
            </CardContent>
          </Card>
        )
      })}
      </div>

      <div className="flex flex-[2]">
        <Card className="flex-1 max-w-none! min-w-auto! whitespace-nowrap">
        <CardHeader>
          <CardTitle className="text-2xl">NOTAMs taken</CardTitle>
          <CardDescription>{data.current.month} {data.current.year}</CardDescription>
        </CardHeader>
        <CardContent className=" flex items-baseline gap-2">
          <span className="text-5xl font-semibold font-mono">
            <CountUp
              from={0}
              to= {data.current.data[0].notams}
              mode="roll"
              easing="easeOut"
              duration={3.5}
              trigger="load"
            />
            </span>
           <span className="text-muted-foreground">this month</span>
        </CardContent>
      </Card>
      </div>

        <div className="flex flex-[2]">
        <Card className="flex-1  max-w-none! ring-yellow-400/50 min-w-auto! whitespace-nowrap">
        <CardHeader>
          <CardTitle className="text-2xl">Starting within 72hrs</CardTitle>
          <CardDescription>{data.current.month} {data.current.year}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-semibold font-mono">
               <CountUp
              from={0}
              to={data.current.data[0].dueSoon}
              mode="roll"
              easing="easeOut"
              duration={3.5}
              trigger="load"
            />
              
              </span>
            <span className="text-muted-foreground">{data.current.data[0].dueSoon === 1 ? "activity requires" : "activities require"} NOTAM</span>
          </div>
          
        </CardContent>
      </Card>
      </div>

    </>
  )
}