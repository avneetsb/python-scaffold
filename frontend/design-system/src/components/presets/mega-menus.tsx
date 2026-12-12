import { useId, useState, type KeyboardEvent } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "mega";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-mega-root] button { min-height: 44px; }",
);

export interface MegaMenusProps {
  groups?: ReadonlyArray<{ id: string; title: string; links: readonly string[] }>;
  label?: string;
}

const DEFAULT_GROUPS = [
  { id: "products", title: "Products", links: ["Charts", "Tables", "Forms"] },
  { id: "resources", title: "Resources", links: ["Docs", "Guides"] },
];

/**
 * MegaMenus: a wide panel of grouped links; one group is open at a time and selecting a group toggles it (ADR-0014).
 * Each group button controls its panel through aria-controls (WAI-ARIA disclosure pattern), and Escape closes the open
 * group and returns focus to its button.
 */
export function MegaMenus({ groups = DEFAULT_GROUPS, label = "Browse" }: MegaMenusProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const uid = useId();
  const open = groups.find((g) => g.id === openId);
  const buttonId = (id: string) => `${uid}-group-${id}`;
  const panelId = `${uid}-panel`;

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape" || openId === null) return;
    const button = document.getElementById(buttonId(openId));
    setOpenId(null);
    button?.focus();
  }

  return (
    <div data-mega-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <nav aria-label={label} onKeyDown={onKeyDown}>
        <ul className="ds-flex ds-gap-4">
          {groups.map((group) => (
            <li key={group.id}>
              <button
                id={buttonId(group.id)}
                type="button"
                aria-expanded={group.id === openId}
                aria-controls={group.id === openId ? panelId : undefined}
                onClick={() => setOpenId((current) => (current === group.id ? null : group.id))}
              >
                {group.title}
              </button>
            </li>
          ))}
        </ul>
        {open ? (
          <div id={panelId} role="region" aria-label={open.title}>
            <ul>
              {open.links.map((link) => (
                <li key={link}>{link}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </nav>
    </div>
  );
}
