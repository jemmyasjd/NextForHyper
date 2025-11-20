"use client"
import { signIn } from "next-auth/react"
import { useState } from "react"
import { useRouter } from "next/navigation"

export default function SignInPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const router = useRouter()

  const handleLogin = async e => {
    e.preventDefault()
    if (!email || !password) return setError("Email and password required")
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    })
    if (res.ok) router.push("/dashboard")
    else setError("Invalid credentials")
  }

  return (
    <div className="min-h-screen flex items-center justify-center signin-containe">
      <form onSubmit={handleLogin} className="flex flex-col gap-3 w-80 signin-form">
        <input
          type="email"
          placeholder="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="p-2 border"
        />
        <input
          type="password"
          placeholder="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="p-2 border"
        />
        <button type="submit" className="bg-blue-500 text-white p-2">
          Sign In
        </button>
        {error && <p className="text-red-500">{error}</p>}
      </form>
    </div>
  )
}
