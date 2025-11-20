'use client'

import { useEffect, useState } from "react"
import AdminNav from "../AdminNav"
import UserNav from "../UserNav"
import LogNav from "../LogoutNav"

export default function NavWrapper() {
  const [role, setRole] = useState(null)


  useEffect(() => {
    const cookie = document.cookie
      .split('; ')
      .find(row => row.startsWith('role='))
    const value = cookie?.split('=')[1]
    setRole(value)
  }, [])

  console.log(role)

  return role === "admin" ? <AdminNav /> : role === "user" ? <UserNav /> : <LogNav/>
}
