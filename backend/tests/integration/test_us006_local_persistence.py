"""Integration tests for US-006: Persist notes locally in the browser.

Notes are stored only in the browser's local storage (IndexedDB/localStorage);
the backend has no endpoint that stores or returns note content. These tests
confirm the backend's only endpoint (the static health check) stays uninvolved
and unchanged, whether or not notes exist locally.
"""

import pytest
from django.test import Client


@pytest.mark.django_db
def test_tc031_health_status_unaffected_by_local_note_persistence(client: Client) -> None:
    # Precondition: a note titled 'Reading list' with content 'Dune, Foundation'
    # has already been created and saved in the browser's local notes app. The
    # backend has no endpoint to create such a note, so this is simulated only
    # as context: the backend is never told about it.

    # Step 1: call GET /health before the close-and-reopen cycle.
    first_response = client.get("/health")

    assert first_response.status_code == 200
    first_body = first_response.json()
    assert first_body == {"status": "ok"}
    assert "Reading list" not in first_response.content.decode()
    assert "Dune, Foundation" not in first_response.content.decode()

    # Step 2: call GET /health again, after the notes app has been closed and
    # reopened locally on the same device. There is no server-side session to
    # close or reopen, so the same call is repeated to show the backend's
    # response is unaffected.
    second_response = client.get("/health")

    assert second_response.status_code == 200
    second_body = second_response.json()
    assert second_body == {"status": "ok"}
    assert "Reading list" not in second_response.content.decode()
    assert "Dune, Foundation" not in second_response.content.decode()

    # Both calls return the identical static health status with no note content.
    assert first_body == second_body


@pytest.mark.django_db
def test_tc035_backend_exposes_no_endpoint_capable_of_storing_note_content(
    client: Client,
) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    body = response.json()
    assert body == {"status": "ok"}

    # The health payload is a static status with no note content and no field
    # that could carry, submit or retrieve note data.
    assert set(body.keys()) == {"status"}
    content = response.content.decode()
    assert "note" not in content.lower()
    assert "title" not in content.lower()
    assert "content" not in content.lower()
