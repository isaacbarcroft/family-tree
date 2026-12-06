"use client"
import { ReactNode, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "./AuthProvider"

export default function ProtectedRoute({ children, returnTo }: { children: ReactNode; returnTo?: string }) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (loading || user) return
    if (returnTo) return router.replace(`/login?next=${encodeURIComponent(returnTo)}`)
    router.push("/login")
  }, [user, loading, router, returnTo])

  if (loading || !user)
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-gray-400 text-lg">Loading...</p>
      </div>
    )
  return <>{children}</>
}
