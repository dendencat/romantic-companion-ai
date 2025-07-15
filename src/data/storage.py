"""
Encrypted data storage system for the Romantic Companion AI.

This module provides secure, encrypted storage for all user data and system state.
"""

import os
import json
import asyncio
import aiofiles
import hashlib
from typing import Dict, List, Optional, Any
from datetime import datetime
from pathlib import Path
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
import base64
import logging

from .models import UserContext, InteractionRecord, ConversationSession, UserProfile, SystemConfiguration


class EncryptionManager:
    """Manages encryption and decryption of sensitive data."""
    
    def __init__(self, password: str = None):
        self.password = password or "default_romantic_companion_key"
        self.salt = b'romantic_companion_ai_salt_2024'
        self.fernet = self._create_fernet()
        self.logger = logging.getLogger(__name__)
    
    def _create_fernet(self) -> Fernet:
        """Create Fernet encryption instance."""
        password_bytes = self.password.encode()
        
        kdf = PBKDF2HMAC(
            algorithm=hashes.SHA256(),
            length=32,
            salt=self.salt,
            iterations=100000,
        )
        
        key = base64.urlsafe_b64encode(kdf.derive(password_bytes))
        return Fernet(key)
    
    def encrypt_data(self, data: str) -> str:
        """Encrypt string data."""
        try:
            encrypted = self.fernet.encrypt(data.encode())
            return base64.urlsafe_b64encode(encrypted).decode()
        except Exception as e:
            self.logger.error(f"Encryption failed: {e}")
            raise
    
    def decrypt_data(self, encrypted_data: str) -> str:
        """Decrypt string data."""
        try:
            encrypted_bytes = base64.urlsafe_b64decode(encrypted_data.encode())
            decrypted = self.fernet.decrypt(encrypted_bytes)
            return decrypted.decode()
        except Exception as e:
            self.logger.error(f"Decryption failed: {e}")
            raise
    
    def encrypt_json(self, data: Dict[str, Any]) -> str:
        """Encrypt JSON data."""
        json_str = json.dumps(data, ensure_ascii=False)
        return self.encrypt_data(json_str)
    
    def decrypt_json(self, encrypted_data: str) -> Dict[str, Any]:
        """Decrypt JSON data."""
        json_str = self.decrypt_data(encrypted_data)
        return json.loads(json_str)


class EncryptedDataManager:
    """Manages encrypted storage and retrieval of all system data."""
    
    def __init__(self, data_dir: str = "./data", encryption_enabled: bool = True):
        self.data_dir = Path(data_dir)
        self.encryption_enabled = encryption_enabled
        self.encryption_manager = EncryptionManager() if encryption_enabled else None
        self.logger = logging.getLogger(__name__)
        
        # Create necessary directories
        self._create_directories()
        
        # File paths
        self.users_dir = self.data_dir / "users"
        self.interactions_dir = self.data_dir / "interactions"
        self.sessions_dir = self.data_dir / "sessions"
        self.system_dir = self.data_dir / "system"
        self.backups_dir = self.data_dir / "backups"
    
    def _create_directories(self):
        """Create necessary directories."""
        directories = [
            self.data_dir,
            self.data_dir / "users",
            self.data_dir / "interactions",
            self.data_dir / "sessions",
            self.data_dir / "system",
            self.data_dir / "backups"
        ]
        
        for directory in directories:
            directory.mkdir(parents=True, exist_ok=True)
    
    def _get_user_file_path(self, user_id: str) -> Path:
        """Get file path for user context."""
        safe_user_id = self._sanitize_filename(user_id)
        return self.users_dir / f"{safe_user_id}.json"
    
    def _get_interaction_file_path(self, user_id: str, date: datetime) -> Path:
        """Get file path for interaction records."""
        safe_user_id = self._sanitize_filename(user_id)
        date_str = date.strftime("%Y-%m-%d")
        return self.interactions_dir / safe_user_id / f"{date_str}.json"
    
    def _get_session_file_path(self, session_id: str) -> Path:
        """Get file path for session data."""
        safe_session_id = self._sanitize_filename(session_id)
        return self.sessions_dir / f"{safe_session_id}.json"
    
    def _sanitize_filename(self, filename: str) -> str:
        """Sanitize filename for safe filesystem usage."""
        # Remove or replace problematic characters
        safe_chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_"
        sanitized = ''.join(c if c in safe_chars else '_' for c in filename)
        
        # Ensure filename is not empty and not too long
        if not sanitized or len(sanitized) > 50:
            # Create hash-based filename
            hash_obj = hashlib.md5(filename.encode())
            sanitized = hash_obj.hexdigest()[:16]
        
        return sanitized
    
    async def _write_encrypted_file(self, file_path: Path, data: Dict[str, Any]):
        """Write encrypted data to file."""
        try:
            # Ensure directory exists
            file_path.parent.mkdir(parents=True, exist_ok=True)
            
            if self.encryption_enabled and self.encryption_manager:
                encrypted_data = self.encryption_manager.encrypt_json(data)
                content = encrypted_data
            else:
                content = json.dumps(data, indent=2, ensure_ascii=False)
            
            async with aiofiles.open(file_path, 'w', encoding='utf-8') as f:
                await f.write(content)
                
        except Exception as e:
            self.logger.error(f"Failed to write file {file_path}: {e}")
            raise
    
    async def _read_encrypted_file(self, file_path: Path) -> Optional[Dict[str, Any]]:
        """Read encrypted data from file."""
        try:
            if not file_path.exists():
                return None
            
            async with aiofiles.open(file_path, 'r', encoding='utf-8') as f:
                content = await f.read()
            
            if self.encryption_enabled and self.encryption_manager:
                data = self.encryption_manager.decrypt_json(content)
            else:
                data = json.loads(content)
            
            return data
            
        except Exception as e:
            self.logger.error(f"Failed to read file {file_path}: {e}")
            return None
    
    async def save_user_context(self, user_context: UserContext):
        """Save user context to encrypted storage."""
        try:
            file_path = self._get_user_file_path(user_context.user_id)
            data = user_context.to_dict()
            
            await self._write_encrypted_file(file_path, data)
            
            self.logger.info(f"Saved user context for {user_context.user_id}")
            
        except Exception as e:
            self.logger.error(f"Failed to save user context: {e}")
            raise
    
    async def load_user_context(self, user_id: str) -> Optional[Dict[str, Any]]:
        """Load user context from encrypted storage."""
        try:
            file_path = self._get_user_file_path(user_id)
            data = await self._read_encrypted_file(file_path)
            
            if data:
                self.logger.info(f"Loaded user context for {user_id}")
            
            return data
            
        except Exception as e:
            self.logger.error(f"Failed to load user context: {e}")
            return None
    
    async def save_interaction(self, interaction: InteractionRecord):
        """Save interaction record to encrypted storage."""
        try:
            file_path = self._get_interaction_file_path(interaction.user_id, interaction.timestamp)
            
            # Load existing interactions for the day
            existing_data = await self._read_encrypted_file(file_path)
            if existing_data is None:
                existing_data = {"interactions": []}
            
            # Add new interaction
            existing_data["interactions"].append(interaction.to_dict())
            
            # Save updated data
            await self._write_encrypted_file(file_path, existing_data)
            
            self.logger.debug(f"Saved interaction for {interaction.user_id}")
            
        except Exception as e:
            self.logger.error(f"Failed to save interaction: {e}")
            raise
    
    async def load_interactions(self, user_id: str, date: datetime) -> List[InteractionRecord]:
        """Load interactions for a specific user and date."""
        try:
            file_path = self._get_interaction_file_path(user_id, date)
            data = await self._read_encrypted_file(file_path)
            
            if not data or "interactions" not in data:
                return []
            
            interactions = []
            for interaction_data in data["interactions"]:
                interaction = InteractionRecord.from_dict(interaction_data)
                interactions.append(interaction)
            
            return interactions
            
        except Exception as e:
            self.logger.error(f"Failed to load interactions: {e}")
            return []
    
    async def save_session(self, session: ConversationSession):
        """Save conversation session to encrypted storage."""
        try:
            file_path = self._get_session_file_path(session.session_id)
            data = session.to_dict()
            
            await self._write_encrypted_file(file_path, data)
            
            self.logger.info(f"Saved session {session.session_id}")
            
        except Exception as e:
            self.logger.error(f"Failed to save session: {e}")
            raise
    
    async def load_session(self, session_id: str) -> Optional[ConversationSession]:
        """Load conversation session from encrypted storage."""
        try:
            file_path = self._get_session_file_path(session_id)
            data = await self._read_encrypted_file(file_path)
            
            if data:
                session = ConversationSession.from_dict(data)
                self.logger.info(f"Loaded session {session_id}")
                return session
            
            return None
            
        except Exception as e:
            self.logger.error(f"Failed to load session: {e}")
            return None
    
    async def save_system_configuration(self, config: SystemConfiguration):
        """Save system configuration to encrypted storage."""
        try:
            file_path = self.system_dir / "configuration.json"
            data = config.to_dict()
            
            await self._write_encrypted_file(file_path, data)
            
            self.logger.info("Saved system configuration")
            
        except Exception as e:
            self.logger.error(f"Failed to save system configuration: {e}")
            raise
    
    async def load_system_configuration(self) -> Optional[SystemConfiguration]:
        """Load system configuration from encrypted storage."""
        try:
            file_path = self.system_dir / "configuration.json"
            data = await self._read_encrypted_file(file_path)
            
            if data:
                config = SystemConfiguration.from_dict(data)
                self.logger.info("Loaded system configuration")
                return config
            
            return None
            
        except Exception as e:
            self.logger.error(f"Failed to load system configuration: {e}")
            return None
    
    async def list_users(self) -> List[str]:
        """List all user IDs with stored data."""
        try:
            user_files = list(self.users_dir.glob("*.json"))
            user_ids = []
            
            for file_path in user_files:
                # Extract user ID from filename
                filename = file_path.stem
                user_ids.append(filename)
            
            return user_ids
            
        except Exception as e:
            self.logger.error(f"Failed to list users: {e}")
            return []
    
    async def delete_user_data(self, user_id: str):
        """Delete all data for a specific user."""
        try:
            # Delete user context
            user_file = self._get_user_file_path(user_id)
            if user_file.exists():
                user_file.unlink()
            
            # Delete interactions
            safe_user_id = self._sanitize_filename(user_id)
            interactions_dir = self.interactions_dir / safe_user_id
            if interactions_dir.exists():
                for file_path in interactions_dir.glob("*.json"):
                    file_path.unlink()
                interactions_dir.rmdir()
            
            # Delete sessions (need to search for user's sessions)
            for session_file in self.sessions_dir.glob("*.json"):
                session_data = await self._read_encrypted_file(session_file)
                if session_data and session_data.get("user_id") == user_id:
                    session_file.unlink()
            
            self.logger.info(f"Deleted all data for user {user_id}")
            
        except Exception as e:
            self.logger.error(f"Failed to delete user data: {e}")
            raise
    
    async def create_backup(self, backup_name: str = None):
        """Create a backup of all data."""
        try:
            if backup_name is None:
                backup_name = f"backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
            
            backup_dir = self.backups_dir / backup_name
            backup_dir.mkdir(parents=True, exist_ok=True)
            
            # Copy all data directories
            import shutil
            
            for source_dir in [self.users_dir, self.interactions_dir, self.sessions_dir, self.system_dir]:
                if source_dir.exists():
                    dest_dir = backup_dir / source_dir.name
                    shutil.copytree(source_dir, dest_dir, dirs_exist_ok=True)
            
            # Create backup manifest
            manifest = {
                "backup_name": backup_name,
                "created_at": datetime.now().isoformat(),
                "system_version": "2.0.0",
                "encryption_enabled": self.encryption_enabled,
                "user_count": len(await self.list_users())
            }
            
            manifest_path = backup_dir / "manifest.json"
            await self._write_encrypted_file(manifest_path, manifest)
            
            self.logger.info(f"Created backup: {backup_name}")
            
        except Exception as e:
            self.logger.error(f"Failed to create backup: {e}")
            raise
    
    async def restore_backup(self, backup_name: str):
        """Restore data from a backup."""
        try:
            backup_dir = self.backups_dir / backup_name
            
            if not backup_dir.exists():
                raise FileNotFoundError(f"Backup {backup_name} not found")
            
            # Read manifest
            manifest_path = backup_dir / "manifest.json"
            manifest = await self._read_encrypted_file(manifest_path)
            
            if not manifest:
                raise ValueError("Invalid backup: missing manifest")
            
            # Restore data directories
            import shutil
            
            for backup_subdir in backup_dir.iterdir():
                if backup_subdir.is_dir() and backup_subdir.name in ["users", "interactions", "sessions", "system"]:
                    dest_dir = self.data_dir / backup_subdir.name
                    
                    # Remove existing data
                    if dest_dir.exists():
                        shutil.rmtree(dest_dir)
                    
                    # Copy backup data
                    shutil.copytree(backup_subdir, dest_dir)
            
            self.logger.info(f"Restored backup: {backup_name}")
            
        except Exception as e:
            self.logger.error(f"Failed to restore backup: {e}")
            raise
    
    async def get_storage_statistics(self) -> Dict[str, Any]:
        """Get storage usage statistics."""
        try:
            stats = {
                "total_users": len(await self.list_users()),
                "storage_size": 0,
                "file_counts": {
                    "users": 0,
                    "interactions": 0,
                    "sessions": 0,
                    "system": 0
                }
            }
            
            # Calculate storage usage
            for directory in [self.users_dir, self.interactions_dir, self.sessions_dir, self.system_dir]:
                if directory.exists():
                    for file_path in directory.rglob("*.json"):
                        stats["storage_size"] += file_path.stat().st_size
                        
                        # Count files by type
                        if directory == self.users_dir:
                            stats["file_counts"]["users"] += 1
                        elif directory == self.interactions_dir:
                            stats["file_counts"]["interactions"] += 1
                        elif directory == self.sessions_dir:
                            stats["file_counts"]["sessions"] += 1
                        elif directory == self.system_dir:
                            stats["file_counts"]["system"] += 1
            
            # Convert bytes to MB
            stats["storage_size_mb"] = stats["storage_size"] / (1024 * 1024)
            
            return stats
            
        except Exception as e:
            self.logger.error(f"Failed to get storage statistics: {e}")
            return {}
    
    async def cleanup_old_data(self, retention_days: int = 365):
        """Clean up old data based on retention policy."""
        try:
            cutoff_date = datetime.now().timestamp() - (retention_days * 24 * 60 * 60)
            removed_files = 0
            
            # Clean up old interaction files
            for user_dir in self.interactions_dir.iterdir():
                if user_dir.is_dir():
                    for file_path in user_dir.glob("*.json"):
                        if file_path.stat().st_mtime < cutoff_date:
                            file_path.unlink()
                            removed_files += 1
                    
                    # Remove empty directories
                    try:
                        user_dir.rmdir()
                    except OSError:
                        pass  # Directory not empty
            
            # Clean up old session files
            for file_path in self.sessions_dir.glob("*.json"):
                if file_path.stat().st_mtime < cutoff_date:
                    file_path.unlink()
                    removed_files += 1
            
            self.logger.info(f"Cleaned up {removed_files} old files")
            
        except Exception as e:
            self.logger.error(f"Failed to cleanup old data: {e}")
            raise
    
    async def close(self):
        """Close the data manager and perform cleanup."""
        try:
            # Perform any necessary cleanup
            self.logger.info("Data manager closed")
            
        except Exception as e:
            self.logger.error(f"Error during data manager close: {e}")


# Export main classes
__all__ = [
    "EncryptionManager",
    "EncryptedDataManager"
]