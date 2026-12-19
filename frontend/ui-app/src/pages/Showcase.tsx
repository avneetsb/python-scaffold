import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { Text } from "@scaffold/design-system";

import { api, mlApi, type HealthResponse } from "../api/client";
import { ComponentShowcase } from "../showcase/ComponentShowcase";

import { HomePage } from "./Home";

// Storybook is served by `make storybook-serve` (design-system storybook:serve, default port 6006).
const STORYBOOK_URL = "http://localhost:6006";

// Each feature card links to the real page it demonstrates (spec outcome: feature sections link).
const FEATURES = [
  { to: "/#platform-status", title: "Platform status", body: "Live health of both services." },
] as const;

type Probe =
  { state: "loading" } | { state: "up"; data: HealthResponse } | { state: "unavailable" };

// A live card probes its backend once. An unreachable backend shows "service unavailable" and the
// rest of the page keeps rendering (spec scenario: backend unreachable).
function useProbe(check: () => Promise<HealthResponse>): Probe {
  const [probe, setProbe] = useState<Probe>({ state: "loading" });
  useEffect(() => {
    let active = true;
    check().then(
      (data) => active && setProbe({ state: "up", data }),
      () => active && setProbe({ state: "unavailable" }),
    );
    return () => {
      active = false;
    };
  }, [check]);
  return probe;
}

function ServiceCard({ label, check }: { label: string; check: () => Promise<HealthResponse> }) {
  const probe = useProbe(check);
  let status = "checking";
  if (probe.state === "up") status = `up (${probe.data.status ?? "ok"})`;
  if (probe.state === "unavailable") status = "service unavailable";
  return (
    <section data-showcase-service={label} className="space-y-1 rounded border p-4">
      <h3 className="text-sm font-semibold">{label}</h3>
      <p className="text-sm">{status}</p>
    </section>
  );
}

export function ShowcasePage() {
  return (
    <div className="space-y-10" data-testid="homepage-showcase">
      <section className="space-y-2">
        <Text as="h1" size="xl" weight="semibold">
          scaffold showcase
        </Text>
        <p className="text-sm">
          Every design-system component and every application feature, in one place.{" "}
          <a className="underline" href={STORYBOOK_URL} target="_blank" rel="noreferrer">
            Open Storybook
          </a>
          .
        </p>
      </section>

      <section aria-labelledby="features-heading" className="space-y-3">
        <h2 id="features-heading" className="text-lg font-semibold">
          Features
        </h2>
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {FEATURES.map((feature) => (
            <li key={feature.to} className="rounded border p-4">
              <Link className="font-semibold underline" to={feature.to}>
                {feature.title}
              </Link>
              <p className="text-sm">{feature.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="services-heading" className="space-y-3">
        <h2 id="services-heading" className="text-lg font-semibold">
          Live services
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <ServiceCard label="example-service" check={api.health} />
          <ServiceCard label="ml-service" check={mlApi.health} />
        </div>
      </section>

      <section id="platform-status" aria-labelledby="status-heading" className="space-y-3">
        <h2 id="status-heading" className="text-lg font-semibold">
          Platform status
        </h2>
        <HomePage />
      </section>

      <ComponentShowcase />
    </div>
  );
}
