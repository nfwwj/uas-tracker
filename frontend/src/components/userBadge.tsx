import { LogOut } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item"
import { useAuthStore } from "@/store/authStore"
import { useMutation } from "@tanstack/react-query"
import { logoutUser } from "@/api/authAPI"
import { toast } from "@/components/ui/toast"

import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"

export function UserBadge() {
  const user = useAuthStore((state) => state.user)


  const mutation = useMutation({
    mutationFn: logoutUser,
    onSettled: () => {
    useAuthStore.getState().setUser(null)
  },

  })

  function handleLogout(){
    mutation.mutate()
  }

  if (!user) return null
  
  return (
    // w-fit replaces Item's w-full; min-w-0 removes Item's min-w-3xs (16rem floor), so it sizes to its contents
    // <Item variant="outline" size="sm" className="fixed bottom-4 right-4 w-fit min-w-0">
    //   <ItemMedia>
    //     <Avatar>
    //       <AvatarFallback></AvatarFallback>
    //     </Avatar>
    //   </ItemMedia>

    //   <ItemContent>
        
    //     <ItemTitle>{user.username} <span className="">(ID: {user.userId})</span></ItemTitle>
    //     <ItemDescription>Best SQN lololol</ItemDescription>
    //   </ItemContent>

    //   <ItemActions>
    //     {/* logout logic later */}
    //     <Button variant="ghost" size="icon" aria-label="Log out" className="cursor-pointer" onClick={handleLogout}>
    //       <LogOut />
    //     </Button>
    //   </ItemActions>
    // </Item>
   <Popover>
  <PopoverTrigger
    render={<Item variant="outline" className="w-fit! min-w-0! py-0.5! cursor-pointer" />}
  >
    <div className="flex flex-row items-center gap-2">
      <ItemMedia>
      <Avatar size="sm"></Avatar>
    </ItemMedia>
    <ItemContent>
      {/* <span>(ID: {user.userId})</span> */}
      <ItemTitle>{user.username}</ItemTitle>
    </ItemContent>
    </div>
    
  </PopoverTrigger>

  <PopoverContent className="w-fit">
    <Button variant="ghost" size="sm" className="cursor-pointer" onClick={handleLogout}><LogOut /> Log out</Button>
  </PopoverContent>
</Popover>
  )
}
