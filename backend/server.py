from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
import jwt
import re
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
SECRET_KEY = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ============ MODELS ============

class UserBase(BaseModel):
    email: EmailStr
    username: Optional[str] = None
    profilePicture: Optional[str] = None
    instagramUsername: Optional[str] = None
    gender: Optional[str] = None

class UserCreate(BaseModel):
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserUpdate(BaseModel):
    username: str
    profilePicture: Optional[str] = None
    instagramUsername: Optional[str] = None
    gender: Optional[str] = None

class User(UserBase):
    model_config = ConfigDict(extra="ignore")
    id: str
    createdAt: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class PromptStats(BaseModel):
    impressions: int = 0
    uses: int = 0
    saved: int = 0
    likes: int = 0

class PromptBase(BaseModel):
    title: str
    content: str
    resultImage: Optional[str] = None
    categories: List[str] = ["General"]

class PromptCreate(PromptBase):
    pass

class Prompt(PromptBase):
    model_config = ConfigDict(extra="ignore")
    id: str
    slug: str
    tags: List[str] = []
    metaTitle: str
    metaDescription: str
    author: str
    authorUsername: Optional[str] = None
    stats: PromptStats
    createdAt: str

class StatsUpdate(BaseModel):
    impressions: Optional[int] = None
    uses: Optional[int] = None
    saved: Optional[int] = None
    likes: Optional[int] = None

class ImageUploadResponse(BaseModel):
    image_url: str

class CategoryResponse(BaseModel):
    categories: List[str]

# ============ UTILITIES ============

def generate_slug(title: str) -> str:
    """Generate URL-friendly slug from title"""
    slug = title.lower()
    slug = re.sub(r'[^a-z0-9\s-]', '', slug)
    slug = re.sub(r'[\s-]+', '-', slug)
    return slug.strip('-')

def extract_tags(text: str, max_tags: int = 10) -> List[str]:
    """Extract keywords as tags"""
    words = re.findall(r'\b\w{4,}\b', text.lower())
    common_words = {'with', 'that', 'this', 'from', 'have', 'will', 'your', 'they', 'been', 'were', 'what', 'when', 'where', 'which', 'their', 'about', 'would', 'there', 'could', 'should'}
    tags = [w for w in dict.fromkeys(words) if w not in common_words][:max_tags]
    return tags

def generate_seo_meta(title: str, content: str) -> dict:
    """Auto-generate SEO metadata"""
    slug = generate_slug(title)
    meta_title = title if len(title) <= 60 else title[:57] + '...'
    meta_desc = content if len(content) <= 160 else content[:157] + '...'
    tags = extract_tags(f"{title} {content}")
    
    return {
        'slug': slug,
        'metaTitle': meta_title,
        'metaDescription': meta_desc,
        'tags': tags
    }

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    token = credentials.credentials
    payload = decode_token(token)
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    return user

# ============ AUTH ROUTES ============

@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    hashed_pw = hash_password(user_data.password)
    
    new_user = {
        "id": user_id,
        "email": user_data.email,
        "password": hashed_pw,
        "username": None,
        "profilePicture": None,
        "instagramUsername": None,
        "gender": None,
        "createdAt": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(new_user)
    access_token = create_access_token(data={"sub": user_id})
    
    user_response = User(
        id=user_id,
        email=user_data.email,
        createdAt=new_user["createdAt"]
    )
    
    return Token(access_token=access_token, token_type="bearer", user=user_response)

@api_router.post("/auth/login", response_model=Token)
async def login(login_data: UserLogin):
    user = await db.users.find_one({"email": login_data.email})
    if not user or not verify_password(login_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token(data={"sub": user["id"]})
    
    user_response = User(
        id=user["id"],
        email=user["email"],
        username=user.get("username"),
        profilePicture=user.get("profilePicture"),
        instagramUsername=user.get("instagramUsername"),
        gender=user.get("gender"),
        createdAt=user["createdAt"]
    )
    
    return Token(access_token=access_token, token_type="bearer", user=user_response)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: dict = Depends(get_current_user)):
    return User(**current_user)

@api_router.put("/auth/profile", response_model=User)
async def update_profile(profile_data: UserUpdate, current_user: dict = Depends(get_current_user)):
    update_data = profile_data.model_dump()
    await db.users.update_one(
        {"id": current_user["id"]},
        {"$set": update_data}
    )
    
    updated_user = await db.users.find_one({"id": current_user["id"]}, {"_id": 0})
    return User(**updated_user)

@api_router.post("/upload/image", response_model=ImageUploadResponse)
async def upload_image(file: UploadFile = File(...)):
    """Upload image and convert to base64"""
    try:
        contents = await file.read()
        base64_encoded = base64.b64encode(contents).decode('utf-8')
        image_url = f"data:{file.content_type};base64,{base64_encoded}"
        return ImageUploadResponse(image_url=image_url)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to upload image: {str(e)}")

# ============ PROMPT ROUTES ============

@api_router.get("/prompts", response_model=List[Prompt])
async def get_all_prompts(category: Optional[str] = None):
    query = {}
    if category and category != "All":
        query["categories"] = category
    
    prompts = await db.prompts.find(query, {"_id": 0}).to_list(1000)
    return prompts

@api_router.get("/prompts/{slug}", response_model=Prompt)
async def get_prompt_by_slug(slug: str):
    prompt = await db.prompts.find_one({"slug": slug}, {"_id": 0})
    if not prompt:
        raise HTTPException(status_code=404, detail="Prompt not found")
    
    await db.prompts.update_one(
        {"slug": slug},
        {"$inc": {"stats.impressions": 1}}
    )
    
    return prompt

@api_router.post("/prompts", response_model=Prompt)
async def create_prompt(prompt_data: PromptCreate, current_user: dict = Depends(get_current_user)):
    # Validate max 5 categories
    if len(prompt_data.categories) > 5:
        raise HTTPException(status_code=400, detail="Maximum 5 categories allowed")
    
    seo_meta = generate_seo_meta(prompt_data.title, prompt_data.content)
    
    existing_prompt = await db.prompts.find_one({"slug": seo_meta['slug']})
    if existing_prompt:
        seo_meta['slug'] = f"{seo_meta['slug']}-{str(uuid.uuid4())[:8]}"
    
    prompt_id = str(uuid.uuid4())
    new_prompt = {
        "id": prompt_id,
        "title": prompt_data.title,
        "content": prompt_data.content,
        "resultImage": prompt_data.resultImage,
        "categories": prompt_data.categories,
        "slug": seo_meta['slug'],
        "tags": seo_meta['tags'],
        "metaTitle": seo_meta['metaTitle'],
        "metaDescription": seo_meta['metaDescription'],
        "author": current_user["id"],
        "authorUsername": current_user.get("username", "Anonymous"),
        "stats": {
            "impressions": 0,
            "uses": 0,
            "saved": 0,
            "likes": 0
        },
        "createdAt": datetime.now(timezone.utc).isoformat()
    }
    
    await db.prompts.insert_one(new_prompt)
    return Prompt(**new_prompt)

@api_router.put("/prompts/{prompt_id}/stats")
async def update_prompt_stats(prompt_id: str, stats_data: StatsUpdate):
    update_fields = {}
    if stats_data.impressions is not None:
        update_fields["stats.impressions"] = stats_data.impressions
    if stats_data.uses is not None:
        update_fields["stats.uses"] = stats_data.uses
    if stats_data.saved is not None:
        update_fields["stats.saved"] = stats_data.saved
    if stats_data.likes is not None:
        update_fields["stats.likes"] = stats_data.likes
    
    if update_fields:
        result = await db.prompts.update_one(
            {"id": prompt_id},
            {"$inc": update_fields}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Prompt not found")
    
    return {"message": "Stats updated successfully"}

@api_router.get("/categories", response_model=CategoryResponse)
async def get_all_categories():
    """Get all unique categories from prompts"""
    categories = await db.prompts.distinct("categories")
    default_categories = ["All", "Image", "ChatGPT", "Ads", "SEO", "Art", "General"]
    all_categories = list(dict.fromkeys(default_categories + categories))
    return CategoryResponse(categories=all_categories)

# Include the router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()