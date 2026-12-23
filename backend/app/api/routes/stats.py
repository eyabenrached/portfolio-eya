from datetime import date, timedelta
from typing import Literal

from fastapi import APIRouter, Depends, Request, status
from sqlalchemy import func, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.auth.deps import get_current_admin
from app.core.config import settings
from app.core.rate_limit import RateLimiter, client_ip
from app.database.session import get_db
from app.models import DailyStat

router = APIRouter(prefix="/stats", tags=["Statistiques"])
hit_limiter = RateLimiter(max_calls=30, period_seconds=10 * 60)


@router.post("/{kind}", status_code=status.HTTP_204_NO_CONTENT)
def record(kind: Literal["visit", "cv_download"], request: Request, db: Session = Depends(get_db)):
    if request.cookies.get(settings.cookie_name):  # l'admin connectée n'est pas comptée
        return
    hit_limiter.check(client_ip(request))
    increment = (
        update(DailyStat)
        .where(DailyStat.day == date.today(), DailyStat.kind == kind)
        .values(count=DailyStat.count + 1)
    )
    if db.execute(increment).rowcount == 0:
        try:
            db.add(DailyStat(day=date.today(), kind=kind, count=1))
            db.commit()
            return
        except IntegrityError:  # ligne créée entre-temps par une autre requête
            db.rollback()
            db.execute(increment)
    db.commit()


@router.get("", dependencies=[Depends(get_current_admin)])
def summary(db: Session = Depends(get_db)):
    since = date.today() - timedelta(days=29)

    def totals(kind: str) -> dict[str, int]:
        stmt = select(func.coalesce(func.sum(DailyStat.count), 0)).where(DailyStat.kind == kind)
        return {"total": db.scalar(stmt), "last_30_days": db.scalar(stmt.where(DailyStat.day >= since))}

    return {"visits": totals("visit"), "cv_downloads": totals("cv_download")}
