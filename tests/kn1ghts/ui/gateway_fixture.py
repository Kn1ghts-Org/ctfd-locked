"""Open a disposable synthetic event on the Linux gateway test stack."""

from datetime import datetime, timedelta, timezone
from importlib import import_module

from CTFd import create_app
from CTFd.config import ServerConfig
from CTFd.plugins.kn1ghts import config, policy


def create_gateway_fixture():
    class GatewayFixture(ServerConfig):
        KN1GHTS_LOCAL_PREVIEW = True

    opened = datetime.now(timezone.utc) - timedelta(minutes=5)
    api = import_module("CTFd.plugins.kn1ghts.api")
    api.START_AT = policy.START_AT = config.START_AT = opened.replace(microsecond=0)
    return create_app(GatewayFixture)
