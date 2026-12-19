"""Pooled httpx async client factory with enforced connection limits."""

from scaffold_http.client import HttpClient, create_pooled_client

__all__ = ["HttpClient", "create_pooled_client"]
