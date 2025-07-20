"""
Unit tests for authentication API routes
"""

import pytest
from unittest.mock import Mock, patch, AsyncMock
from datetime import datetime, timedelta, timezone
from fastapi import status
from fastapi.testclient import TestClient

from api.routes.auth import router
from api.exceptions import AuthenticationError, ValidationError
from auth.authentication import AuthenticationManager


@pytest.mark.unit
class TestAuthRoutes:
    """Test authentication endpoints."""

    def test_register_success(self, test_client: TestClient):
        """Test successful user registration."""
        registration_data = {
            "email": "newuser@example.com",
            "username": "newuser",
            "password": "SecurePassword123!",
            "confirm_password": "SecurePassword123!"
        }

        with patch('api.routes.auth.DatabaseConnection') as mock_db:
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            mock_db.return_value.fetch_one = AsyncMock(return_value=None)
            
            response = test_client.post("/api/auth/register", json=registration_data)
            
            assert response.status_code == status.HTTP_201_CREATED
            data = response.json()
            assert "user_id" in data
            assert data["email"] == registration_data["email"]
            assert data["username"] == registration_data["username"]
            assert "password" not in data

    def test_register_existing_email(self, test_client: TestClient):
        """Test registration with existing email."""
        registration_data = {
            "email": "existing@example.com",
            "username": "newuser",
            "password": "SecurePassword123!",
            "confirm_password": "SecurePassword123!"
        }

        with patch('api.routes.auth.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={"id": "existing_user"})
            
            response = test_client.post("/api/auth/register", json=registration_data)
            
            assert response.status_code == status.HTTP_400_BAD_REQUEST
            assert "already registered" in response.json()["detail"]

    def test_register_password_mismatch(self, test_client: TestClient):
        """Test registration with password mismatch."""
        registration_data = {
            "email": "newuser@example.com",
            "username": "newuser",
            "password": "SecurePassword123!",
            "confirm_password": "DifferentPassword123!"
        }

        response = test_client.post("/api/auth/register", json=registration_data)
        
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "do not match" in response.json()["detail"]

    def test_register_weak_password(self, test_client: TestClient):
        """Test registration with weak password."""
        registration_data = {
            "email": "newuser@example.com",
            "username": "newuser",
            "password": "weak",
            "confirm_password": "weak"
        }

        response = test_client.post("/api/auth/register", json=registration_data)
        
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "password" in response.json()["detail"].lower()

    def test_login_success(self, test_client: TestClient, mock_auth_manager: Mock):
        """Test successful login."""
        login_data = {
            "email": "user@example.com",
            "password": "correctpassword"
        }

        with patch('api.routes.auth.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "user_123",
                "email": "user@example.com",
                "username": "testuser",
                "password_hash": "hashed_password",
                "is_active": True
            })
            
            with patch('api.routes.auth.AuthenticationManager') as mock_auth_class:
                mock_auth_class.return_value.verify_password = Mock(return_value=True)
                mock_auth_class.return_value.create_access_token = Mock(return_value="access_token")
                mock_auth_class.return_value.create_refresh_token = Mock(return_value="refresh_token")
                
                response = test_client.post("/api/auth/login", json=login_data)
                
                assert response.status_code == status.HTTP_200_OK
                data = response.json()
                assert "access_token" in data
                assert "refresh_token" in data
                assert data["token_type"] == "bearer"
                assert "user" in data

    def test_login_invalid_credentials(self, test_client: TestClient):
        """Test login with invalid credentials."""
        login_data = {
            "email": "user@example.com",
            "password": "wrongpassword"
        }

        with patch('api.routes.auth.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "user_123",
                "email": "user@example.com",
                "password_hash": "hashed_password",
                "is_active": True
            })
            
            with patch('api.routes.auth.AuthenticationManager') as mock_auth_class:
                mock_auth_class.return_value.verify_password = Mock(return_value=False)
                
                response = test_client.post("/api/auth/login", json=login_data)
                
                assert response.status_code == status.HTTP_401_UNAUTHORIZED
                assert "Invalid credentials" in response.json()["detail"]

    def test_login_inactive_user(self, test_client: TestClient):
        """Test login with inactive user account."""
        login_data = {
            "email": "inactive@example.com",
            "password": "password"
        }

        with patch('api.routes.auth.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "user_123",
                "email": "inactive@example.com",
                "password_hash": "hashed_password",
                "is_active": False
            })
            
            response = test_client.post("/api/auth/login", json=login_data)
            
            assert response.status_code == status.HTTP_403_FORBIDDEN
            assert "deactivated" in response.json()["detail"]

    def test_logout_success(self, authenticated_client: TestClient):
        """Test successful logout."""
        response = authenticated_client.post("/api/auth/logout")
        
        assert response.status_code == status.HTTP_200_OK
        assert response.json()["message"] == "Successfully logged out"

    def test_refresh_token_success(self, test_client: TestClient):
        """Test successful token refresh."""
        with patch('api.routes.auth.AuthenticationManager') as mock_auth_class:
            mock_auth_class.return_value.verify_refresh_token = AsyncMock(return_value={
                "user_id": "user_123",
                "email": "user@example.com"
            })
            mock_auth_class.return_value.create_access_token = Mock(return_value="new_access_token")
            
            response = test_client.post(
                "/api/auth/refresh",
                json={"refresh_token": "valid_refresh_token"}
            )
            
            assert response.status_code == status.HTTP_200_OK
            data = response.json()
            assert "access_token" in data
            assert data["token_type"] == "bearer"

    def test_refresh_token_invalid(self, test_client: TestClient):
        """Test token refresh with invalid token."""
        with patch('api.routes.auth.AuthenticationManager') as mock_auth_class:
            mock_auth_class.return_value.verify_refresh_token = AsyncMock(
                side_effect=AuthenticationError("Invalid refresh token")
            )
            
            response = test_client.post(
                "/api/auth/refresh",
                json={"refresh_token": "invalid_token"}
            )
            
            assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_verify_email_success(self, test_client: TestClient):
        """Test successful email verification."""
        with patch('api.routes.auth.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "user_123",
                "email": "user@example.com",
                "verification_token": "valid_token",
                "is_verified": False
            })
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            
            response = test_client.post(
                "/api/auth/verify-email",
                json={"token": "valid_token"}
            )
            
            assert response.status_code == status.HTTP_200_OK
            assert "verified" in response.json()["message"]

    def test_verify_email_invalid_token(self, test_client: TestClient):
        """Test email verification with invalid token."""
        with patch('api.routes.auth.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value=None)
            
            response = test_client.post(
                "/api/auth/verify-email",
                json={"token": "invalid_token"}
            )
            
            assert response.status_code == status.HTTP_400_BAD_REQUEST
            assert "Invalid" in response.json()["detail"]

    def test_forgot_password_success(self, test_client: TestClient):
        """Test successful password reset request."""
        with patch('api.routes.auth.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "user_123",
                "email": "user@example.com"
            })
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            
            with patch('api.routes.auth.send_password_reset_email') as mock_send_email:
                mock_send_email.return_value = None
                
                response = test_client.post(
                    "/api/auth/forgot-password",
                    json={"email": "user@example.com"}
                )
                
                assert response.status_code == status.HTTP_200_OK
                assert "email has been sent" in response.json()["message"]
                mock_send_email.assert_called_once()

    def test_forgot_password_nonexistent_email(self, test_client: TestClient):
        """Test password reset with non-existent email."""
        with patch('api.routes.auth.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value=None)
            
            # Should still return 200 for security reasons
            response = test_client.post(
                "/api/auth/forgot-password",
                json={"email": "nonexistent@example.com"}
            )
            
            assert response.status_code == status.HTTP_200_OK
            assert "email has been sent" in response.json()["message"]

    def test_reset_password_success(self, test_client: TestClient):
        """Test successful password reset."""
        with patch('api.routes.auth.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "user_123",
                "email": "user@example.com",
                "reset_token": "valid_reset_token",
                "reset_token_expires": datetime.now(timezone.utc) + timedelta(hours=1)
            })
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            
            with patch('api.routes.auth.AuthenticationManager') as mock_auth_class:
                mock_auth_class.return_value.hash_password = Mock(return_value="new_hashed_password")
                
                response = test_client.post(
                    "/api/auth/reset-password",
                    json={
                        "token": "valid_reset_token",
                        "new_password": "NewSecurePassword123!",
                        "confirm_password": "NewSecurePassword123!"
                    }
                )
                
                assert response.status_code == status.HTTP_200_OK
                assert "reset successfully" in response.json()["message"]

    def test_reset_password_expired_token(self, test_client: TestClient):
        """Test password reset with expired token."""
        with patch('api.routes.auth.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "user_123",
                "email": "user@example.com",
                "reset_token": "expired_token",
                "reset_token_expires": datetime.now(timezone.utc) - timedelta(hours=1)
            })
            
            response = test_client.post(
                "/api/auth/reset-password",
                json={
                    "token": "expired_token",
                    "new_password": "NewSecurePassword123!",
                    "confirm_password": "NewSecurePassword123!"
                }
            )
            
            assert response.status_code == status.HTTP_400_BAD_REQUEST
            assert "expired" in response.json()["detail"]

    @pytest.mark.parametrize("invalid_data,expected_error", [
        ({"email": "invalid-email"}, "valid email"),
        ({"email": ""}, "required"),
        ({"username": ""}, "required"),
        ({"password": ""}, "required"),
        ({"password": "short"}, "at least 8 characters"),
        ({"password": "nouppercaseornumbers"}, "uppercase"),
        ({"password": "NOLOWERCASE123"}, "lowercase"),
        ({"password": "NoNumbers!"}, "number"),
    ])
    def test_register_validation(self, test_client: TestClient, invalid_data: dict, expected_error: str):
        """Test registration input validation."""
        base_data = {
            "email": "test@example.com",
            "username": "testuser",
            "password": "ValidPassword123!",
            "confirm_password": "ValidPassword123!"
        }
        base_data.update(invalid_data)
        
        response = test_client.post("/api/auth/register", json=base_data)
        
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY
        error_detail = str(response.json()["detail"]).lower()
        assert expected_error.lower() in error_detail

    def test_rate_limiting(self, test_client: TestClient):
        """Test rate limiting on authentication endpoints."""
        login_data = {
            "email": "user@example.com",
            "password": "password"
        }

        # Simulate multiple rapid requests
        for i in range(10):
            response = test_client.post("/api/auth/login", json=login_data)
        
        # After multiple attempts, should get rate limited
        response = test_client.post("/api/auth/login", json=login_data)
        assert response.status_code == status.HTTP_429_TOO_MANY_REQUESTS

    def test_cors_headers(self, test_client: TestClient):
        """Test CORS headers on authentication endpoints."""
        response = test_client.options("/api/auth/login")
        
        assert "access-control-allow-origin" in response.headers
        assert "access-control-allow-methods" in response.headers
        assert "access-control-allow-headers" in response.headers