# Agent security threat model

Scope: the `libs/scaffold-agent` runtime (LLM client, tools, prompts, limiter) as it
exists in this repository. Each threat maps to a concrete control and to the test that
exercises it. Residual risks are stated, not hidden. The stack is local-only with no
authentication (see the [project README](../../README.md)), so the model assumes a single
trusted operator and untrusted content arriving through tools and fetched pages.

## Assets and trust boundaries

- **LLM API key** (`LLM_API_KEY`): read from the environment only. It is sent in the
  `Authorization` header and is never placed in a prompt, a tool argument, or a cassette.
- **Internal network and instance metadata**: reachable from the host, so an agent must not
  reach them through a tool.
- **Tool surface**: each tool is a capability. A tool a workflow does not need must not run.
- **Untrusted content**: text returned by fetched pages and tool output. It is data, not
  instructions.

## Threats and controls

| #   | Threat                                                                                               | Control                                                                                                                                                                                                             | Where                                           | Verified by                                                                                                                                                     |
| --- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T1  | Prompt injection: fetched or tool text instructs the model to call a tool it should not              | Allowlist per workflow: a tool outside the allowlist is refused before it runs, so injected instructions cannot widen the tool set                                                                                  | `ToolRegistry.run` in `scaffold_agent/tools.py` | `test_tools_run_refuses_a_tool_outside_the_allowlist`                                                                                                           |
| T2  | Tool abuse: a tool is called with malformed or hostile arguments                                     | Arguments are validated against a pydantic model before the handler runs                                                                                                                                            | `ToolRegistry.run`                              | `test_tools_run_validates_arguments_before_the_handler`                                                                                                         |
| T3  | Runaway tool: a handler hangs and holds the agent                                                    | Hard per-tool timeout via `asyncio.wait_for`                                                                                                                                                                        | `ToolSpec.timeout_seconds`                      | `test_tools_run_enforces_the_timeout`                                                                                                                           |
| T4  | Context flooding: a tool returns an enormous payload that fills the model context                    | Output capped to a UTF-8 byte budget and marked `truncated`                                                                                                                                                         | `ToolSpec.max_output_bytes`                     | `test_tools_run_caps_output_bytes_and_marks_truncation`                                                                                                         |
| T5  | SSRF: an agent fetches a private, loopback, link-local or metadata address                           | Every resolved address is checked; any forbidden address refuses the URL. Non-http(s) schemes are refused.                                                                                                          | `scaffold_agent/ssrf.py`                        | `test_ssrf_blocks_private_loopback_link_local_and_metadata`, `test_ssrf_blocks_a_host_resolving_to_a_private_address`                                           |
| T6  | DNS rebinding: the name resolves to a public address at check time and a private one at connect time | The connection goes to the validated IP; `Host` and TLS SNI keep the original name                                                                                                                                  | `HttpFetcher.fetch`                             | `test_ssrf_connects_to_the_validated_address_not_a_fresh_lookup`                                                                                                |
| T7  | Redirect-based SSRF: a public host redirects to a private target                                     | Redirects are not followed; the caller receives the 3xx response                                                                                                                                                    | `HttpFetcher` (`follow_redirects=False`)        | Code review; no redirect is followed by construction                                                                                                            |
| T8  | Secret leakage into prompts or logs                                                                  | The key is read from the environment and used only in the `Authorization` header. Prompts are rendered from templates whose variables are checked strictly, so an unexpected value cannot be interpolated silently. | `LLMSettings.from_env`, `Prompt.render`         | `test_llm_client_settings_read_from_env`, `test_prompts_render_refuses_an_unexpected_variable`                                                                  |
| T9  | Cost abuse: unbounded calls or token spend                                                           | Concurrency semaphore, requests-per-minute and tokens-per-minute token buckets; a call whose estimate exceeds the TPM bucket is refused                                                                             | `scaffold_agent/limiter.py`                     | `test_limiter_caps_concurrency_at_max_concurrent`, `test_limiter_rpm_bucket_throttles_after_burst`, `test_limiter_rejects_a_request_larger_than_the_tpm_bucket` |
| T10 | Prompt drift: a step cannot say which prompt text produced its output                                | Each prompt carries the SHA-256 of its exact bytes and a `ref` that a step records                                                                                                                                  | `scaffold_agent/prompts.py`                     | `test_prompts_hash_is_the_sha256_of_the_file_and_is_recorded_in_the_ref`                                                                                        |
| T11 | Unsafe retries of side effects                                                                       | Chat completions are POSTs and are never retried by the transport layer, so a completion is not billed twice                                                                                                        | `LLMClient.chat` via `HttpClient.post_json`     | `test_llm_client_post_is_never_retried_on_503`                                                                                                                  |

## Residual risks

- **Prompt injection is not eliminated.** The allowlist and argument validation bound what an
  injected instruction can do; they do not stop the model from being misled into using an
  allowed tool badly. Treat fetched text as data, and keep the allowlist for each workflow
  as small as the workflow allows.
- **The SSRF check is not a sandbox.** It validates the addresses resolved at check time and
  pins the connection to them. A host can still be legitimate and serve hostile content.
- **Cassettes can capture real content.** A recording made from a live run contains the
  prompts and completions of that run. Record only from non-sensitive workloads, and never
  commit a cassette that contains secrets.
- **The limiter is per process.** Its budgets do not coordinate across replicas. A shared
  budget needs a shared store and is out of scope for this single-host scaffold.
- **Tool timeouts cancel the awaiting task, not the underlying work.** A tool that spawns
  external processes must clean them up itself.

## Review obligations

Any new tool must be added to a workflow allowlist explicitly, must declare a timeout and an
output cap, and must reach any network address only through a checked path. A change that
weakens one of T1 to T11 needs an ADR under [docs/adr/ADR.md](../adr/ADR.md).

[Back to the documentation hub](../README.md)
