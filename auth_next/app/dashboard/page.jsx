'use client'
import { useSession, signOut } from "next-auth/react"

export default function Dashboard() {
  const { data: session } = useSession()

  if (!session) return null;
  alert("rewef")

  return (
    <div className="p-4">
      <h1 className="text-2xl mb-2">Dashboard</h1>
      <p>Email: {session.user.email}</p>
      <p>Role: {session.user.role}</p>
      <button className="mt-4 bg-red-500 text-white px-4 py-2" onClick={() => signOut()}>Logout</button>
    </div>
  )
}
