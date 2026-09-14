from typing import Optional
from pydantic import Field, EmailStr
from fluvius.data import DataModel
import uuid
from .types import AddressType
from datetime import datetime

class SignUpData(DataModel):
    """Data model for user sign-up information."""
    
    username: str = Field(..., description="The username of the new user.", min_length=3, max_length=255)
    email: EmailStr = Field(..., description="The email address of the new user.")
    password: str = Field(..., description="The password for the new user.", min_length=8)
    first_name: Optional[str] = Field(None, description="First name of the user.", max_length=255)
    last_name: Optional[str] = Field(None, description="Last name of the user.", max_length=255)
    phone: Optional[str] = Field(None, description="Phone number of the user.", max_length=50)


class SignInData(DataModel):
    """Data model for user sign-in (login) information."""
    
    username: str = Field(..., description="The username or email of the user.", min_length=3, max_length=255)
    password: str = Field(..., description="The password for the user.", min_length=1)


class SignOutData(DataModel):
    """Data model for user log-out information."""
    session_id: uuid.UUID = Field(None, description="The specific session ID to invalidate (optional).")


class AuthTokenResponse(DataModel):
    """Response data model for authentication tokens."""
    
    access_token: str = Field(..., description="JWT access token.")
    token_type: str = Field(default="Bearer", description="Token type.")
    expires_in: int = Field(..., description="Token expiration time in seconds.")
    user_id: uuid.UUID = Field(..., description="The authenticated user ID.")
    username: str = Field(..., description="The authenticated username.")

class UpdateProfileData(DataModel):
    """Update profile info. Only provided fields are changed."""

    name__family: Optional[str] = Field(None, description="Family name.")
    name__given: Optional[str] = Field(None, description="Given name.")
    name__middle: Optional[str] = Field(None, description="Middle name.")
    name__prefix: Optional[str] = Field(None, description="Name prefix.")
    name__suffix: Optional[str] = Field(None, description="Name suffix.")

    telecom__email: Optional[str] = Field(None, description="Contact email.")
    telecom__phone: Optional[str] = Field(None, description="Contact phone.")

    picture_id: Optional[str] = Field(None, description="Avatar picture ID.")
    birthdate: Optional[datetime] = Field(None, description="Date of birth.")
    gender: Optional[str] = Field(None, description="Gender.")
    preferred_name: Optional[str] = Field(None, description="Preferred display name.")
    default_theme: Optional[str] = Field(None, description="UI theme preference.")
    primary_language: Optional[str] = Field(None, description="Primary language code.")


class CreateAddressData(DataModel):
    """Create a new delivery address for the current profile."""

    name: str = Field(..., description="Nickname, e.g. 'Home', 'Office'.")
    city: str = Field(..., description="City / province.")
    ward: str = Field(..., description="Ward / commune.")
    address_detail: str = Field(..., description="Street, house number, etc.")
    address_type: Optional[AddressType] = Field(
        AddressType.HOME, description="Address type."
    )
    is_default: Optional[bool] = Field(False, description="Set as default address.")

    recipient_name: str = Field(..., description="Name of the person receiving the delivery.")
    recipient_phone: str = Field(..., description="Phone number of the recipient.")
    recipient_email: Optional[str] = Field(None, description="Email of the recipient.")


class UpdateAddressData(DataModel):
    """Update an existing address. Only provided fields are changed."""

    name: Optional[str] = Field(None, description="Nickname.")
    city: Optional[str] = Field(None, description="City / province.")
    ward: Optional[str] = Field(None, description="Ward / commune.")
    address_detail: Optional[str] = Field(None, description="Street, house number, etc.")
    address_type: Optional[AddressType] = Field(None, description="Address type.")
    is_default: Optional[bool] = Field(None, description="Set as default address.")

    recipient_name: Optional[str] = Field(None, description="Name of the recipient.")
    recipient_phone: Optional[str] = Field(None, description="Phone number of the recipient.")
    recipient_email: Optional[str] = Field(None, description="Email of the recipient.")