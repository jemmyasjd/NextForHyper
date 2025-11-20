'use client'
import { getServerSession } from "next-auth"
import { authOptions } from "../api/auth/[...nextauth]/route"
import { redirect } from "next/navigation"
import { useSession } from "next-auth/react"

export default function DashboardPage() {
  // const session = await getServerSession(authOptions)
  const { data: session, status } = useSession();
  if (status === "loading") {
    return <p>Loading...</p>;
  }

  if (!session) redirect("/auth/signin")

  return (
    <div className="p-4 dashboard-container" >
      <h1 className="text-xl">Welcome {session.user.email}</h1>
      <p>Your role: {session.user.role}</p>
    </div>
  )
}
