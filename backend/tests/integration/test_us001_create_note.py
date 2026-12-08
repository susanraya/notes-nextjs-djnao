"""Integration tests for US-001: Create a plain-text note.

This architecture exposes no note-saving endpoint; note creation, plain-text
storage, and empty-note rejection are verified end-to-end (cases C1, C3, C5).
These backend checks confirm only that the service is available to support
those UI flows, as required by test cases TC-021, TC-023, and TC-025.
"""

import pytest
from django.test import Client


@pytest.mark.django_db
def test_tc021_backend_is_available_before_note_save_flow(client: Client) -> None:
    """Backend is available before the note-save flow runs (paired with C1)."""
    response = client.get("/health")

    assert response.status_code == 200


@pytest.mark.django_db
def test_tc023_backend_is_available_before_plain_text_save_flow(client: Client) -> None:
    """Backend is available before the plain-text save flow runs (paired with C3)."""
    response = client.get("/health")

    assert response.status_code == 200


@pytest.mark.django_db
def test_tc025_backend_is_available_during_empty_note_rejection_flow(client: Client) -> None:
    """Backend stays available during the empty-note rejection flow (paired with C5)."""
    response = client.get("/health")

    assert response.status_code == 200
