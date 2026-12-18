import math
from datetime import date, datetime, time
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import case, func, or_
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import (
    Category,
    Complaint,
    ComplaintPriority,
    ComplaintStatus,
    User,
    UserRole,
)
from app.schemas import (
    AdminComplaintUpdate,
    ComplaintCreate,
    ComplaintOut,
    ComplaintUpdate,
    DashboardStats,
    MessageResponse,
    PaginatedComplaints,
)
from app.security import get_current_user, require_admin

router = APIRouter(prefix="/complaints", tags=["Complaints"])

SortOption = Literal[
    "newest", "oldest", "title_asc", "title_desc", "priority_high", "priority_low"
]


def _base_query(db: Session):
    return db.query(Complaint).options(
        joinedload(Complaint.category), joinedload(Complaint.owner)
    )


def _get_complaint_or_404(complaint_id: int, db: Session) -> Complaint:
    complaint = _base_query(db).filter(Complaint.id == complaint_id).first()
    if complaint is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found",
        )
    return complaint


def _ensure_category_exists(category_id: int, db: Session) -> None:
    if db.query(Category).filter(Category.id == category_id).first() is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Selected category does not exist",
        )


@router.post("", response_model=ComplaintOut, status_code=status.HTTP_201_CREATED)
def create_complaint(
    payload: ComplaintCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _ensure_category_exists(payload.category_id, db)

    complaint = Complaint(
        title=payload.title.strip(),
        description=payload.description.strip(),
        location=payload.location.strip(),
        image_url=payload.image_url,
        priority=payload.priority,
        category_id=payload.category_id,
        user_id=current_user.id,
        status=ComplaintStatus.pending,
    )
    db.add(complaint)
    db.commit()
    return _get_complaint_or_404(complaint.id, db)


@router.get("", response_model=PaginatedComplaints)
def list_complaints(
    search: Optional[str] = Query(default=None, max_length=150),
    category_id: Optional[int] = None,
    status_filter: Optional[ComplaintStatus] = Query(default=None, alias="status"),
    priority: Optional[ComplaintPriority] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    sort: SortOption = "newest",
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = _base_query(db)

    if current_user.role != UserRole.admin:
        query = query.filter(Complaint.user_id == current_user.id)

    if search:
        term = search.strip()
        conditions = [Complaint.title.ilike(f"%{term}%")]
        if term.isdigit():
            conditions.append(Complaint.id == int(term))
        query = query.filter(or_(*conditions))

    if category_id is not None:
        query = query.filter(Complaint.category_id == category_id)

    if status_filter is not None:
        query = query.filter(Complaint.status == status_filter)

    if priority is not None:
        query = query.filter(Complaint.priority == priority)

    if date_from is not None:
        query = query.filter(Complaint.created_at >= datetime.combine(date_from, time.min))

    if date_to is not None:
        query = query.filter(Complaint.created_at <= datetime.combine(date_to, time.max))

    total = query.order_by(None).count()

    priority_rank = case(
        (Complaint.priority == ComplaintPriority.high, 3),
        (Complaint.priority == ComplaintPriority.medium, 2),
        else_=1,
    )

    if sort == "oldest":
        query = query.order_by(Complaint.created_at.asc(), Complaint.id.asc())
    elif sort == "title_asc":
        query = query.order_by(Complaint.title.asc(), Complaint.id.asc())
    elif sort == "title_desc":
        query = query.order_by(Complaint.title.desc(), Complaint.id.asc())
    elif sort == "priority_high":
        query = query.order_by(priority_rank.desc(), Complaint.created_at.desc())
    elif sort == "priority_low":
        query = query.order_by(priority_rank.asc(), Complaint.created_at.desc())
    else:
        query = query.order_by(Complaint.created_at.desc(), Complaint.id.desc())

    items = query.offset((page - 1) * page_size).limit(page_size).all()

    return PaginatedComplaints(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=math.ceil(total / page_size) if total else 0,
    )


@router.get("/stats", response_model=DashboardStats)
def complaint_stats(
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    def count_by_status(value: ComplaintStatus) -> int:
        return (
            db.query(func.count(Complaint.id))
            .filter(Complaint.status == value)
            .scalar()
            or 0
        )

    return DashboardStats(
        total_complaints=db.query(func.count(Complaint.id)).scalar() or 0,
        pending=count_by_status(ComplaintStatus.pending),
        in_progress=count_by_status(ComplaintStatus.in_progress),
        resolved=count_by_status(ComplaintStatus.resolved),
        rejected=count_by_status(ComplaintStatus.rejected),
        total_users=db.query(func.count(User.id)).scalar() or 0,
    )


@router.get("/{complaint_id}", response_model=ComplaintOut)
def get_complaint(
    complaint_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    complaint = _get_complaint_or_404(complaint_id, db)

    if current_user.role != UserRole.admin and complaint.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this complaint",
        )
    return complaint


@router.put("/{complaint_id}", response_model=ComplaintOut)
def update_complaint(
    complaint_id: int,
    payload: ComplaintUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    complaint = _get_complaint_or_404(complaint_id, db)

    if complaint.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the owner can edit this complaint",
        )

    if complaint.status != ComplaintStatus.pending:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only pending complaints can be edited",
        )

    data = payload.model_dump(exclude_unset=True)

    if data.get("category_id") is not None:
        _ensure_category_exists(data["category_id"], db)

    for field, value in data.items():
        if value is None and field != "image_url":
            continue
        if isinstance(value, str) and field != "image_url":
            value = value.strip()
        setattr(complaint, field, value)

    db.commit()
    return _get_complaint_or_404(complaint_id, db)


@router.patch("/{complaint_id}/status", response_model=ComplaintOut)
def update_complaint_status(
    complaint_id: int,
    payload: AdminComplaintUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    complaint = _get_complaint_or_404(complaint_id, db)
    data = payload.model_dump(exclude_unset=True)

    if data.get("status") is not None:
        complaint.status = data["status"]
    if data.get("priority") is not None:
        complaint.priority = data["priority"]
    if "admin_remark" in data:
        complaint.admin_remark = data["admin_remark"]

    db.commit()
    return _get_complaint_or_404(complaint_id, db)


@router.delete("/{complaint_id}", response_model=MessageResponse)
def delete_complaint(
    complaint_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    complaint = _get_complaint_or_404(complaint_id, db)
    is_admin = current_user.role == UserRole.admin

    if not is_admin:
        if complaint.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have access to this complaint",
            )
        if complaint.status != ComplaintStatus.pending:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only pending complaints can be deleted",
            )

    db.delete(complaint)
    db.commit()
    return MessageResponse(message="Complaint deleted successfully")