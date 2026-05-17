from fastapi import FastAPI, Depends, HTTPException, Header, UploadFile, File
from pydantic import BaseModel
from typing import Optional, Dict, Any
from minio import Minio
from minio.error import S3Error
import os

app = FastAPI()

# --- MinIO Ayarları ---
MINIO_CLIENT = Minio(
    "minio:9000",
    access_key=os.environ.get("MINIO_ROOT_USER", "admin"),
    secret_key=os.environ.get("MINIO_ROOT_PASSWORD", "password"),
    secure=False
)
BUCKET_NAME = "uploads"

# --- Uygulama Başlarken Çalışır ---
@app.on_event("startup")
def ensure_bucket_exists():
    if not MINIO_CLIENT.bucket_exists(BUCKET_NAME):
        MINIO_CLIENT.make_bucket(BUCKET_NAME)
        print(f"Bucket '{BUCKET_NAME}' oluşturuldu.")

# --- Veri Modelleri ---
class ApplicationUpdate(BaseModel):
    step: int
    form_data: Dict[str, Any]
    status: str = "draft"
    file_path: Optional[str] = None

fake_db = {}

def get_current_user(x_user_id: Optional[str] = Header(None)):
    if not x_user_id: return "test-user-123"
    return x_user_id

# --- Endpointler ---

@app.get("/")
def read_root():
    return {"message": "Sistem Hazır!"}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    try:
        MINIO_CLIENT.put_object(
            BUCKET_NAME,
            file.filename,
            file.file,
            length=-1,
            part_size=10*1024*1024
        )
        return {"filename": file.filename, "message": "Dosya MinIO'ya yüklendi"}
    except S3Error as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/file-url/{filename}")
def get_file_url(filename: str):
    url = MINIO_CLIENT.get_presigned_url("GET", BUCKET_NAME, filename)
    return {"url": url.replace("minio:9000", "localhost:9000")}

@app.post("/save-application")
def save_application(app_data: ApplicationUpdate, user_id: str = Depends(get_current_user)):
    fake_db[user_id] = {
        "step": app_data.step,
        "data": app_data.form_data,
        "status": app_data.status,
        "user_id": user_id,
        "file_path": app_data.file_path
    }
    return {"message": "Kaydedildi", "current_step": app_data.step}

@app.get("/my-application")
def get_my_application(user_id: str = Depends(get_current_user)):
    application = fake_db.get(user_id)
    if not application:
        return {"step": 1, "data": {}, "status": "new"}
    return application

@app.get("/academic/submissions")
def list_submissions(x_user_role: Optional[str] = Header(None)):
    submitted_apps = [v for k, v in fake_db.items() if v.get("status") == "submitted"]
    return submitted_apps
