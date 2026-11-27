import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  type ColumnDef,
  type OnChangeFn,
  type RowSelectionState,
  flexRender,
  rowSelectionFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table"
import { cn } from "cn"
import { getActivities } from "../api/activityAPI"
import type { Activity } from "../types/activity"
import { NotamInput } from "./activityTable"   // reuse the existing take-NOTAM form
import { Card, CardAction, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Kind = "expired" | "covered" | "soon" | "pending"

const DAY = 86_400_000
// Calendar date in Singapore, "YYYY-MM-DD", so UTC never shifts an activity to the wrong day
const sgDate = (d: string | Date) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Singapore" })

// expired = started without a NOTAM; same rule as the backend (activityDateTime < now)
export function getStatus(a: Activity, now = new Date()): { kind: Kind; label: string } {
  if (a.status === "Y") return { kind: "covered", label: "Covered" }
  if (new Date(a.activityDateTime) < now) return { kind: "expired", label: "Expired · no NOTAM" }
  const days = Math.round((Date.parse(sgDate(a.activityDateTime)) - Date.parse(sgDate(now))) / DAY)
  const label = days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`
  return { kind: days <= 2 ? "soon" : "pending", label }
}

// v9: features are registered up front (core row model is built in)
const features = tableFeatures({ rowSelectionFeature })

const columns: ColumnDef<typeof features, Activity>[] = [
  {
    id: "select",
    header: "",
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        disabled={!row.getCanSelect()}
        onCheckedChange={(v) => row.toggleSelected(!!v)}
        aria-label={`Select ${row.original.activityDate}`}
      />
    ),
  },
  {
    id: "date",
    header: "Date",
    // activityDate is already formatted as on the permit, ranges included
    cell: ({ row }) => <span className="font-medium">{row.original.activityDate}</span>,
  },
  {
    id: "time",
    header: "Time",
    cell: ({ row }) => <span className="font-mono text-[13px]">{row.original.activityTime}</span>,
  },
]

interface Props {
  data: Activity[]
  rowSelection: RowSelectionState
  onRowSelectionChange: OnChangeFn<RowSelectionState>
}

export function ActivitiesTable({ data, rowSelection, onRowSelectionChange }: Props) {
  const table = useTable({
    features,
    columns,
    data,
    getRowId: (a) => String(a.id), // selection keys = activity ids, ready to send to the API
    enableRowSelection: (row) => {
      const k = getStatus(row.original).kind
      return k === "soon" || k === "pending" // covered and expired rows can't be ticked
    },
    onRowSelectionChange,
    state: { rowSelection },
  })

  // Dynamic header count: activities that can still take a NOTAM
  const pending = data.filter((a) => ["soon", "pending"].includes(getStatus(a).kind)).length

  return (
    // Fixed height + overflow-hidden: the card never grows; rows scroll inside it.
    // flex-1 max-w-none!: fill .activity-table (Card has a built-in max-w-md).
    // [&_[data-slot=table-container]]:* style Table's inner wrapper (table.tsx): fill the leftover height and
    // scroll vertically, never sideways; drop its own ring/radius inside the card, keep a top border.
    <Card className="h-[480px] flex-1 max-w-none! gap-0 overflow-hidden py-0 [&_[data-slot=table-container]]:min-h-0 [&_[data-slot=table-container]]:flex-1 [&_[data-slot=table-container]]:overflow-x-hidden [&_[data-slot=table-container]]:rounded-none [&_[data-slot=table-container]]:ring-0 [&_[data-slot=table-container]]:border-t">
      <CardHeader className="py-4">
        <CardTitle>Activities</CardTitle>
        <CardAction className="text-sm text-muted-foreground">
          {pending} pending
        </CardAction>
      </CardHeader>

      <Table>
        {/* border-collapse drops the header's bottom border when sticky; the inset shadow redraws it */}
        <TableHeader className="sticky top-0 z-10 bg-card [&_th]:shadow-[inset_0_-1px_0_var(--border)]">
          {table.getHeaderGroups().map((hg) => (
            <TableRow key={hg.id} className="hover:bg-transparent">
              {hg.headers.map((h) => (
                <TableHead key={h.id} className="whitespace-normal first:pl-6 last:pr-6">
                  {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
                className={cn(getStatus(row.original).kind === "expired" && " text-red-300")}
              >
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id} className="whitespace-normal first:pl-6 last:pr-6">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                No activities.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  )
}

// Same props as ShowActivityTable (activityTable.tsx): fetches, owns the selection, renders the take-NOTAM form
export default function ShowActivityTable2({ permitId }: { permitId: number }) {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const activitiesQuery = useQuery({
    queryKey: ["activities", permitId],
    queryFn: () => getActivities(permitId),
  })

  if (activitiesQuery.isPending) return
  if (activitiesQuery.error) return <p>({String(activitiesQuery.error)})</p>

  const selected = Object.keys(rowSelection).map(Number)

  return (
    <>
      <ActivitiesTable data={activitiesQuery.data} rowSelection={rowSelection} onRowSelectionChange={setRowSelection} />
      {activitiesQuery.data.length > 0 && (
        <NotamInput
          selected={selected}
          permitId={permitId}
          onTaken={() => setRowSelection({})}
          dataLength={activitiesQuery.data.length}
        />
      )}
    </>
  )
}
