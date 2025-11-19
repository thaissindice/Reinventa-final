"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

export default function AutoLoginPage() {
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    try {
      const userParam = params.get("user");
      const redirect = params.get("redirect") ?? "/dashboard";

      if (!userParam) {
        router.replace("/login");
        return;
      }

      let userObj = null;
      try {
        const decoded = decodeURIComponent(userParam);
        userObj = JSON.parse(decoded);
      } catch (e) {
        console.error("decoding error", e);
      }

      if (!userObj) {
        router.replace("/login");
        return;
      }

      localStorage.setItem("user", JSON.stringify(userObj));

      router.replace(redirect);
    } catch (err) {
      console.error("autologin error", err);
      router.replace("/login");
    }
  }, [router, params]);

  return (
    <main className="min-h-screen flex items-center justify-center">
      <p className="text-gray-600">Autenticando...</p>
    </main>
  );
}
