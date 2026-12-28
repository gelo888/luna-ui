"use client"

import { Monitor, Moon, Sun } from "lucide-react"
import { useLayoutEffect, useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"
import { applyMode, MODE_STORAGE_KEY, type ModePreference } from "./mode"

const CHANGE_EVENT = "luna-mode-change"

const OPTIONS: { value: ModePreference; label: string; icon: typeof Sun }[] = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
]

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener("storage", onChange)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener("storage", onChange)
  }
}

function readPreference(): ModePreference {
  try {
    const stored = localStorage.getItem(MODE_STORAGE_KEY)
    return stored === "light" || stored === "dark" ? stored : "system"
  } catch {
    return "system"
  }
}

export function ModeToggle() {
  const preference = useSyncExternalStore(subscribe, readPreference, () => "system" as const)

  // Re-applies the Mode after React clears it on the development remount, and
  // follows the OS setting while the preference is "system".
  useLayoutEffect(() => {
    applyMode(preference)
    if (preference !== "system") return
    const query = matchMedia("(prefers-color-scheme: dark)")
    const onChange = () => applyMode("system")
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
  }, [preference])

  function choose(value: ModePreference) {
    try {
      if (value === "system") localStorage.removeItem(MODE_STORAGE_KEY)
      else localStorage.setItem(MODE_STORAGE_KEY, value)
    } catch {}
    window.dispatchEvent(new Event(CHANGE_EVENT))
  }

  return (
    <div role="group" aria-label="Color mode" className="inline-flex rounded-full border p-0.5">
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={preference === value}
          aria-label={label}
          title={label}
          onClick={() => choose(value)}
          className={cn(
            "inline-flex size-7 items-center justify-center rounded-full text-on-surface-variant outline-none transition-colors hover:text-on-surface focus-visible:ring-2 focus-visible:ring-primary",
            preference === value && "bg-primary-container text-on-primary-container",
          )}
        >
          <Icon className="size-4" />
        </button>
      ))}
    </div>
  )
}
