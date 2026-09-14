from datetime import datetime, timedelta, timezone
from fluvius.data import serialize_mapping, UUID_GENR
from fluvius.error import BadRequestError
from .domain import ECOMClientServiceDomain
from ecom_schema.ecom_client.types import UserStatusEnum, UserSourceEnum

from . import datadef
from . import config, logger
import secrets
import uuid
import bcrypt
import jwt
from typing import Optional
from fastapi import Request, HTTPException

Command = ECOMClientServiceDomain.Command

# JWT Configuration
JWT_SECRET_KEY = "your-secret-key-change-in-production"  # Should come from environment
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24


class SignUpCommand(Command):
    """Command to sign up a new user."""

    Data = datadef.SignUpData

    class Meta:
        key = "sign-up"
        description = "Register a new user account in the system."
        resources = ("user",)
        resource_init = True
        auth_required = False

    async def _process(self, agg, stm, payload):
        """
        Process user sign-up.
        
        Args:
            agg: Aggregate instance
            stm: State manager
            payload: SignUpData with username, email, password, first_name, last_name, phone
        
        Yields:
            Response with user_id, username, email, and JWT token
        """

        # Parse and validate input
        try:
            signup_data = serialize_mapping(payload)
            username = signup_data["username"]
            email = signup_data["email"]
            password = signup_data["password"]
            first_name = signup_data["first_name"]
            last_name = signup_data["last_name"]
            phone = signup_data["phone"]    
            existing_user = await agg.check_user_exists(username=username, email=email)
            if existing_user:
                raise BadRequestError(
                        "USER.001",
                        "Username or email already registered. Please use a different username or email."
                    )
            
            # Create user first (before session, due to FK constraint)
            new_user_id = UUID_GENR()
            user_data = await agg.create_user(
                user_id=new_user_id,
                username=username,
                email=email,
                password=password,
                first_name=first_name,
                last_name=last_name,
                phone=phone
            )
            
            # Create session after user exists
            session_id = UUID_GENR()
            await agg.create_session(
                user_id=new_user_id,
                session_id=session_id,
                source=UserSourceEnum.WEB
            )
            
            # Generate JWT token
            # token = await agg.generate_jwt_token(user_id=new_user_id, username=username)

            # Update last login
            await agg.update_last_login(user_id=new_user_id)

            #Generate JWT token
            now = datetime.now(timezone.utc)
            payload = {
                "user_id": str(new_user_id),
                "username": username,
                "session_id": str(session_id),
                "sub": str(new_user_id),
                "preferred_username": username,
                "sid": str(session_id),
                "exp": int((now + timedelta(hours=int(JWT_EXPIRATION_HOURS))).timestamp()),
                "iat": int(now.timestamp()),
                "typ": "Bearer",
                "type": "access",
            }

            token = jwt.encode(payload, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)
            
            response_data = {
                "user_id": str(new_user_id),
                "username": username,
                "email": email,
                "access_token": str(token),
                "token_type": "Bearer",
                "expires_in": int(JWT_EXPIRATION_HOURS) * 3600,
                "session_id": str(session_id)
            }
            
            yield agg.create_response(
                status="success",
                message="Sign-up successful",
                data=response_data,
                _type="user-signup-response"
            )
        except BadRequestError:
            raise
        except Exception as e:
            logger.error(f"Sign-up error: {str(e)}")
            raise BadRequestError(
                "AUTH.005",
                f"Failed to sign up: {str(e)}"
            )



class SignInCommand(Command):
    """Command to sign in a user (login)."""

    Data = datadef.SignInData

    class Meta:
        key = "sign-in"
        description = "Authenticate a user and provide JWT token."
        resource_init = True
        resources = ("user",)
        auth_required = False
        
    async def _process(self, agg, stm, payload):
        """
        Process user sign-in (login).
        
        Args:
            agg: Aggregate instance
            stm: State manager
            payload: SignInData with username and password
        
        Yields:
            Response with JWT token and session information
        """
        try:
            # Parse and validate input
            signin_data = serialize_mapping(payload)
            
            # Find user by username or email
            user_identity = await agg.get_user_identity(username=signin_data["username"])
            if not user_identity:
                raise BadRequestError(
                    "AUTH.001",
                    "Invalid username or email. User not found."
                )
            
            # Verify password
            hash_password = user_identity.password_hash
            verify_result = bcrypt.checkpw(signin_data["password"].encode('utf-8'), hash_password.encode('utf-8'))
            
            if not verify_result:
                raise BadRequestError(
                    "AUTH.002",
                    "Invalid password. Please try again."
                )
            
            user = await agg.get_user(user_id=user_identity.user_id)
            # Check user status
            if user.status != UserStatusEnum.ACTIVE:
                raise BadRequestError(
                    "AUTH.003",
                    f"User account is {user.status.value}. Cannot sign in."
                )
            
            # Create session
            session_id = UUID_GENR()
            await agg.create_session(
                user_id=user._id,
                session_id=session_id,
                source=UserSourceEnum.WEB,
                email=user_identity.telecom__email
            )

            # Generate JWT token
            # token = await agg.generate_jwt_token(user_id=user._id, username=user.username)
            now = datetime.now(timezone.utc)

            payload = {
                "user_id": str(user._id),
                "username": user.username,
                "session_id": str(session_id),
                "sub": str(user._id),
                "preferred_username": user.username,
                "sid": str(session_id),
                "exp": int((now + timedelta(hours=int(JWT_EXPIRATION_HOURS))).timestamp()),
                "iat": int(now.timestamp()),
                "typ": "Bearer",
                "type": "access",
            }

            token = jwt.encode(payload, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)
            
            # Update last login
            await agg.update_last_login(user_id=user._id)
            response_data = {
                "user_id": str(user._id),
                "username": user.username,
                "access_token": str(token),
                "token_type": "Bearer",
                "expires_in": int(JWT_EXPIRATION_HOURS) * 3600,
                "session_id": str(session_id)
            }
            yield agg.create_response(
                status="success",
                message="Sign-in successful",
                data=response_data,
                _type="user-signin-response"
            )
        except BadRequestError:
            raise
        except Exception as e:
            logger.error(f"Sign-in error: {str(e)}")
            raise BadRequestError(
                "AUTH.004",
                f"Failed to sign in: {str(e)}"
            )


class SignOutCommand(Command):
    """Command to log out a user."""

    class Meta:
        key = "sign-out"
        description = "Invalidate user session and log out."
        resources = ("user_session",)
        resource_init = True
        tags = ["user", "session", "auth"]
        auth_required = True

    async def _process(self, agg, stm, payload):
        """
        Process user logout.
        
        Args:
            agg: Aggregate instance
            stm: State manager
            payload: Empty or with additional data
        
        Yields:
            Response confirming logout
        """
        ctx = agg.get_context()        
        auth_header = ctx.authorization
        if not auth_header:
            raise Exception("Missing Authorization header")

        token_payload = auth_header.user
        session_id = token_payload.sid

        session = await agg.invalidate_session(session_id=session_id)
        
        response_data = {
            "user_id": str(session.user_id),
            "session_id": str(session_id),
            "logged_out_at": datetime.now(timezone.utc).isoformat()
        }
        
        yield agg.create_response(
            response_data,
            _type="user-logout-response"
        )

class UpdateProfileCommand(Command):
    """Update the current user's profile info."""

    Data = datadef.UpdateProfileData

    class Meta:
        key = "update-profile"
        description = "Update profile fields for the current user."
        resources = ("profile",)
        resource_init = True
        tags = ["profile"]
        auth_required = True
        policy_required = False

    async def _process(self, agg, stm, payload):
        data = serialize_mapping(payload)
        user_id = agg.get_context().user_id

        result = await agg.update_profile(user_id=user_id, data=data)

        yield agg.create_response(
            serialize_mapping(result),
            _type="profile-service-response",
        )


class CreateAddressCommand(Command):
    """Add a new delivery address to the current user's profile."""

    Data = datadef.CreateAddressData

    class Meta:
        key = "create-address"
        description = "Create a new address for the current profile."
        resources = ("profile-address",)
        resource_init = True
        tags = ["profile", "address"]
        auth_required = True
        policy_required = False

    async def _process(self, agg, stm, payload):
        data = serialize_mapping(payload)
        user_id = agg.get_context().user_id

        result = await agg.create_address(user_id=user_id, data=data)

        yield agg.create_response(
            serialize_mapping(result),
            _type="profile-address-service-response",
        )


class UpdateAddressCommand(Command):
    """Update an existing address belonging to the current user's profile."""

    Data = datadef.UpdateAddressData

    class Meta:
        key = "update-address"
        description = "Update an address for the current user's profile."
        resources = ("address",)
        resource_init = False
        tags = ["profile", "address"]
        auth_required = True
        policy_required = False

    async def _process(self, agg, stm, payload):
        data = serialize_mapping(payload)
        user_id = agg.get_context().user_id
        address_id = agg.get_aggroot().identifier

        result = await agg.update_address(address_id=address_id, user_id=user_id, data=data)

        yield agg.create_response(
            serialize_mapping(result),
            _type="profile-address-service-response",
        )


class RemoveAddressCommand(Command):
    """Remove a delivery address belonging to the current user's profile."""

    class Meta:
        key = "remove-address"
        description = "Remove an address from the current user's profile."
        resources = ("address",)
        resource_init = False
        tags = ["profile", "address"]
        auth_required = True
        policy_required = False

    async def _process(self, agg, stm, payload):
        user_id = agg.get_context().user_id
        address_id = agg.get_aggroot().identifier

        result = await agg.remove_address(address_id=address_id, user_id=user_id)

        yield agg.create_response(
            serialize_mapping(result),
            _type="profile-address-service-response",
        )