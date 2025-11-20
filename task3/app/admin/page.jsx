'use client'

import { useState } from 'react'
import { revalidate } from './Revalidate'

export default function AdminPage() {
  const [loading, setLoading] = useState(false)

  const handleClick = async () => {
    setLoading(true)
    await revalidate()
    setLoading(false)
  }

  return (
    <button
      onClick={handleClick}
      className="bg-blue-600 text-white px-4 py-2 rounded"
    >
      {loading ? 'Revalidating...' : 'Revalidate'}
    </button>
  )
}
