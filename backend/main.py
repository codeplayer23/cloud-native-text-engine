from fastapi import (
    FastAPI,
    UploadFile,
    File,
    Depends
)

from fastapi.middleware.cors import CORSMiddleware

from pydantic import BaseModel

import boto3
import uuid
import ollama

from auth.password_handler import (
    hash_password,
    verify_password
)

from auth.jwt_handler import (
    create_access_token
)

from auth.auth_bearer import JWTBearer


# =========================
# FASTAPI APP
# =========================

app = FastAPI()


# =========================
# CORS
# =========================

app.add_middleware(

    CORSMiddleware,

    allow_origins=[
        "http://localhost:5173"
    ],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"],
)


# =========================
# AWS CLIENTS
# =========================

s3 = boto3.client(
    "s3",
    region_name="ap-south-1"
)

dynamodb = boto3.resource(
    "dynamodb",
    region_name="ap-south-1"
)

table = dynamodb.Table(
    "DocumentInsights"
)

users_table = dynamodb.Table(
    "users"
)


# =========================
# CONFIG
# =========================

BUCKET_NAME = "cloud-project-kaisel-s3"


# =========================
# REQUEST MODELS
# =========================

class UserSignup(BaseModel):

    email: str

    password: str


class UserLogin(BaseModel):

    email: str

    password: str


# =========================
# ROOT
# =========================

@app.get("/")
def root():

    return {
        "message":
            "Cloud Native Text Intelligence Engine API"
    }


# =========================
# SIGNUP
# =========================

@app.post("/signup")
def signup(user: UserSignup):

    try:

        existing_user = users_table.get_item(

            Key={
                "email": user.email
            }
        )

        if "Item" in existing_user:

            return {
                "message":
                    "User already exists"
            }

        hashed_password = hash_password(
            user.password
        )

        users_table.put_item(

            Item={

                "email":
                    user.email,

                "password":
                    hashed_password
            }
        )

        return {
            "message":
                "User created successfully"
        }

    except Exception as e:

        print("SIGNUP ERROR:", e)

        return {
            "message": str(e)
        }


# =========================
# LOGIN
# =========================

@app.post("/login")
def login(user: UserLogin):

    try:

        response = users_table.get_item(

            Key={
                "email": user.email
            }
        )

        if "Item" not in response:

            return {
                "message":
                    "User not found"
            }

        stored_user = response["Item"]

        valid_password = verify_password(

            user.password,

            stored_user["password"]
        )

        if not valid_password:

            return {
                "message":
                    "Invalid password"
            }

        token = create_access_token(

            {
                "sub": user.email
            }
        )

        return {

            "access_token":
                token,

            "token_type":
                "bearer"
        }

    except Exception as e:

        print("LOGIN ERROR:", e)

        return {
            "message": str(e)
        }


# =========================
# FILE UPLOAD
# =========================

@app.post("/upload")
async def upload_file(

    user_data = Depends(JWTBearer()),

    file: UploadFile = File(...)
):

    try:

        user_email = user_data["sub"]

        file_id = str(uuid.uuid4())

        file_name = f"{file_id}_{file.filename}"

        contents = await file.read()

        s3.put_object(

            Bucket=BUCKET_NAME,

            Key=file_name,

            Body=contents,

            Metadata={
                "user_email": user_email
            }
        )

        return {

            "message":
                "File uploaded successfully",

            "file_name":
                file_name,

            "user":
                user_email
        }

    except Exception as e:

        print("UPLOAD ERROR:", e)

        return {
            "message": str(e)
        }


# =========================
# GET DOCUMENTS
# =========================

@app.get("/documents")
def get_documents(

    user_data = Depends(JWTBearer())

):

    try:

        user_email = user_data["sub"]

        response = table.scan()

        items = response.get(
            "Items",
            []
        )

        filtered_items = []

        for item in items:

            if (
                item.get("user_email")
                !=
                user_email
            ):
                continue

            if "score" in item:

                try:

                    item["score"] = float(
                        item["score"]
                    )

                except:

                    item["score"] = 0

            filtered_items.append(
                item
            )

        return {
            "documents":
                filtered_items
        }

    except Exception as e:

        print("DOCUMENT ERROR:", e)

        return {
            "documents": [],
            "error": str(e)
        }


# =========================
# GET SINGLE DOCUMENT
# =========================

@app.get("/document/{document_id}")
def get_document(

    document_id: str,

    user_data = Depends(JWTBearer())

):

    try:

        user_email = user_data["sub"]

        response = table.scan()

        items = response.get(
            "Items",
            []
        )

        for item in items:

            if (

                item.get("document_id")
                ==
                document_id

                and

                item.get("user_email")
                ==
                user_email
            ):

                if "score" in item:

                    try:

                        item["score"] = float(
                            item["score"]
                        )

                    except:

                        item["score"] = 0

                return item

        return {
            "message":
                "Document not found"
        }

    except Exception as e:

        print(
            "DOCUMENT DETAIL ERROR:",
            e
        )

        return {
            "message": str(e)
        }


# =========================
# AI CHAT
# =========================

@app.post("/ask/{document_id}")
def ask_ai(

    document_id: str,

    body: dict,

    user_data = Depends(JWTBearer())

):

    try:

        question = body.get(
            "question"
        )

        user_email = user_data["sub"]

        response = table.scan()

        items = response.get(
            "Items",
            []
        )

        document = None

        # FIND DOCUMENT
        for item in items:

            if (

                item.get("document_id")
                ==
                document_id

                and

                item.get("user_email")
                ==
                user_email
            ):

                document = item
                break

        if not document:

            return {
                "answer":
                    "Document not found"
            }

        # CONTEXT
        context = document.get(
            "text_preview",
            ""
        )

        # PROMPT
        prompt = f"""
You are an AI assistant.

Answer the user's question
ONLY using the document below.

DOCUMENT:
{context}

QUESTION:
{question}

ANSWER:
"""

        # OLLAMA AI
        response = ollama.chat(

            model="mistral",

            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        )

        answer = response[
            "message"
        ]["content"]

        return {
            "answer": answer
        }

    except Exception as e:

        print("ASK AI ERROR:", e)

        return {
            "answer": str(e)
        }