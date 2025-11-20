'use client'

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function Verify(){
    const router = useRouter()

    useEffect(() => {
        router.refresh();
    },[])

    return (
        <main>
            verify
        </main>
    )
}