import { containerRule } from "../kernels/responsive";
import { initialsOf } from "./avatars";

const CONTAINER_NAME = "profile";
const CONTAINER_CSS = `[data-profile-root] article { display: flex; flex-direction: column; gap: var(--ds-space-3); }${containerRule(
  CONTAINER_NAME,
  "md",
  "[data-profile-root] article { flex-direction: row; align-items: center; }",
)}`;

export interface ProfileCardsProps {
  name?: string;
  role?: string;
  email?: string;
  loading?: boolean;
  error?: string;
}

/** ProfileCards: who a person is, with initials standing in for a photo and the role stated in words (ADR-0014). */
export function ProfileCards({
  name = "Grace Hopper",
  role = "Rear Admiral",
  email,
  loading = false,
  error,
}: ProfileCardsProps) {
  let content: React.ReactNode;
  if (loading) content = <p role="status">Loading profile…</p>;
  else if (error) content = <p role="alert">{error}</p>;
  else if (name.trim() === "") content = <p>No profile to show.</p>;
  else
    content = (
      <>
        <span
          aria-hidden="true"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "2.5rem",
            height: "2.5rem",
            borderRadius: "var(--ds-radius-full)",
            background: "var(--ds-color-brand-100)",
            color: "var(--ds-color-brand-800)",
            fontWeight: "var(--ds-weight-semibold)",
          }}
        >
          {initialsOf(name)}
        </span>
        <div>
          <h3 style={{ margin: 0 }}>{name}</h3>
          <p style={{ margin: 0, color: "var(--ds-text-muted)" }}>{role}</p>
          {email ? (
            <a
              href={`mailto:${email}`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: "44px",
                minWidth: "44px",
              }}
            >
              {email}
            </a>
          ) : null}
        </div>
      </>
    );

  return (
    <div data-profile-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <article
        aria-label={name.trim() === "" ? "Profile" : name}
        aria-busy={loading}
        className="ds-card"
        style={{ color: "var(--ds-text)" }}
      >
        {content}
      </article>
    </div>
  );
}
