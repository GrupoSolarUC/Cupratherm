"""Run the project website and the existing Dash dashboard on the same origin.

CUPRATHERM_DASH_APP points to the existing dashboard_v3.py installation.
EXCEL_FOLDER and RADTES_FOLDER are read by that application.
"""

import importlib.util
import os
from pathlib import Path
import sys

from flask import Flask, Response, request, send_from_directory
from werkzeug.middleware.dispatcher import DispatcherMiddleware

SITE = Path(__file__).resolve().parents[1]
DASH_PATH = "/ensayos"


def create_app():
    dashboard_file = Path(os.environ["CUPRATHERM_DASH_APP"]).expanduser().resolve()
    spec = importlib.util.spec_from_file_location("cupratherm_dashboard", dashboard_file)
    if spec is None or spec.loader is None or not dashboard_file.is_file():
        raise RuntimeError("CUPRATHERM_DASH_APP debe apuntar al archivo dashboard_v3.py")

    # The WSGI dispatcher strips the prefix before Flask routes the request.
    os.environ["DASH_REQUESTS_PATHNAME_PREFIX"] = DASH_PATH + "/"
    os.environ["DASH_ROUTES_PATHNAME_PREFIX"] = "/"
    dashboard = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = dashboard
    spec.loader.exec_module(dashboard)

    site = Flask(__name__, static_folder=None)

    @site.get("/")
    def index():
        return send_from_directory(SITE, "index.html")

    @site.get("/js/dashboard-config.js")
    def dashboard_config():
        return Response(
            'window.CUPRATHERM_DASHBOARD_URL = "/ensayos/";',
            content_type="application/javascript; charset=utf-8",
        )

    @site.get("/assets/logo1.png")
    def solar_logo():
        return send_from_directory(SITE / "images", "grupo-solar.png")

    @site.get("/assets/logo2.png")
    def cupratherm_logo():
        return send_from_directory(SITE / "images", "cupratherm.png")

    @site.get("/css/<path:filename>")
    @site.get("/images/<path:filename>")
    @site.get("/js/<path:filename>")
    def static_file(filename):
        folder = request.path.split("/", 2)[1]
        return send_from_directory(SITE / folder, filename)

    site.wsgi_app = DispatcherMiddleware(site.wsgi_app, {DASH_PATH: dashboard.app.server})
    return site


if __name__ == "__main__":
    create_app().run(host="127.0.0.1", port=8050)
