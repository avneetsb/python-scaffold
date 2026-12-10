import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";

import { Text } from "@scaffold/design-system";

const links = [
  { to: "/", label: "Home" },
  { to: "/items", label: "Items" },
  { to: "/events", label: "Events" },
  { to: "/models", label: "ML" },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--ds-border)] bg-[var(--ds-surface)] px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Text as="span" size="lg" weight="semibold">
            scaffold
          </Text>
          <nav className="flex gap-4">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  isActive
                    ? "text-sm font-semibold text-[var(--ds-color-brand-600)]"
                    : "text-sm text-[var(--ds-text-muted)] hover:text-[var(--ds-text)]"
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}
