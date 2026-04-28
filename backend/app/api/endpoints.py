from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException, Body, status
from fastapi.responses import FileResponse
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.db.base import get_db
from app.models.translation import Translation, User, Preset, EmailVerification, SystemSetting
from app.api.auth import verify_password, get_password_hash, create_access_token
from app.api.deps import get_current_user
from datetime import datetime, timedelta, timezone
import random
import string
import shutil
import os
import uuid
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

router = APIRouter()
engine = TranslatorEngine()

os.makedirs("storage/uploads", exist_ok=True)
os.makedirs("storage/processed", exist_ok=True)

async def send_verification_email(email: str, code: str, db: Session):
    smtp_config = db.query(SystemSetting).filter(SystemSetting.key == "smtp_config").first()
    if not smtp_config:
        # Fallback to environment variables
        host = os.getenv("SMTP_HOST")
        port = os.getenv("SMTP_PORT")
        user = os.getenv("SMTP_USER")
        password = os.getenv("SMTP_PASSWORD")
        sender = os.getenv("SENDER_EMAIL")
        
        if not all([host, port, user, password, sender]):
            return False
        
        config = {
            "host": host,
            "port": int(port),
            "user": user,
            "password": password,
            "sender": sender
        }
    else:
        config = smtp_config.value

    try:
        msg = MIMEMultipart()
        msg['From'] = config['sender']
        msg['To'] = email
        msg['Subject'] = "Your Lumina AI Verification Code"

        body = f"""
        <html>
            <body style="font-family: Arial, sans-serif; background-color: #0c0c0e; color: #ffffff; padding: 40px;">
                <div style="max-width: 600px; margin: 0 auto; background-color: #18181b; border-radius: 20px; padding: 40px; border: 1px solid #2a2a2e;">
                    <h1 style="color: #6366f1; margin-bottom: 24px;">Lumina AI</h1>
                    <p style="font-size: 16px; line-height: 1.5; color: #a1a1aa;">Hello,</p>
                    <p style="font-size: 16px; line-height: 1.5; color: #a1a1aa;">Use the following code to verify your email and complete your signup:</p>
                    <div style="background-color: #0c0c0e; padding: 20px; border-radius: 12px; font-size: 32px; font-weight: 800; text-align: center; letter-spacing: 10px; color: #ffffff; margin: 32px 0;">
                        {code}
                    </div>
                    <p style="font-size: 14px; color: #71717a;">This code will expire in 10 minutes.</p>
                </div>
            </body>
        </html>
        """
        msg.attach(MIMEText(body, 'html'))

        port = int(config['port'])
        if port == 465:
            server = smtplib.SMTP_SSL(config['host'], port)
        else:
            server = smtplib.SMTP(config['host'], port)
            server.starttls()
            
        server.login(config['user'], config['password'])
        server.send_message(msg)
        server.quit()
        return True
    except Exception as e:
        import traceback
        print(f"SMTP Error: {e}")
        print(traceback.format_exc())
        return False

@router.post("/auth/request-code")
async def request_code(email: str = Body(..., embed=True), db: Session = Depends(get_db)):
    # Check if user already exists
    user = db.query(User).filter(User.email == email).first()
    if user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Generate 6-digit OTP
    code = ''.join(random.choices(string.digits, k=6))
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=10)
    
    # Save or update verification code
    verification = db.query(EmailVerification).filter(EmailVerification.email == email).first()
    if verification:
        verification.code = code
        verification.expires_at = expires_at
    else:
        verification = EmailVerification(email=email, code=code, expires_at=expires_at)
        db.add(verification)
    
    db.commit()
    
    # Try sending real email
    email_sent = await send_verification_email(email, code, db)
    
    if not email_sent:
        # Fallback to console delivery
        print("\n" + "="*50)
        print(f" [MOCK EMAIL SERVICE] (SMTP not configured)")
        print(f" To: {email}")
        print(f" Your Lumina AI verification code is: {code}")
        print(f" (Expires in 10 minutes)")
        print("="*50 + "\n")
    
    return {
        "status": "success", 
        "message": "Verification code sent to email" if email_sent else "Verification code printed to console (SMTP not configured)"
    }

@router.get("/admin/smtp")
async def get_smtp_config(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # In a real app, only an admin could access this
    config = db.query(SystemSetting).filter(SystemSetting.key == "smtp_config").first()
    if not config:
        return {
            "host": os.getenv("SMTP_HOST", ""),
            "port": os.getenv("SMTP_PORT", ""),
            "user": os.getenv("SMTP_USER", ""),
            "sender": os.getenv("SENDER_EMAIL", ""),
            "password": ""
        }
    
    val = config.value.copy()
    val["password"] = "********"  # Mask password
    return val

@router.post("/admin/smtp")
async def update_smtp_config(
    data: dict = Body(...), 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # In a real app, only an admin could access this
    existing = db.query(SystemSetting).filter(SystemSetting.key == "smtp_config").first()
    if existing:
        # If password is masked, keep original password
        if data.get("password") == "********":
            data["password"] = existing.value.get("password")
        existing.value = data
    else:
        setting = SystemSetting(key="smtp_config", value=data)
        db.add(setting)
    
    db.commit()
    return {"status": "success", "message": "SMTP configuration updated"}

@router.post("/auth/signup")
async def signup(
    email: str = Body(...), 
    password: str = Body(...), 
    code: str = Body(...), 
    db: Session = Depends(get_db)
):
    # Verify OTP
    verification = db.query(EmailVerification).filter(
        EmailVerification.email == email,
        EmailVerification.code == code
    ).first()

    if not verification:
        raise HTTPException(status_code=400, detail="Invalid verification code")

    if datetime.now(timezone.utc) > verification.expires_at.replace(tzinfo=timezone.utc):
        raise HTTPException(status_code=400, detail="Verification code has expired")

    # Check if user already exists (extra safety)
    user = db.query(User).filter(User.email == email).first()
    if user:
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = User(
        email=email,
        hashed_password=get_password_hash(password),
        settings_json={"theme": "dark", "notifications": True}
    )
    db.add(new_user)

    # Clean up verification record
    db.delete(verification)

    db.commit()
    db.refresh(new_user)
    return {"status": "success", "user": {"email": new_user.email, "id": str(new_user.id)}}

@router.post("/auth/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(data={"sub": str(user.id)})
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/translate")
async def translate_image(
    file: UploadFile = File(...),
    target_lang: str = Form(...),
    source_lang: str = Form("en"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Save uploaded file
    file_id = str(uuid.uuid4())
    filename = file.filename if file.filename else "image.jpg"
    ext = filename.split('.')[-1]
    input_path = f"storage/uploads/{file_id}.{ext}"
    output_path = f"storage/processed/{file_id}.{ext}"
    
    with open(input_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    try:
        # Process image
        metadata = engine.process_image(input_path, output_path, target_lang)
        text_detected = len(metadata) > 0
        
        # Save to DB
        record = Translation(
            user_id=current_user.id,
            source_image=input_path,
            processed_image=output_path,
            source_lang=source_lang,
            target_lang=target_lang,
            metadata_json={"ocr_results_count": len(metadata)},
            status="completed" if text_detected else "no_text_found"
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        
        return {
            "status": "success", 
            "id": str(record.id), 
            "text_detected": text_detected,
            "download_url": f"/api/v1/download/{file_id}.{ext}"
        }
        
    except Exception as e:
        import traceback
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/download/{filename}")
async def download_file(filename: str):
    # Check uploads first if not in processed (for history previews)
    processed_path = f"storage/processed/{filename}"
    uploads_path = f"storage/uploads/{filename}"
    
    if os.path.exists(processed_path):
        return FileResponse(processed_path)
    if os.path.exists(uploads_path):
        return FileResponse(uploads_path)
        
    raise HTTPException(status_code=404, detail="File not found")

@router.get("/history")
async def get_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    translations = db.query(Translation).filter(Translation.user_id == current_user.id).order_by(Translation.created_at.desc()).all()
    return translations

@router.delete("/history/{item_id}")
async def delete_history_item(item_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    item = db.query(Translation).filter(Translation.id == item_id, Translation.user_id == current_user.id).first()
    if item:
        db.delete(item)
        db.commit()
        return {"status": "deleted"}
    raise HTTPException(status_code=404, detail="Item not found")

@router.get("/presets")
async def get_presets(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Preset).filter(Preset.user_id == current_user.id).all()

@router.post("/presets")
async def create_preset(
    name: str = Body(..., embed=True), 
    source_lang: str = Body(..., embed=True), 
    target_lang: str = Body(..., embed=True), 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    preset = Preset(user_id=current_user.id, name=name, source_lang=source_lang, target_lang=target_lang)
    db.add(preset)
    db.commit()
    db.refresh(preset)
    return preset

@router.delete("/presets/{preset_id}")
async def delete_preset(preset_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    preset = db.query(Preset).filter(Preset.id == preset_id, Preset.user_id == current_user.id).first()
    if preset:
        db.delete(preset)
        db.commit()
        return {"status": "deleted"}
    raise HTTPException(status_code=404, detail="Preset not found")

@router.get("/settings")
async def get_settings(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return current_user.settings_json

@router.put("/settings")
async def update_settings(settings: dict = Body(...), db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    current_user.settings_json = settings
    db.commit()
    return current_user.settings_json
