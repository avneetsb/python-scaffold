import { HorizontalTabs, type HorizontalTabsProps } from "./horizontal-tabs";

export type ScrollableTabsProps = HorizontalTabsProps;

/** ScrollableTabs: a tab strip that scrolls when there are more tabs than fit; selection logic is the tested horizontal tabs. */
export function ScrollableTabs(props: ScrollableTabsProps) {
  return (
    <div className="ds-scroll-x">
      <HorizontalTabs {...props} />
    </div>
  );
}
