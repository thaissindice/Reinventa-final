"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AprendizRedirect() {
  const router = useRouter();

  useEffect(() => {
    try {
      const raw = localStorage.getItem("user");
      if (!raw) {
        router.replace("/login");
        return;
      }

      const user = JSON.parse(raw);

      // candidate = aprendiz
      if (user.role !== "candidate") {
        router.replace("/dashboard");
        return;
      }
      
      router.replace("https://reinventa-final.vercel.app/");
    } catch {
      router.replace("/login");
    }
  }, [router]);

  return <p style={{ padding: 20 }}>Redirecionando...</p>;
}
