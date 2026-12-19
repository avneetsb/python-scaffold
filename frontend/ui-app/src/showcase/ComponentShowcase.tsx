import { Component, type ComponentType, type ReactNode } from "react";

import * as DesignSystem from "@scaffold/design-system";

import { PLACEHOLDER_COMPONENTS, SHOWCASE_COMPONENTS, type ShowcaseComponent } from "./manifest";

// SAFETY: the namespace object holds only the design-system exports, and the coverage test asserts
// that every runtime component export is named in the manifest, so each lookup is a component.
const components = DesignSystem as unknown as Record<
  string,
  ComponentType<Record<string, unknown>>
>;

const placeholders = new Set<string>(PLACEHOLDER_COMPONENTS);

type StateName = "default" | "secondary" | "disabled";

const STATES: Record<StateName, Record<string, unknown>> = {
  default: {},
  secondary: { variant: "secondary" },
  disabled: { disabled: true },
};

// Components with required props get sample values here, so the showcase renders them rather than
// failing. Keys are manifest names; values are merged under each state's props.
const REQUIRED_PROPS: Partial<Record<ShowcaseComponent, Record<string, unknown>>> = {
  IconButton: { label: "Example icon button", icon: "+" },
};

interface BoundaryProps {
  name: string;
  children: ReactNode;
}

interface BoundaryState {
  failed: boolean;
}

// One boundary per rendered state: a component that throws shows a visible error for that state and
// the rest of the showcase still renders (spec: component failures stay local).
class StateBoundary extends Component<BoundaryProps, BoundaryState> {
  override state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  override render() {
    if (this.state.failed) {
      return <p className="text-xs text-[var(--ds-danger)]">{this.props.name} failed to render</p>;
    }
    return this.props.children;
  }
}

export function ComponentCard({ name }: { name: ShowcaseComponent }) {
  const Shown = components[name];
  const base = REQUIRED_PROPS[name] ?? {};
  const isPlaceholder = placeholders.has(name);
  return (
    <section
      aria-labelledby={`showcase-${name}`}
      data-showcase-component={name}
      data-showcase-status={isPlaceholder ? "placeholder" : "implemented"}
      className="space-y-2 rounded border border-[var(--ds-border)] p-4"
    >
      <h3 id={`showcase-${name}`} className="text-sm font-semibold">
        {name}
        {isPlaceholder ? (
          <span className="ml-2 rounded bg-[var(--ds-surface-sunken)] px-2 py-0.5 text-xs font-normal">
            placeholder, not implemented
          </span>
        ) : null}
      </h3>
      <div className="flex flex-wrap items-start gap-4">
        {(Object.keys(STATES) as StateName[]).map((state) => (
          <div
            key={state}
            data-showcase-state={state}
            className="min-w-0 max-w-full overflow-x-auto space-y-1"
          >
            <p className="text-xs text-[var(--ds-muted)]">{state}</p>
            <StateBoundary name={`${name} (${state})`}>
              {Shown ? <Shown {...base} {...STATES[state]} /> : null}
            </StateBoundary>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ComponentShowcase() {
  const implemented = SHOWCASE_COMPONENTS.length - PLACEHOLDER_COMPONENTS.length;
  return (
    <div className="space-y-4" data-testid="component-showcase">
      <h2 className="text-lg font-semibold">Design-system components</h2>
      <p data-showcase-counts className="text-sm text-[var(--ds-muted)]">
        {SHOWCASE_COMPONENTS.length} components: {implemented} implemented,{" "}
        {PLACEHOLDER_COMPONENTS.length} placeholders (generated shells that render the generic
        surface, not implemented components).
      </p>
      {SHOWCASE_COMPONENTS.map((name) => (
        <ComponentCard key={name} name={name} />
      ))}
    </div>
  );
}
