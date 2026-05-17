from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

# Docker içindeki Postgres adresimiz
# Kullanıcı: kratos, Şifre: secret, DB: kratos, Host: postgres (Docker servis adı)
SQLALCHEMY_DATABASE_URL = "postgresql://kratos:secret@postgres:5432/kratos"

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Her istekte veritabanını açıp kapatan yardımcı fonksiyon
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
