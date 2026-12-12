import { initialsOf } from "./avatars";

export interface ProfileCardsProps {
  name?: string;
  role?: string;
  email?: string;
}

/** ProfileCards: who a person is, with initials standing in for a photo and the role stated in words (ADR-0014). */
export function ProfileCards({
  name = "Grace Hopper",
  role = "Rear Admiral",
  email,
}: ProfileCardsProps) {
  return (
    <article aria-label={name}>
      <span aria-hidden="true">{initialsOf(name)}</span>
      <h3>{name}</h3>
      <p>{role}</p>
      {email ? <a href={`mailto:${email}`}>{email}</a> : null}
    </article>
  );
}
