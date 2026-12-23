"use client";

import { useEffect } from "react";

import { track } from "@/lib/track";

/** Compte une visite par session de navigation. */
export default function VisitTracker() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem("visit-counted")) return;
      sessionStorage.setItem("visit-counted", "1");
    } catch {
      /* stockage indisponible : on compte quand même */
    }
    track("visit");
  }, []);
  return null;
}
