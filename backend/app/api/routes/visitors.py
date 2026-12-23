from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth.deps import get_current_admin
from app.core.rate_limit import RateLimiter, client_ip
from app.database.session import get_db
from app.models import Visitor
from app.schemas.content import VisitorCreate, VisitorOut
from app.services.email_service import send_notification

router = APIRouter(prefix="/visitors", tags=["Fiches visiteurs"])
send_limiter = RateLimiter(max_calls=5, period_seconds=10 * 60)
admin = [Depends(get_current_admin)]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_visitor(
    payload: VisitorCreate,
    request: Request,
    tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    """Fiche visiteur publique (limitée à 5 envois / 10 min / IP)."""
    send_limiter.check(client_ip(request))
    if not payload.website:  # un robot reçoit la même réponse, sans enregistrement
        data = payload.model_dump(exclude={"website"})
        data["email"] = str(payload.email)
        db.add(Visitor(**data))
        db.commit()
        tasks.add_task(
            send_notification,
            f"Portfolio : nouvelle fiche visiteur - {payload.name}",
            f"Nom : {payload.name}\nEmail : {payload.email}\nProfil : {payload.profile}\n"
            f"Téléphone : {payload.phone or '-'}\nEntreprise : {payload.company or '-'}\n\n{payload.note}",
            str(payload.email),
        )
    return {"detail": "Fiche enregistrée"}


@router.get("", response_model=list[VisitorOut], dependencies=admin)
def list_visitors(db: Session = Depends(get_db)):
    return list(db.scalars(select(Visitor).order_by(Visitor.created_at.desc(), Visitor.id.desc())))


@router.delete("/{visitor_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=admin)
def delete_visitor(visitor_id: int, db: Session = Depends(get_db)):
    visitor = db.get(Visitor, visitor_id)
    if visitor is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Fiche introuvable")
    db.delete(visitor)
    db.commit()
