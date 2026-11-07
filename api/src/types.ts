import type { Session, User } from "better-auth/types"

export type BaseVariables = {
  userId: string,
  userEmail: string,
  user: User | null,
  session: Session | null

}