import os

DB_DSN = None
POLICY_SCHEMA = None
# POLICY_TABLE = "_policy__tour_service"
ECOM_CLIENT_SCHEMA = "ecom_client"
NAMESPACE = "ecom-client"

# JWT Configuration
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
if not JWT_SECRET_KEY:
    raise RuntimeError("JWT_SECRET_KEY is not set. Add it to env/<TARGET_ENV>/package.env")

JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = int(os.getenv("JWT_EXPIRATION_HOURS", "24"))