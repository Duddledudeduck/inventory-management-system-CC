import os

from flask import Flask

from .api import api
from .config import BASE_DIR, CONFIGS, Config
from .web import web


def create_app():
    app = Flask(
        __name__,
        static_folder=str(BASE_DIR / "static"),
        template_folder=str(BASE_DIR / "templates"),
    )
    config_class = CONFIGS.get(os.getenv("FLASK_ENV", "development"), Config)
    app.config.from_object(config_class)
    app.register_blueprint(web)
    app.register_blueprint(api)
    return app
