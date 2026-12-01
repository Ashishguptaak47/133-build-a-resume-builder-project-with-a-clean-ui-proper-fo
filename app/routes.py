from flask import Blueprint, render_template, request, jsonify, make_response
from pydantic import ValidationError
from app.models import ResumeData, ExperienceItem, EducationItem, ProjectItem

main_bp = Blueprint("main", __name__)

DEFAULT_SAMPLE = {
    "full_name": "Alex Mercer",
    "title": "Principal Backend Engineer",
    "email": "alex.mercer@devmail.io",
    "phone": "+1 (415) 890-1200",
    "location": "Seattle, WA",
    "website": "github.com/alexmercer",
    "summary": "Staff-level engineer dedicated to designing fault-tolerant distributed platforms and cloud-native services. Proven record of scaling data pipelines from 10k to 500k rps with 99.99% availability.",
    "skills": ["Python", "Go", "Kubernetes", "PostgreSQL", "Distributed Systems", "Kafka", "CI/CD"],
    "experience": [
        {
            "title": "Senior Platform Architect",
            "company": "Vanguard Cloud Systems",
            "location": "Seattle, WA",
            "start_date": "2021",
            "end_date": "Present",
            "current": True,
            "description": "Architected microservices mesh supporting 40M daily active requests. Reduced mean recovery time by 45% through automated rollout canaries."
        },
        {
            "title": "Software Engineer II",
            "company": "Starlight Telemetry",
            "location": "Austin, TX",
            "start_date": "2018",
            "end_date": "2021",
            "current": False,
            "description": "Engineered async event dispatchers handling over 1B events per month using Python and Redis. Optimized query workloads cutting latency by 60%."
        }
    ],
    "education": [
        {
            "degree": "B.S. in Computer Science",
            "institution": "University of Washington",
            "year": "2018",
            "details": "Graduated Magna Cum Laude. Focus on Parallel & Distributed Computing."
        }
    ],
    "projects": [
        {
            "name": "EventStreamX",
            "technologies": "Python, AsyncIO, ZeroMQ",
            "link": "github.com/alexmercer/eventstreamx",
            "description": "High-throughput asynchronous pub/sub broker handling binary packet compression."
        }
    ],
    "template": "modern"
}

@main_bp.route("/", methods=["GET"])
def index():
    return render_template("index.html", sample_json=DEFAULT_SAMPLE)

@main_bp.route("/api/sample", methods=["GET"])
def sample():
    return jsonify(DEFAULT_SAMPLE)

@main_bp.route("/api/render", methods=["POST"])
def render_preview():
    data = request.get_json(silent=True) or {}
    try:
        resume = ResumeData(**data)
    except ValidationError as e:
        return jsonify({"error": "Validation error", "details": e.errors()}), 400

    template_name = f"resume_templates/{resume.template}.html"
    try:
        html_output = render_template(template_name, resume=resume)
        return jsonify({"html": html_output})
    except Exception as e:
        return jsonify({"error": f"Failed to render template: {str(e)}"}), 500

@main_bp.route("/print-view", methods=["POST"])
def print_view():
    data = request.form.to_dict()
    # Fallback to json if sent as payload
    if not data and request.is_json:
        data = request.get_json()
    try:
        resume = ResumeData(**data)
    except Exception:
        resume = ResumeData(**DEFAULT_SAMPLE)

    template_name = f"resume_templates/{resume.template}.html"
    return render_template(template_name, resume=resume, is_print=True)
