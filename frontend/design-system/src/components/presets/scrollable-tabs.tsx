import { useEffect, useRef } from "react";
import { containerRule } from "../kernels/responsive";
import { HorizontalTabs, type HorizontalTabsProps } from "./horizontal-tabs";

export type ScrollableTabsProps = HorizontalTabsProps;

const CONTAINER_NAME = "stabs";
const CONTAINER_CSS = [
  "[data-scrollable-tabs-root] [role=tablist] { flex-wrap: nowrap; overflow-x: auto; scroll-snap-type: x proximity; }",
  "[data-scrollable-tabs-root] [role=tab] { flex: 0 0 auto; scroll-snap-align: start; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-scrollable-tabs-root] [role=tablist] { flex-wrap: wrap; overflow-x: visible; }",
  ),
].join("\n");

/**
 * ScrollableTabs: a horizontal tab row that scrolls sideways when the tabs do not fit, and wraps onto a second line
 * when the container is wide enough. Selection, keys and ARIA are those of the tested HorizontalTabs. The selected
 * tab is scrolled into view after each change.
 */
export function ScrollableTabs(props: ScrollableTabsProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    rootRef.current
      ?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')
      ?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  });

  return (
    <div
      ref={rootRef}
      data-scrollable-tabs-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <HorizontalTabs {...props} />
    </div>
  );
}
