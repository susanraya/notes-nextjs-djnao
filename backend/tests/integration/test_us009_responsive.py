"""Integration tests for US-009: responsive desktop and mobile layout.

Both test cases confirm the backend health endpoint is reachable as a
precondition for the app to load; neither verifies layout, usability of
core actions, or absence of horizontal scrolling, which are covered by
e2e tests for AC-021 and AC-022 respectively.
"""

import pytest


@pytest.mark.django_db
def test_tc038_backend_is_reachable_before_a_desktop_session_starts(client) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


@pytest.mark.django_db
def test_tc040_backend_is_reachable_before_a_mobile_session_starts(client) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
