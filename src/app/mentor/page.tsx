"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function MentorRedirect() {
  const router = useRouter();

  useEffect(() => {
    try {
      const raw = localStorage.getItem("user");
      if (!raw) {
        router.replace("/login");
        return;
      }

      const user = JSON.parse(raw);

      // se não for mentor, manda para dashboard
      if (user.role !== "mentor") {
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
