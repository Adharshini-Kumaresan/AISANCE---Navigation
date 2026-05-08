"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  if (loading) {
    return (
      <div style={{ minHeight:"100vh", background:"var(--bg)", display:"flex",
        alignItems:"center", justifyContent:"center", flexDirection:"column", gap:16 }}>
        <div style={{ width:60, height:60, border:"3px solid var(--ink)",
          borderRadius:"50%", borderTopColor:"var(--lime)",
          animation:"spin 0.8s linear infinite" }}/>
        <p style={{ fontFamily:"var(--font-mono)", fontSize:"0.72rem",
          fontWeight:700, letterSpacing:"0.15em", color:"var(--ink)" }}>
          AUTHENTICATING...
        </p>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  if (!user) return null;
  return <>{children}</>;
}
