import boto3
import json

from decimal import Decimal
from datetime import datetime, UTC
from urllib.parse import unquote_plus

from transformers import pipeline
from sentence_transformers import SentenceTransformer
from PyPDF2 import PdfReader


# =========================
# AWS CLIENTS
# =========================

s3 = boto3.client(
    "s3",
    region_name="ap-south-1"
)

sqs = boto3.client(
    "sqs",
    region_name="ap-south-1"
)

dynamodb = boto3.resource(
    "dynamodb",
    region_name="ap-south-1"
)

table = dynamodb.Table(
    "DocumentInsights"
)


# =========================
# CONFIG
# =========================

QUEUE_URL = "https://sqs.ap-south-1.amazonaws.com/665557889672/text-processing-queue"


# =========================
# LOAD AI MODELS
# =========================

print("Loading NLP models...")

# Sentiment Analysis
sentiment_pipeline = pipeline(
    "sentiment-analysis"
)

# Summarization
summarizer = pipeline(
    "summarization",
    model="facebook/bart-large-cnn"
)

# Embedding Model
embedding_model = SentenceTransformer(
    "all-MiniLM-L6-v2"
)

print("Models loaded successfully")


# =========================
# START WORKER
# =========================

print("Worker started...")
print("Waiting for messages...")


# =========================
# WORKER LOOP
# =========================

while True:

    response = sqs.receive_message(
        QueueUrl=QUEUE_URL,
        MaxNumberOfMessages=1,
        WaitTimeSeconds=10
    )

    messages = response.get(
        "Messages",
        []
    )

    if not messages:

        print("No messages found...")
        continue

    for message in messages:

        receipt_handle = message[
            "ReceiptHandle"
        ]

        body = json.loads(
            message["Body"]
        )

        bucket = body["bucket"]

        # Decode URL encoded key
        key = unquote_plus(
            body["key"]
        )

        print(f"\nProcessing file: {key}")

        try:

            # =========================
            # DOWNLOAD FILE
            # =========================

            local_file = f"/tmp/{key}"

            s3.download_file(
                bucket,
                key,
                local_file
            )

            print("File downloaded from S3")


            # =========================
            # GET FILE METADATA
            # =========================

            metadata_response = s3.head_object(
                Bucket=bucket,
                Key=key
            )

            user_email = metadata_response[
                "Metadata"
            ].get(
                "user_email",
                "unknown"
            )

            print("User:", user_email)


            # =========================
            # EXTRACT PDF TEXT
            # =========================

            extracted_text = ""

            reader = PdfReader(
                local_file
            )

            for page in reader.pages:

                text = page.extract_text()

                if text:

                    extracted_text += text

            print("\nText extracted successfully")


            # =========================
            # SENTIMENT ANALYSIS
            # =========================

            result = sentiment_pipeline(
                extracted_text[:512]
            )

            sentiment = result[0]["label"]

            score = float(
                result[0]["score"]
            )

            print("\nSentiment Analysis:")

            print(result[0])


            # =========================
            # DOCUMENT SUMMARIZATION
            # =========================

            summary_text = ""

            try:

                summary_result = summarizer(
                    extracted_text[:2000],
                    max_length=120,
                    min_length=40,
                    do_sample=False
                )

                summary_text = summary_result[
                    0
                ]["summary_text"]

                print(
                    "\nSummary Generated Successfully"
                )

            except Exception as e:

                print(
                    "\nSummarization failed:"
                )

                print(e)

                summary_text = (
                    "Summary unavailable"
                )


            # =========================
            # GENERATE EMBEDDINGS
            # =========================

            embedding = embedding_model.encode(
                extracted_text[:2000]
            ).tolist()

            # Convert floats to Decimal
            embedding = [
                Decimal(str(x))
                for x in embedding
            ]

            print("\nEmbedding generated")


            # =========================
            # STORE IN DYNAMODB
            # =========================

            table.put_item(

                Item={

                    "document_id":
                        key.split("_")[0],

                    "user_email":
                        user_email,

                    "file_name":
                        key,

                    "sentiment":
                        sentiment,

                    "score":
                        Decimal(str(score)),

                    "summary":
                        summary_text,

                    "embedding":
                        embedding,

                    "text_preview":
                        extracted_text[:500],

                    "processed_at":
                        datetime.now(
                            UTC
                        ).isoformat()
                }
            )

            print(
                "\nStored in DynamoDB successfully"
            )


            # =========================
            # DELETE MESSAGE
            # =========================

            sqs.delete_message(
                QueueUrl=QUEUE_URL,
                ReceiptHandle=receipt_handle
            )

            print(
                "Message deleted successfully"
            )


        except Exception as e:

            print("\nError processing file:")

            print(e)