import logging
import smtplib
import ssl
from email.message import EmailMessage

from app.core.config import settings

logger = logging.getLogger(__name__)


def send_notification(subject: str, body: str, reply_to: str) -> None:
    """Prévient l'administratrice. Un échec est journalisé sans bloquer le visiteur."""
    if not settings.smtp_host or not settings.notify_email:
        return
    try:
        msg = EmailMessage()
        msg["Subject"] = " ".join(subject.split())  # pas de saut de ligne dans un en-tête
        msg["From"] = settings.smtp_from or settings.smtp_user or settings.notify_email
        msg["To"] = settings.notify_email
        msg["Reply-To"] = reply_to
        msg.set_content(body)

        context = ssl.create_default_context()
        if settings.smtp_port == 465:
            server = smtplib.SMTP_SSL(settings.smtp_host, 465, timeout=10, context=context)
        else:
            server = smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10)
        with server:
            if settings.smtp_port != 465:
                server.starttls(context=context)
            if settings.smtp_user:
                server.login(settings.smtp_user, settings.smtp_password)
            server.send_message(msg)
    except Exception:
        logger.exception("Envoi de la notification email impossible")
