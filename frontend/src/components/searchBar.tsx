import { useState } from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox"
import { InputGroupAddon } from "@/components/ui/input-group"
import type { Permit} from "@/types/permit"

import { searchPermits } from "@/api/permitAPI"

export function PermitSearch({ onSelect, onSearch }: { onSelect: (permit: Permit) => void, onSearch: (view: "Home" | "Permit" | "NOTAM") => void }) {
  const [q, setQ] = useState<string>("")
  const [searchBy, setsearchBy] = useState<string>("Application Number")

  const ready = q.trim().length >= 2

  const search = useQuery({
    queryKey: [q],
    queryFn: () => searchPermits(q),
    enabled: ready, //?
    placeholderData: keepPreviousData 
  })

  return (
    <>

    <Combobox
      items={search.data ?? []}
      filter={null} 
      inputValue={q}
      onInputValueChange={setQ}
      autoHighlight
    
    >
     
      <ComboboxInput placeholder="CAAS/AP1/2026/1760" showTrigger={false} className="w-48">
      <InputGroupAddon align="inline-end">
          <SearchIcon />
        </InputGroupAddon>
      </ComboboxInput>

      <ComboboxContent>
        <ComboboxEmpty>
          {search.isFetching ? "Searching..." : "No permits found."}  
        </ComboboxEmpty>
        
        <ComboboxList>
          {(permitData) => (
            <ComboboxItem key={permitData.id} onClick={() => {onSelect(permitData); onSearch("Home")} }>
              {permitData.applicationNum}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
    </>
  )

}