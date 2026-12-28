"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"
import { components } from "./registry"

const foundations = [
  { href: "/", label: "Overview" },
  { href: "/foundations", label: "Colors & type" },
]

function NavLink({ href, label }: { href: string; label: string }) {
  const active = usePathname() === href
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "block rounded-sm px-3 py-1.5 text-label-large text-on-surface-variant outline-none hover:bg-surface-container hover:text-on-surface focus-visible:ring-2 focus-visible:ring-primary",
        active && "bg-primary-container text-on-primary-container hover:bg-primary-container",
      )}
    >
      {label}
    </Link>
  )
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <h2 className="px-3 pb-1 text-label-small uppercase text-on-surface-variant">{title}</h2>
      {children}
    </div>
  )
}

export function Sidebar() {
  return (
    <nav
      aria-label="Showcase"
      className="sticky top-0 hidden h-screen w-60 shrink-0 space-y-6 overflow-y-auto border-r bg-surface-container-low p-4 md:block"
    >
      <Link href="/" className="block px-3 text-title-medium">
        🌘 luna-ui
      </Link>
      <Group title="Foundations">
        {foundations.map((item) => (
          <NavLink key={item.href} {...item} />
        ))}
      </Group>
      <Group title="Components">
        {components.map((c) => (
          <NavLink key={c.slug} href={`/components/${c.slug}`} label={c.name} />
        ))}
      </Group>
    </nav>
  )
}
