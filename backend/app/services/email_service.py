import json
import logging
import urllib.request

from app.core.config import settings

logger = logging.getLogger(__name__)
BREVO_URL = "https://api.brevo.com/v3/smtp/email"


def send_notification(subject: str, body: str, reply_to: str) -> None:
    """Prévient l'administratrice. Un échec est journalisé sans bloquer le visiteur."""
    missing = [
        name
        for name, value in (
            ("BREVO_API_KEY", settings.brevo_api_key),
            ("MAIL_FROM", settings.mail_from),
            ("NOTIFY_EMAIL", settings.notify_email),
        )
        if not value
    ]
    if missing:
        logger.warning("EMAIL non envoyé, variable(s) manquante(s) : %s", ", ".join(missing))
        return
    payload = {
        "sender": {"email": settings.mail_from, "name": "Portfolio"},
        "to": [{"email": settings.notify_email}],
        "replyTo": {"email": reply_to},
        "subject": " ".join(subject.split()),
        "textContent": body,
    }
    request = urllib.request.Request(
        BREVO_URL,
        data=json.dumps(payload).encode(),
        headers={"api-key": settings.brevo_api_key, "content-type": "application/json"},
    )
    try:
        with urllib.request.urlopen(request, timeout=10) as response:
            logger.warning("EMAIL accepté par Brevo : %s", response.read().decode(errors="replace"))
    except Exception as error:
        detail = error.read().decode(errors="replace") if hasattr(error, "read") else error
        logger.error("EMAIL refusé ou impossible à envoyer : %s", detail)
