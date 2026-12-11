#!/usr/bin/env python3
"""Environment and port preflight for the scaffold (scaffold-ogp.3.4.1).

Usage:
  python3 scripts/doctor.py            # check this machine
  python3 scripts/doctor.py --self-test  # verify the checks against fake probes

Checks docker, uv, pnpm, node >= 22, and that the host ports the compose stack publishes
are free. Port 6379 is held by a host redis-server on some machines and 5000 by macOS
ControlCenter; the compose file therefore keeps redis internal and publishes mlflow on 5001.
"""

from __future__ import annotations

import re
import shutil
import socket
import subprocess
import sys
from collections.abc import Callable
from dataclasses import dataclass

# Host ports the compose stack publishes. Each is a port a developer could already have bound.
PUBLISHED_PORTS: dict[int, str] = {
    80: "traefik",
    8080: "traefik dashboard",
    5432: "postgres",
    4222: "nats",
    8222: "nats monitoring",
    8200: "openbao",
    3000: "grafana",
    3100: "loki",
    9090: "prometheus",
    5001: "mlflow",
}
MIN_NODE_MAJOR = 22


@dataclass(frozen=True)
class Check:
    name: str
    ok: bool
    detail: str


def check_tool(name: str, which: Callable[[str], str | None]) -> Check:
    path = which(name)
    if path is None:
        return Check(name, False, "not found on PATH")
    return Check(name, True, path)


def check_node_version(version_probe: Callable[[], str | None]) -> Check:
    raw = version_probe()
    if raw is None:
        return Check("node", False, "node not found or version unreadable")
    match = re.match(r"v?(\d+)\.", raw.strip())
    if match is None:
        return Check("node", False, f"unparseable version {raw!r}")
    major = int(match.group(1))
    if major < MIN_NODE_MAJOR:
        return Check("node", False, f"{raw.strip()} < required {MIN_NODE_MAJOR}")
    return Check("node", True, raw.strip())


def check_docker(daemon_probe: Callable[[], bool]) -> Check:
    if daemon_probe():
        return Check("docker daemon", True, "reachable")
    return Check("docker daemon", False, "not reachable; start Docker Desktop")


def check_ports(in_use: Callable[[int], bool], ports: dict[int, str]) -> list[Check]:
    results: list[Check] = []
    for port, owner in sorted(ports.items()):
        if in_use(port):
            results.append(Check(f"port {port}", False, f"in use; needed by {owner}"))
        else:
            results.append(Check(f"port {port}", True, f"free ({owner})"))
    return results


def _which(name: str) -> str | None:
    return shutil.which(name)


def _node_version() -> str | None:
    node = shutil.which("node")
    if node is None:
        return None
    result = subprocess.run([node, "--version"], capture_output=True, text=True, check=False)  # noqa: S603
    return result.stdout if result.returncode == 0 else None


def _docker_daemon() -> bool:
    docker = shutil.which("docker")
    if docker is None:
        return False
    result = subprocess.run([docker, "info"], capture_output=True, text=True, check=False)  # noqa: S603
    return result.returncode == 0


def _port_in_use(port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.settimeout(0.2)
        return sock.connect_ex(("127.0.0.1", port)) == 0


def run_checks(
    *,
    which: Callable[[str], str | None] = _which,
    node_version: Callable[[], str | None] = _node_version,
    docker_daemon: Callable[[], bool] = _docker_daemon,
    port_in_use: Callable[[int], bool] = _port_in_use,
    ports: dict[int, str] = PUBLISHED_PORTS,
) -> list[Check]:
    checks = [
        check_tool("docker", which),
        check_docker(docker_daemon),
        check_tool("uv", which),
        check_tool("pnpm", which),
        check_node_version(node_version),
    ]
    checks.extend(check_ports(port_in_use, ports))
    return checks


def self_test() -> int:
    """Exercise every check against fake probes; return 0 only when all expectations hold."""
    failures: list[str] = []

    def expect(label: str, condition: bool) -> None:
        if not condition:
            failures.append(label)

    all_present = {"docker": "/bin/docker", "uv": "/bin/uv", "pnpm": "/bin/pnpm"}
    healthy = run_checks(
        which=lambda n: all_present.get(n),
        node_version=lambda: "v22.24.0\n",
        docker_daemon=lambda: True,
        port_in_use=lambda p: False,
    )
    expect("healthy machine: all checks pass", all(c.ok for c in healthy))

    missing_pnpm = run_checks(
        which=lambda n: all_present.get(n) if n != "pnpm" else None,
        node_version=lambda: "v22.0.0",
        docker_daemon=lambda: True,
        port_in_use=lambda p: False,
    )
    expect("missing pnpm is reported", any(c.name == "pnpm" and not c.ok for c in missing_pnpm))

    old_node = check_node_version(lambda: "v20.11.0")
    expect("node 20 is rejected", not old_node.ok)
    expect("node 22 is accepted", check_node_version(lambda: "v22.1.0").ok)
    expect("missing node is rejected", not check_node_version(lambda: None).ok)

    expect("docker daemon down is reported", not check_docker(lambda: False).ok)

    clash = run_checks(
        which=lambda n: all_present.get(n),
        node_version=lambda: "v22.0.0",
        docker_daemon=lambda: True,
        port_in_use=lambda p: p == 5001,
        ports={5001: "mlflow"},
    )
    expect(
        "port clash names the owning service",
        any(c.name == "port 5001" and not c.ok and "mlflow" in c.detail for c in clash),
    )

    if failures:
        for label in failures:
            print(f"FAIL: {label}", file=sys.stderr)
        return 1
    print("doctor self-test: PASS")
    return 0


def main(argv: list[str]) -> int:
    if "--self-test" in argv:
        return self_test()
    checks = run_checks()
    for check in checks:
        mark = "ok  " if check.ok else "FAIL"
        print(f"{mark} {check.name}: {check.detail}")
    failed = [c for c in checks if not c.ok]
    if failed:
        print(f"{len(failed)} check(s) failed", file=sys.stderr)
        return 1
    print("all preflight checks passed")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
