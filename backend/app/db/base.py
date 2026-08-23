"""
SQLAlchemy Declarative Base for Project CHRONOS.
All ORM models inherit from this base.
"""
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Shared declarative base for all CHRONOS ORM models."""
    pass
