import boto3
import os
from dotenv import load_dotenv

load_dotenv()

s3 = boto3.client(
    "s3",
    region_name=os.getenv("AWS_REGION")
)

BUCKET_NAME = os.getenv("S3_BUCKET_NAME")


def upload_file_to_s3(file_name, file_content):

    s3.put_object(
        Bucket=BUCKET_NAME,
        Key=file_name,
        Body=file_content
    )

    return f"https://{BUCKET_NAME}.s3.amazonaws.com/{file_name}"