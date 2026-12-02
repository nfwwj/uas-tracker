import { useEffect, useState, useRef } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getActivities, takeNotam } from "../../api/activityAPI"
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

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
 import {CircleCheck} from "lucide-react"
import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldError
} from "@/components/ui/field"

import { Card, CardAction, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

import axios from "axios"

function showToast(title: string, description: string, type: string) {
  toast.add({ title, description, type: type })
}

export default function ShowActivityTable({ permitId }: { permitId: number }){
  const queryClient = useQueryClient()

  const activitiesQuery = useQuery({
    queryKey: ["activities", permitId],
    queryFn: () => getActivities(permitId),
  })
  const [selectedIds, setSelectedIds] = useState<number[]>([])

  // useEffect(()=>{
  //   setSelectedIds([])
  // }, [permitId])

  function toggleRow(activityId: number) {
    setSelectedIds((prev) => {
    if (prev.includes(activityId)) {        
      return prev.filter((id) => id !== activityId)
    } else {
      return [...prev, activityId]
    }
  })
}

  if (activitiesQuery.isPending) return
  if (activitiesQuery.error) return <p>({String(activitiesQuery.error)})</p>

  const pending = activitiesQuery.data.filter((a) => new Date(a.activityDateTime) >= new Date()).length

  return (
    <>
    <Card className="min-h-(--column-h) max-h-(--column-h) flex-1  animate-enter max-w-none gap-0 overflow-hidden py-0 [&_[data-slot=table-container]]:min-h-0 [&_[data-slot=table-container]]:flex-1 [&_[data-slot=table-container]]:overflow-x-hidden [&_[data-slot=table-container]]:rounded-none [&_[data-slot=table-container]]:ring-0 [&_[data-slot=table-container]]:border-t" style={{ animationDelay: "100ms" }}>
      <CardHeader className="py-4">
        <CardAction className="text-sm text-muted-foreground">
          {pending} pending
        </CardAction>
      </CardHeader>

    <div className=" flex min-h-0 flex-1 flex-col rounded-xl" style={{ animationDelay: "150ms" }}>
      
    {activitiesQuery.data.length === 0 ? (
      <>
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon" className="size-10">
            <CircleCheck className="size-5"></CircleCheck>
          </EmptyMedia>
          <EmptyTitle>NOTAM has been taken for all activities.</EmptyTitle>
          <EmptyDescription>No more activities found.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>

        </EmptyContent>
      </Empty>
      </>
    ) : (
    <Table>
      <TableHeader className="sticky top-0 z-10 bg-card [&_th]:shadow-[inset_0_-1px_0_var(--border)]">
        <TableRow className="cursor-default select-none hover:bg-transparent">
          <TableHead className="w-10 text-xl text-left"></TableHead>

          <TableHead>Activity Date</TableHead>
          <TableHead>Time</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody className="cursor-pointer select-none">
          {activitiesQuery.data.map((activity) => {
          const selected = selectedIds.includes(activity.id)
          const expired = new Date(activity.activityDateTime) < new Date()

          return (
            <TableRow
            key={activity.id} //need this key?
            className={cn(selected ? "bg-white text-black hover:bg-white" : expired && "bg-red-500/5")}
            onClick={() => toggleRow(activity.id)}>

              <TableCell>           
                <Checkbox             
                checked={selected}/>
              </TableCell>
              
              <TableCell className={cn("text-xl", expired && (" text-red-300"))}>{activity.activityDate}</TableCell>
              <TableCell className={cn("text-xl font-mono", expired && " text-red-300")}>{activity.activityTime}</TableCell>
              {/* <TableCell className="text-lg">{activity.id}</TableCell> */}
          </TableRow>
          )})}
          
      </TableBody>
    </Table>
    )}
    
    </div>
    </Card>
    
    <NotamInput selected={selectedIds} permitId={permitId} onTaken={() =>setSelectedIds([])} onClear={() => setSelectedIds([])} dataLength={activitiesQuery.data.length}></NotamInput>
    
    </>
  )
}

export function NotamInput({selected, permitId, onTaken, onClear, dataLength}: {selected: number[], permitId: number, onTaken: () => void, onClear: () => void, dataLength: number}){
  const queryClient = useQueryClient()
  const mrefRef = useRef<HTMLInputElement>(null)
  const takenByRef = useRef<HTMLInputElement>(null)
  const check1Ref = useRef<HTMLInputElement>(null)
  const check2Ref = useRef<HTMLInputElement>(null)
  const [resetKey, setresetKey] = useState<number>(0)


  const mutation = useMutation({
    mutationFn: takeNotam,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["permits"] })
      queryClient.invalidateQueries({ queryKey: ["activities", permitId] })
      queryClient.invalidateQueries({ queryKey: ["mref", permitId] })
      
      toast.add({
      title: "NOTAM created!",
      description: mrefRef.current?.value,
      type: "success"
    })
      if (mrefRef.current) mrefRef.current.value = ""
      if (takenByRef.current) takenByRef.current.value = ""
      
      setresetKey(prev => prev + 1)
      onTaken()
    },
    onError: (error) => toast.add({
      title: "Something went wrong",
      description: `Error ${error.response?.data.statusCode ?? "XXX"} (${error.response?.statusText ?? "Server error"}): ${error.response?.data.message ?? "Something went wrong."} `,
      type: "warning"
    })
  })

  function handleSubmit(){
    const mref = mrefRef.current?.value.trim() ?? ""
    const takenBy = takenByRef.current?.value.trim() ?? ""
    const checked1 = check1Ref.current?.checked ?? false
    const checked2 = check2Ref.current?.checked ?? false

    if (selected.length === 0 || !mref || !takenBy || !checked1 || !checked2) {
      toast.add({
      title: "Missing details!",
      description: `Select at least one activity, fill in Mref and Taken By, and check the boxes.`,
      type: "warning"
    })
      return
    }

    if (!/^M\d{9}$/.test(mref)) {
      toast.add({
      title: "Incorrect Mref format!",
      description: `Ensure Mref is typed correctly.`,
      type: "warning"
    })
      return
    }

    mutation.mutate({ ids: selected, mref, takenBy })
  }

  function clearSelection(){
    onClear()
  }

  
  return(
    <div className="notam-column relative">
     <Card className="animate-enter min-h-(--column-h) max-h-(--column-h) flex" style={{ animationDelay: "150ms" }}>
         <CardContent className="notam-form flex-1">
    
          {dataLength == 0 ? (
            <>
             <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon" className="size-10">
                <CircleCheck className="size-5"></CircleCheck>
              </EmptyMedia>
              <EmptyTitle>NOTAM has been taken for all activities.</EmptyTitle>
              <EmptyDescription>No more activities found.</EmptyDescription>
            </EmptyHeader>
          </Empty>
          </>
          ):
                  
            ( 
            <>
            <Field>
                <FieldLabel htmlFor="mref">NOTAM Mref<span className="text-destructive">*</span></FieldLabel>
                <Input id="mref" type="text" placeholder="M202601234" ref={mrefRef} required/>           
                <FieldLabel htmlFor="takenby">Taken By<span className="text-destructive">*</span></FieldLabel>
                <Input id="takenby" type="text" placeholder="Model" ref={takenByRef} required />

            </Field>
            
            <div className="notam-check">
            <Field orientation="horizontal">
              <Checkbox id="check1" name="check1" key={resetKey} inputRef={check1Ref}/>
              <Label htmlFor="check1">The dates between two activities are not more than 7 days apart!</Label>
            </Field>

            <Field orientation="horizontal">
              <Checkbox id="check2" name="check2" key={resetKey} inputRef={check2Ref}/>
              <Label htmlFor="check2">No more than 3 DLY BTN, or more than the maximum number of activity records allowed, are being taken.</Label>
            </Field>

             </div>
            <div className="mt-auto flex flex-col gap-2">
            <p className='text-sm text-muted-foreground mt-auto'>Selected {selected.length} of {dataLength ?? "?"} record(s)</p>

             <Button type="button" onClick={handleSubmit} disabled={mutation.isPending} className="notam-submit">
              {mutation.isPending && <Spinner />}
              Submit
            </Button>
            <Button type="button" variant="outline" onClick={clearSelection}>Clear selection</Button>
          </div>
            </>
          )}
         </CardContent>
    </Card>
    </div>
  )
}


