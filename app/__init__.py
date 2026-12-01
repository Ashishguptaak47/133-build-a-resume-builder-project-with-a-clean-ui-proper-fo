import os
from flask import Flask

def create_app(test_config=None):
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_mapping(
        SECRET_KEY="resumecraft-secret-key-prod-random",
    )

    if test_config:
        app.config.update(test_config)

    from app.routes import main_bp
    app.register_blueprint(main_bp)

    return app
