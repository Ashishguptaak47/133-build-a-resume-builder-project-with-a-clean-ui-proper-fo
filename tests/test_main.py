import json
import pytest
from app import create_app

@pytest.fixture
def client():
    app = create_app({"TESTING": True})
    with app.test_client() as client:
        yield client

def test_index_route(client):
    response = client.get("/")
    assert response.status_code == 200
    assert b"ResumeCraft" in response.data

def test_sample_route(client):
    response = client.get("/api/sample")
    assert response.status_code == 200
    data = response.get_json()
    assert "full_name" in data
    assert "experience" in data
    assert data["full_name"] == "Alex Mercer"

def test_render_modern_template(client):
    payload = {
        "full_name": "John Test",
        "title": "Quality Assurance Engineer",
        "email": "test@example.com",
        "phone": "1234567890",
        "template": "modern",
        "skills": ["Pytest", "Automation"],
        "experience": [
            {
                "title": "QA Lead",
                "company": "TestCorp",
                "start_date": "2020",
                "end_date": "2023",
                "description": "Ensured stability of web platforms."
            }
        ]
    }
    response = client.post("/api/render", json=payload)
    assert response.status_code == 200
    data = response.get_json()
    assert "html" in data
    assert "John Test" in data["html"]
    assert "template-modern" in data["html"]

def test_render_all_templates(client):
    for tmpl in ["modern", "minimal", "executive"]:
        payload = {
            "full_name": f"User {tmpl}",
            "template": tmpl,
            "skills": ["Coding"]
        }
        res = client.post("/api/render", json=payload)
        assert res.status_code == 200
        assert f"template-{tmpl}" in res.get_json()["html"]

def test_render_invalid_data(client):
    payload = {"experience": "not-a-list"}
    res = client.post("/api/render", json=payload)
    assert res.status_code == 400
    data = res.get_json()
    assert "Validation error" in data["error"]
