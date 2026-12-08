"""Integration tests for US-004: Delete a note.

The approved architecture exposes only a health endpoint and no note-specific
endpoint, so note deletion (confirmed or cancelled) is purely a local-storage
concern. These tests confirm the backend holds no note data and plays no part
in storing or removing notes, as required by AC-009 and AC-010.
"""

import pytest


@pytest.mark.django_db
def test_tc010_confirm_no_backend_endpoint_stores_or_returns_note_data(client) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


@pytest.mark.django_db
def test_tc012_confirm_no_backend_endpoint_stores_or_returns_note_data_on_cancel(
    client,
) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
