import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { User } from "../models/user.model"
import { getURLFile } from "@/lib/get-url-file"

interface AvatarUserProps {
  user: User
}

export function AvatarUser({ user }: AvatarUserProps) {
  const getInitials = () => {
    const { name, familyName } = user
    if (!name) return "?"

    if (familyName) {
      return `${name[0]}${familyName[0]}`.toUpperCase()
    }

    return name.slice(0, 2).toUpperCase()
  }


  // if (user.avatar)
  // console.log("ASDA", getURLFile(user.avatar))

  return (
    <Avatar>
      {(user.avatar && user.avatar.url) ? (
        <AvatarImage src={getURLFile(user.avatar)} alt={user.name} />
      ) : null}
      <AvatarFallback
        className="text-white font-semibold"
        style={{ backgroundColor: user.color ?? "#666" }}
      >
        {getInitials()}
      </AvatarFallback>
    </Avatar>
  )
}
