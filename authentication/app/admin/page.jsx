import { getServerSession } from "next-auth"
import { authOptions } from "../api/auth/[...nextauth]/route"
import { redirect } from "next/navigation"

export default async function AdminPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/auth/signin")
  if (session.user.role !== "admin") redirect("/dashboard")

  return (
    <div className="p-4 admin-container" >
      <h1 className="text-xl">Admin Panel</h1>
    </div>
  )
}
