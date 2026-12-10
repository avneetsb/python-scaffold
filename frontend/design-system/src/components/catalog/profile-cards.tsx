import { DsSurface, type DsSurfaceProps } from "../surface";

export type ProfileCardsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Profile cards — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ProfileCards(props: ProfileCardsProps) {
  return <DsSurface component="profile-cards" label="Profile cards" {...props} />;
}
