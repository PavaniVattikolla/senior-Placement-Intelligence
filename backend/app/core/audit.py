import json
from typing import Optional, Any
from sqlalchemy.orm import Session
from app.models.database import AuditLog

def log_audit_event(
    db: Session,
    action: str,
    user_id: Optional[int] = None,
    resource: Optional[str] = None,
    details: Optional[Any] = None,
    ip_address: Optional[str] = None
):
    """
    Records an administrative or security event into the audit_logs database table.
    """
    try:
        details_str = json.dumps(details) if isinstance(details, (dict, list)) else (str(details) if details else None)
        entry = AuditLog(
            user_id=user_id,
            action=action,
            resource=resource,
            ip_address=ip_address,
            details=details_str
        )
        db.add(entry)
        db.commit()
    except Exception as e:
        print(f"Failed to log audit event: {e}")
        db.rollback()
