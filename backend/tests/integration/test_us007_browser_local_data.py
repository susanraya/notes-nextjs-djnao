"""Integration tests for US-007: understand that browser-local data can be lost.

These tests assert, from the backend's exposed contract, that there is no
note data on the server and no export/backup capability -- consistent with
notes living only in the browser with no sync, cloud backup, export, or
recovery.
"""

import pytest
from django.test import Client


@pytest.mark.django_db
def test_tc028_health_has_no_note_data(client: Client) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    body = response.json()

    assert body == {"status": "ok"}
    assert "status" in body
    for forbidden_key in ("notes", "note", "users", "user", "data"):
        assert forbidden_key not in body


@pytest.mark.django_db
def test_tc029_health_has_no_export_or_backup(client: Client) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    body = response.json()

    assert body == {"status": "ok"}
    for forbidden_key in ("export", "backup", "download", "notes", "note"):
        assert forbidden_key not in body
