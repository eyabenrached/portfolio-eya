import json
import logging
import urllib.request

from app.core.config import settings

logger = logging.getLogger(__name__)
BREVO_URL = "https://api.brevo.com/v3/smtp/email"


def send_notification(subject: str, body: str, reply_to: str) -> None:
    """Prévient l'administratrice. Un échec est journalisé sans bloquer le visiteur."""
    if not (settings.brevo_api_key and settings.mail_from and settings.notify_email):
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
        with urllib.request.urlopen(request, timeout=10):
            pass
    except Exception as error:
        detail = error.read().decode(errors="replace") if hasattr(error, "read") else error
        logger.error("Envoi de la notification email impossible : %s", detail)
