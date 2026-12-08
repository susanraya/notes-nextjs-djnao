"""Integration tests for US-010: Use the app free of charge."""

import pytest


@pytest.mark.django_db
def test_tc003_health_endpoint_has_no_payment_or_billing_gate(client) -> None:
    """GET /health returns a healthy status with no payment, subscription or
    billing requirement, confirming the one existing backend endpoint imposes
    no paid gate (note features themselves make no backend call at all)."""
    response = client.get("/health")

    assert response.status_code == 200

    body = response.json()
    assert body == {"status": "ok"}

    body_text = str(body).lower()
    for term in ("payment", "subscription", "billing", "paid", "price", "plan"):
        assert term not in body_text

    for header_name in response.headers.keys():
        lowered = header_name.lower()
        assert "payment" not in lowered
        assert "subscription" not in lowered
        assert "billing" not in lowered
