"""Open a disposable synthetic event on the Linux gateway test stack."""

from datetime import datetime, timedelta, timezone
from importlib import import_module

from CTFd import create_app
from CTFd.config import ServerConfig
from CTFd.models import db
from CTFd.plugins.kn1ghts import config, policy
from CTFd.plugins.kn1ghts.models import RulesRevision


def create_gateway_fixture():
    class GatewayFixture(ServerConfig):
        KN1GHTS_LOCAL_PREVIEW = True

    opened = datetime.now(timezone.utc) - timedelta(minutes=5)
    api = import_module("CTFd.plugins.kn1ghts.api")
    api.START_AT = policy.START_AT = config.START_AT = opened.replace(microsecond=0)
    app = create_app(GatewayFixture)
    with app.app_context():
        if RulesRevision.query.first() is None:
            db.session.add(RulesRevision(body="Synthetic gateway acceptance rules."))
            db.session.commit()
    return app
