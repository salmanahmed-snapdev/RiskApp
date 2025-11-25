import os
import motor.motor_asyncio
from dotenv import load_dotenv

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")

client = motor.motor_asyncio.AsyncIOMotorClient(MONGODB_URI)
db = client.get_database("jolly-rabbit-wiggle")

async def get_database():
    return db

async def ping_server():
    try:
        await client.admin.command('ping')
        return True
    except Exception as e:
        print(e)
        return False