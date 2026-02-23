import os
import uuid
import json
import base64
from datetime import datetime, timezone, timedelta
from typing import Optional, List
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Depends, Header, Form, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
import jwt as pyjwt
from dotenv import load_dotenv

load_dotenv()

MONGO_URL = os.environ.get("MONGO_URL")
DB_NAME = os.environ.get("DB_NAME", "nocturnal_nourishment")
JWT_SECRET = os.environ.get("JWT_SECRET")
EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

client = None
db = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global client, db
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]
    await db.users.create_index("email", unique=True)
    yield
    client.close()


app = FastAPI(title="Nocturnal Nourishment API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Pydantic Models ---
class UserRegister(BaseModel):
    name: str
    email: str
    password: str


class UserLogin(BaseModel):
    email: str
    password: str


class SocialLoginRequest(BaseModel):
    provider: str
    token: str
    name: str
    email: str


class ScheduleCreate(BaseModel):
    meal_type: str
    time: str
    days: List[str]
    reminder_enabled: bool = True


class ScheduleUpdate(BaseModel):
    meal_type: Optional[str] = None
    time: Optional[str] = None
    days: Optional[List[str]] = None
    reminder_enabled: Optional[bool] = None


class TagUpdateRequest(BaseModel):
    tags: List[dict]


class PhotoUploadRequest(BaseModel):
    image: str


class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None


# --- Auth Helpers ---
def create_token(user_id: str):
    expire = datetime.now(timezone.utc) + timedelta(hours=24)
    return pyjwt.encode({"sub": user_id, "exp": expire}, JWT_SECRET, algorithm="HS256")


async def get_current_user(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = authorization.split(" ")[1]
    try:
        payload = pyjwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        user = await db.users.find_one({"user_id": user_id}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except pyjwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except pyjwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


# --- Health ---
@app.get("/api/health")
async def health():
    return {"status": "ok"}


# --- Auth Endpoints ---
@app.post("/api/auth/register")
async def register(data: UserRegister):
    existing = await db.users.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = str(uuid.uuid4())
    user = {
        "user_id": user_id,
        "name": data.name,
        "email": data.email,
        "password_hash": pwd_context.hash(data.password),
        "provider": "email",
        "total_points": 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(user)
    token = create_token(user_id)
    return {
        "token": token,
        "user": {
            "user_id": user_id,
            "name": data.name,
            "email": data.email,
            "total_points": 0,
        },
    }


@app.post("/api/auth/login")
async def login(data: UserLogin):
    user = await db.users.find_one({"email": data.email})
    if not user or not pwd_context.verify(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token(user["user_id"])
    return {
        "token": token,
        "user": {
            "user_id": user["user_id"],
            "name": user["name"],
            "email": user["email"],
            "total_points": user.get("total_points", 0),
        },
    }


@app.post("/api/auth/social-login")
async def social_login(data: SocialLoginRequest):
    """Stub for social login - simulates Google/Facebook OAuth"""
    existing = await db.users.find_one({"email": data.email})
    if existing:
        token = create_token(existing["user_id"])
        return {
            "token": token,
            "user": {
                "user_id": existing["user_id"],
                "name": existing["name"],
                "email": existing["email"],
                "total_points": existing.get("total_points", 0),
            },
            "message": f"Logged in via {data.provider} (stub)",
        }
    user_id = str(uuid.uuid4())
    user = {
        "user_id": user_id,
        "name": data.name,
        "email": data.email,
        "password_hash": "",
        "provider": data.provider,
        "total_points": 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(user)
    token = create_token(user_id)
    return {
        "token": token,
        "user": {
            "user_id": user_id,
            "name": data.name,
            "email": data.email,
            "total_points": 0,
        },
        "message": f"Registered via {data.provider} (stub)",
    }


@app.get("/api/auth/me")
async def get_me(user=Depends(get_current_user)):
    return user


# --- Photo Endpoints ---
@app.post("/api/photos/upload")
async def upload_photo(data: PhotoUploadRequest, user=Depends(get_current_user)):
    photo_id = str(uuid.uuid4())
    photo = {
        "photo_id": photo_id,
        "user_id": user["user_id"],
        "image_data": data.image,
        "tags": [],
        "analyzed": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.photos.insert_one(photo)
    await db.users.update_one(
        {"user_id": user["user_id"]}, {"$inc": {"total_points": 1}}
    )
    await db.rewards_history.insert_one(
        {
            "user_id": user["user_id"],
            "points": 1,
            "reason": "Photo uploaded",
            "photo_id": photo_id,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
    )
    return {
        "photo_id": photo_id,
        "message": "Photo uploaded successfully",
        "points_earned": 1,
    }


@app.get("/api/photos")
async def get_photos(user=Depends(get_current_user)):
    photos = (
        await db.photos.find({"user_id": user["user_id"]}, {"_id": 0})
        .sort("created_at", -1)
        .to_list(100)
    )
    return photos


@app.get("/api/photos/{photo_id}")
async def get_photo(photo_id: str, user=Depends(get_current_user)):
    photo = await db.photos.find_one(
        {"photo_id": photo_id, "user_id": user["user_id"]}, {"_id": 0}
    )
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")
    return photo


@app.post("/api/photos/{photo_id}/analyze")
async def analyze_photo(photo_id: str, user=Depends(get_current_user)):
    photo = await db.photos.find_one(
        {"photo_id": photo_id, "user_id": user["user_id"]}
    )
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")

    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent

        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"food-analysis-{uuid.uuid4()}",
            system_message=(
                "You are a food nutrition analyst. Analyze food photos and identify "
                "individual food items with their estimated nutritional content. "
                "Always respond with ONLY a valid JSON array. Each object must have: "
                "name (string), description (string), calories (number), protein (number in grams), "
                "carbs (number in grams), fat (number in grams), fiber (number in grams). "
                'Example: [{"name":"Grilled Chicken","description":"Grilled chicken breast, '
                'about 150g","calories":165,"protein":31,"carbs":0,"fat":3.6,"fiber":0}]'
            ),
        ).with_model("gemini", "gemini-3-flash-preview")

        image_content = ImageContent(image_base64=photo["image_data"])
        user_message = UserMessage(
            text="Analyze this food plate photo. Identify each distinct food item visible and estimate its nutritional content per visible serving. Return ONLY a JSON array, no markdown, no explanation.",
            file_contents=[image_content],
        )

        response = await chat.send_message(user_message)
        response_text = response.strip()
        if response_text.startswith("```"):
            lines = response_text.split("\n")
            response_text = "\n".join(lines[1:-1])
        if response_text.startswith("["):
            tags = json.loads(response_text)
        else:
            start = response_text.find("[")
            end = response_text.rfind("]") + 1
            if start != -1 and end > start:
                tags = json.loads(response_text[start:end])
            else:
                tags = [
                    {
                        "name": "Unidentified Food",
                        "description": response_text[:200],
                        "calories": 0,
                        "protein": 0,
                        "carbs": 0,
                        "fat": 0,
                        "fiber": 0,
                    }
                ]

        await db.photos.update_one(
            {"photo_id": photo_id}, {"$set": {"tags": tags, "analyzed": True}}
        )
        return {"photo_id": photo_id, "tags": tags, "analyzed": True}

    except json.JSONDecodeError:
        tags = [
            {
                "name": "Unidentified Food",
                "description": "Could not parse AI response",
                "calories": 0,
                "protein": 0,
                "carbs": 0,
                "fat": 0,
                "fiber": 0,
            }
        ]
        await db.photos.update_one(
            {"photo_id": photo_id}, {"$set": {"tags": tags, "analyzed": True}}
        )
        return {"photo_id": photo_id, "tags": tags, "analyzed": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@app.put("/api/photos/{photo_id}/tags")
async def update_tags(
    photo_id: str, data: TagUpdateRequest, user=Depends(get_current_user)
):
    result = await db.photos.update_one(
        {"photo_id": photo_id, "user_id": user["user_id"]},
        {"$set": {"tags": data.tags}},
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Photo not found")
    return {"message": "Tags updated successfully"}


@app.delete("/api/photos/{photo_id}")
async def delete_photo(photo_id: str, user=Depends(get_current_user)):
    result = await db.photos.delete_one(
        {"photo_id": photo_id, "user_id": user["user_id"]}
    )
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Photo not found")
    return {"message": "Photo deleted successfully"}


# --- Schedule Endpoints ---
@app.post("/api/schedules")
async def create_schedule(data: ScheduleCreate, user=Depends(get_current_user)):
    schedule_id = str(uuid.uuid4())
    schedule = {
        "schedule_id": schedule_id,
        "user_id": user["user_id"],
        "meal_type": data.meal_type,
        "time": data.time,
        "days": data.days,
        "reminder_enabled": data.reminder_enabled,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.schedules.insert_one(schedule)
    return {k: v for k, v in schedule.items() if k != "_id"}


@app.get("/api/schedules")
async def get_schedules(user=Depends(get_current_user)):
    schedules = (
        await db.schedules.find({"user_id": user["user_id"]}, {"_id": 0})
        .sort("time", 1)
        .to_list(100)
    )
    return schedules


@app.put("/api/schedules/{schedule_id}")
async def update_schedule(
    schedule_id: str, data: ScheduleUpdate, user=Depends(get_current_user)
):
    update_data = {k: v for k, v in data.dict().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    result = await db.schedules.update_one(
        {"schedule_id": schedule_id, "user_id": user["user_id"]},
        {"$set": update_data},
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Schedule not found")
    updated = await db.schedules.find_one({"schedule_id": schedule_id}, {"_id": 0})
    return updated


@app.delete("/api/schedules/{schedule_id}")
async def delete_schedule(schedule_id: str, user=Depends(get_current_user)):
    result = await db.schedules.delete_one(
        {"schedule_id": schedule_id, "user_id": user["user_id"]}
    )
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Schedule not found")
    return {"message": "Schedule deleted successfully"}


# --- Rewards ---
@app.get("/api/rewards")
async def get_rewards(user=Depends(get_current_user)):
    user_data = await db.users.find_one(
        {"user_id": user["user_id"]}, {"_id": 0, "total_points": 1}
    )
    history = (
        await db.rewards_history.find({"user_id": user["user_id"]}, {"_id": 0})
        .sort("created_at", -1)
        .to_list(50)
    )
    return {"total_points": user_data.get("total_points", 0), "history": history}


# --- Profile ---
@app.put("/api/profile")
async def update_profile(data: ProfileUpdate, user=Depends(get_current_user)):
    update_data = {}
    if data.name:
        update_data["name"] = data.name
    if data.email:
        existing = await db.users.find_one(
            {"email": data.email, "user_id": {"$ne": user["user_id"]}}
        )
        if existing:
            raise HTTPException(status_code=400, detail="Email already in use")
        update_data["email"] = data.email
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    await db.users.update_one({"user_id": user["user_id"]}, {"$set": update_data})
    updated = await db.users.find_one(
        {"user_id": user["user_id"]}, {"_id": 0, "password_hash": 0}
    )
    return updated
