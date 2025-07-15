"""
Input validation utilities for the Romantic Companion AI system.
"""

import re
from typing import Optional, List, Dict, Any
from datetime import datetime
import logging


class InputValidator:
    """Validates user inputs for safety and appropriateness."""
    
    def __init__(self):
        self.logger = logging.getLogger(__name__)
        
        # Content filtering patterns
        self.harmful_patterns = [
            r'\b(kill|murder|suicide|harm|hurt|violence)\b',
            r'\b(hack|exploit|virus|malware)\b',
            r'\b(illegal|drugs|weapons)\b'
        ]
        
        # Inappropriate content patterns
        self.inappropriate_patterns = [
            r'\b(explicit|nsfw|adult|sexual)\b',
            r'\b(underage|minor|child)\b'
        ]
        
        # Length limits
        self.min_length = 1
        self.max_length = 2000
        
        # Spam detection
        self.max_repeated_chars = 10
        self.max_caps_ratio = 0.8
    
    def validate_input(self, user_input: str) -> bool:
        """
        Validate user input for safety and appropriateness.
        
        Args:
            user_input: The input string to validate
            
        Returns:
            bool: True if input is valid, False otherwise
        """
        try:
            # Basic validation
            if not self._validate_length(user_input):
                return False
            
            if not self._validate_content(user_input):
                return False
            
            if not self._validate_spam(user_input):
                return False
            
            return True
            
        except Exception as e:
            self.logger.error(f"Validation error: {e}")
            return False
    
    def _validate_length(self, text: str) -> bool:
        """Validate text length."""
        if not text or len(text.strip()) < self.min_length:
            return False
        
        if len(text) > self.max_length:
            return False
        
        return True
    
    def _validate_content(self, text: str) -> bool:
        """Validate content for harmful or inappropriate material."""
        text_lower = text.lower()
        
        # Check for harmful content
        for pattern in self.harmful_patterns:
            if re.search(pattern, text_lower, re.IGNORECASE):
                self.logger.warning(f"Harmful content detected: {pattern}")
                return False
        
        # Check for inappropriate content
        for pattern in self.inappropriate_patterns:
            if re.search(pattern, text_lower, re.IGNORECASE):
                self.logger.warning(f"Inappropriate content detected: {pattern}")
                return False
        
        return True
    
    def _validate_spam(self, text: str) -> bool:
        """Validate for spam-like characteristics."""
        # Check for excessive repeated characters
        if self._has_excessive_repeated_chars(text):
            return False
        
        # Check for excessive capitals
        if self._has_excessive_caps(text):
            return False
        
        return True
    
    def _has_excessive_repeated_chars(self, text: str) -> bool:
        """Check for excessive repeated characters."""
        count = 1
        prev_char = None
        
        for char in text:
            if char == prev_char:
                count += 1
                if count > self.max_repeated_chars:
                    return True
            else:
                count = 1
                prev_char = char
        
        return False
    
    def _has_excessive_caps(self, text: str) -> bool:
        """Check for excessive capital letters."""
        if not text:
            return False
        
        alpha_chars = sum(1 for c in text if c.isalpha())
        if alpha_chars == 0:
            return False
        
        caps_chars = sum(1 for c in text if c.isupper())
        caps_ratio = caps_chars / alpha_chars
        
        return caps_ratio > self.max_caps_ratio
    
    def sanitize_input(self, user_input: str) -> str:
        """
        Sanitize user input by removing or replacing problematic content.
        
        Args:
            user_input: The input string to sanitize
            
        Returns:
            str: Sanitized input string
        """
        try:
            # Remove excessive whitespace
            sanitized = re.sub(r'\s+', ' ', user_input.strip())
            
            # Remove control characters except newlines and tabs
            sanitized = re.sub(r'[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]', '', sanitized)
            
            # Limit length
            if len(sanitized) > self.max_length:
                sanitized = sanitized[:self.max_length]
            
            return sanitized
            
        except Exception as e:
            self.logger.error(f"Sanitization error: {e}")
            return ""
    
    def validate_user_id(self, user_id: str) -> bool:
        """Validate user ID format."""
        if not user_id:
            return False
        
        # Check length
        if len(user_id) < 3 or len(user_id) > 50:
            return False
        
        # Check characters (alphanumeric, underscore, dash)
        if not re.match(r'^[a-zA-Z0-9_-]+$', user_id):
            return False
        
        return True
    
    def validate_ai_name(self, ai_name: str) -> bool:
        """Validate AI name format."""
        if not ai_name:
            return False
        
        # Check length
        if len(ai_name) < 2 or len(ai_name) > 20:
            return False
        
        # Check characters (letters, spaces, apostrophes)
        if not re.match(r'^[a-zA-Z\s\']+$', ai_name):
            return False
        
        return True
    
    def validate_json_data(self, data: Dict[str, Any]) -> bool:
        """Validate JSON data structure."""
        try:
            # Basic structure validation
            if not isinstance(data, dict):
                return False
            
            # Check for required fields (basic validation)
            if 'version' not in data:
                return False
            
            return True
            
        except Exception:
            return False
    
    def get_validation_errors(self, user_input: str) -> List[str]:
        """
        Get detailed validation errors for user input.
        
        Args:
            user_input: The input string to validate
            
        Returns:
            List[str]: List of validation error messages
        """
        errors = []
        
        try:
            # Check length
            if not user_input or len(user_input.strip()) < self.min_length:
                errors.append("Input is too short")
            elif len(user_input) > self.max_length:
                errors.append(f"Input is too long (maximum {self.max_length} characters)")
            
            # Check content
            text_lower = user_input.lower()
            
            for pattern in self.harmful_patterns:
                if re.search(pattern, text_lower, re.IGNORECASE):
                    errors.append("Input contains harmful content")
                    break
            
            for pattern in self.inappropriate_patterns:
                if re.search(pattern, text_lower, re.IGNORECASE):
                    errors.append("Input contains inappropriate content")
                    break
            
            # Check spam characteristics
            if self._has_excessive_repeated_chars(user_input):
                errors.append("Input contains excessive repeated characters")
            
            if self._has_excessive_caps(user_input):
                errors.append("Input contains excessive capital letters")
            
        except Exception as e:
            errors.append(f"Validation error: {e}")
        
        return errors