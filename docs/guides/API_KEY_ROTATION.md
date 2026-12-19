# API key rotation

The single-user API key is checked by `scaffold_auth.require_api_key`. Only SHA-256 digests are
configured, in the `API_KEY_HASHES` environment variable (comma separated), so the configuration
never contains a usable key.

## Create a key

Generate a random key, keep it in a password manager, and compute its digest:

    python3 -c "import hashlib,secrets; k=secrets.token_urlsafe(32); print(k); print(hashlib.sha256(k.encode()).hexdigest())"

Store the digest in `API_KEY_HASHES`. Give the key to the client; it is not written anywhere else.

## Rotate without downtime

1. Add the new digest next to the old one: `API_KEY_HASHES=<old-digest>,<new-digest>`.
2. Move every client to the new key.
3. Remove the old digest: `API_KEY_HASHES=<new-digest>`.

Both digests are accepted during the overlap. The dependency reads digests on every request, so a
change takes effect without restarting the service.

## Revoke

Remove the digest and restart the service that owns the variable. An empty `API_KEY_HASHES`
rejects every request.

[Back to the documentation hub](../README.md)
