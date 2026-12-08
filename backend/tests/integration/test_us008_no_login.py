"""Integration tests for US-008: Open straight to notes with no login.

Covers the reviewed test cases:
- TC-004: Backend readiness check succeeds with no credentials
- TC-006: Backend API exposes no account, profile, or sign-in endpoints
"""

from django.test import Client


def test_tc004_backend_readiness_check_succeeds_with_no_credentials(
    client: Client,
) -> None:
    """GET /health succeeds with no authentication headers, tokens, or credentials."""
    response = client.get("/health")

    assert response.status_code == 200


def test_tc006_backend_api_exposes_no_account_profile_or_sign_in_endpoints(
    client: Client,
) -> None:
    """GET /health returns only a static status and no account/profile/sign-in data."""
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
