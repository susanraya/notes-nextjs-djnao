"""Integration tests for US-002: view all notes in a single flat list, newest first.

The only backend endpoint available to this story is the health probe. These
cases only prove the backend is reachable around the scenarios described by
each acceptance criterion; the actual newest-first ordering and empty-state
content are verified by the corresponding e2e cases (C2, C4, C6).
"""

import pytest


@pytest.mark.django_db
def test_tc014_backend_availability_check_ahead_of_newest_first_list_load(client) -> None:
    """Preconditions: three notes exist (N1 'Grocery list', N2 'Meeting notes',
    N3 'Trip itinerary', created in that order). This only confirms the
    backend is reachable before the newest-first list loads; ordering itself
    is verified by e2e case C2.
    """
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


@pytest.mark.django_db
def test_tc016_backend_availability_check_ahead_of_empty_state_display(client) -> None:
    """Preconditions: no notes have been saved. This only confirms the backend
    is reachable while there are zero saved notes; the empty-state content
    itself is verified by e2e case C4.
    """
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


@pytest.mark.django_db
def test_tc018_backend_availability_check_ahead_of_new_note_reorder(client) -> None:
    """Preconditions: one existing note, N1 'Shopping list', created earlier.
    This only confirms the backend is reachable around the creation of a new
    note; that the new note lands at the top is verified by e2e case C6.
    """
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
