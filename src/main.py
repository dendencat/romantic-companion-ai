"""
Romantic Companion AI - Main Integration System

This is the main entry point and integration layer for the romantic companion AI system.
It orchestrates all the core components and provides a unified interface for interaction.
"""

import asyncio
import json
import os
import sys
from typing import Dict, List, Optional, Any
from datetime import datetime
from dataclasses import dataclass, asdict
import logging

# Core systems
from .core.affinity_engine import AffinityEngine
from .core.emotion_processor import EmotionalStateMachine
from .core.memory_system import ThreeTierMemorySystem
from .core.personality_core import DynamicPersonalitySystem
from .core.response_generator import AdvancedResponseGenerator
from .core.conversation_flow import ConversationFlowManager

# AI systems
from .ai.sentiment_analyzer import AdvancedSentimentAnalyzer
from .ai.context_manager import ContextualAwarenessEngine

# Interface systems
from .interface.cli import RomanticCompanionCLI

# Data management
from .data.storage import EncryptedDataManager
from .data.models import UserContext, InteractionRecord

# Utilities
from .utils.validators import InputValidator
from .utils.helpers import setup_logging, load_config


@dataclass
class RomanticCompanionConfig:
    """Configuration for the romantic companion AI."""
    
    # Application settings
    app_name: str = "Romantic Companion AI"
    app_version: str = "2.0.0"
    
    # AI personality settings
    ai_name: str = "Aria"
    ai_gender: str = "female"
    ai_age_appearance: int = 25
    
    # System settings
    debug_mode: bool = False
    verbose_logging: bool = False
    auto_save_interval: int = 300  # 5 minutes
    max_memory_items: int = 10000
    
    # Security settings
    encryption_enabled: bool = True
    data_retention_days: int = 365
    
    # Conversation settings
    max_conversation_length: int = 100
    response_delay_min: float = 0.5
    response_delay_max: float = 2.0
    
    # File paths
    data_dir: str = "./data"
    user_data_dir: str = "./data/users"
    logs_dir: str = "./logs"
    config_file: str = "./setting.json"
    
    @classmethod
    def from_file(cls, config_path: str) -> "RomanticCompanionConfig":
        """Load configuration from file."""
        try:
            with open(config_path, 'r') as f:
                config_data = json.load(f)
            
            # Map configuration data to our structure
            config = cls()
            
            # AI configuration
            ai_config = config_data.get("ai_configuration", {})
            config.ai_name = ai_config.get("name", "Aria")
            config.ai_gender = ai_config.get("gender", "female")
            config.ai_age_appearance = ai_config.get("age_appearance", 25)
            
            # Development flags
            dev_flags = config_data.get("development_flags", {})
            config.debug_mode = dev_flags.get("debug_mode", False)
            config.verbose_logging = dev_flags.get("verbose_logging", False)
            
            # Safety settings
            safety_settings = config_data.get("safety_settings", {})
            config.data_retention_days = safety_settings.get("data_retention_days", 365)
            
            return config
            
        except Exception as e:
            logging.warning(f"Failed to load config from {config_path}: {e}")
            return cls()


class RomanticCompanionAI:
    """Main romantic companion AI system that integrates all components."""
    
    def __init__(self, config: RomanticCompanionConfig, user_id: str = "default_user"):
        self.config = config
        self.user_id = user_id
        self.logger = logging.getLogger(__name__)
        
        # Initialize core systems
        self.affinity_engine = AffinityEngine()
        self.emotion_processor = EmotionalStateMachine()
        self.memory_system = ThreeTierMemorySystem()
        self.personality_system = DynamicPersonalitySystem()
        self.response_generator = AdvancedResponseGenerator()
        self.conversation_flow_manager = ConversationFlowManager()
        
        # Initialize AI systems
        self.sentiment_analyzer = AdvancedSentimentAnalyzer()
        self.context_manager = ContextualAwarenessEngine()
        
        # Initialize support systems
        self.data_manager = EncryptedDataManager(
            data_dir=config.user_data_dir,
            encryption_enabled=config.encryption_enabled
        )
        self.input_validator = InputValidator()
        
        # System state
        self.is_initialized = False
        self.current_user_context: Optional[UserContext] = None
        self.interaction_count = 0
        self.last_save_time = datetime.now()
        
        # Connect systems
        self._connect_systems()
        
    def _connect_systems(self):
        """Connect all systems together for integration."""
        
        # Inject dependencies into conversation flow manager
        systems = {
            "sentiment_analyzer": self.sentiment_analyzer,
            "context_manager": self.context_manager,
            "emotion_processor": self.emotion_processor,
            "personality_system": self.personality_system,
            "affinity_engine": self.affinity_engine,
            "memory_system": self.memory_system,
            "response_generator": self.response_generator
        }
        
        self.conversation_flow_manager.inject_systems(systems)
        
        # Set up cross-system references
        self.context_manager.affinity_engine = self.affinity_engine
        
        self.logger.info("All systems connected successfully")
    
    async def initialize(self) -> bool:
        """Initialize the AI system and load user data."""
        try:
            self.logger.info(f"Initializing Romantic Companion AI for user: {self.user_id}")
            
            # Create necessary directories
            os.makedirs(self.config.data_dir, exist_ok=True)
            os.makedirs(self.config.user_data_dir, exist_ok=True)
            os.makedirs(self.config.logs_dir, exist_ok=True)
            
            # Load user context
            await self._load_user_context()
            
            # Initialize systems with user data
            await self._initialize_systems()
            
            self.is_initialized = True
            self.logger.info("AI system initialized successfully")
            
            return True
            
        except Exception as e:
            self.logger.error(f"Failed to initialize AI system: {e}")
            return False
    
    async def _load_user_context(self):
        """Load user context from persistent storage."""
        try:
            context_data = await self.data_manager.load_user_context(self.user_id)
            
            if context_data:
                self.current_user_context = UserContext.from_dict(context_data)
                self.logger.info(f"Loaded existing user context for {self.user_id}")
            else:
                # Create new user context
                self.current_user_context = UserContext(
                    user_id=self.user_id,
                    creation_date=datetime.now(),
                    last_interaction=datetime.now(),
                    total_interactions=0
                )
                self.logger.info(f"Created new user context for {self.user_id}")
                
        except Exception as e:
            self.logger.error(f"Failed to load user context: {e}")
            # Create fallback context
            self.current_user_context = UserContext(
                user_id=self.user_id,
                creation_date=datetime.now(),
                last_interaction=datetime.now(),
                total_interactions=0
            )
    
    async def _initialize_systems(self):
        """Initialize all systems with user data."""
        if not self.current_user_context:
            return
        
        # Initialize personality system
        base_traits = self.current_user_context.personality_state.get("base_traits", {})
        if base_traits:
            self.personality_system = DynamicPersonalitySystem(base_traits)
        
        # Restore system states
        if self.current_user_context.affinity_state:
            self.affinity_engine.affinity = self.affinity_engine.affinity.from_dict(
                self.current_user_context.affinity_state
            )
        
        if self.current_user_context.emotion_state:
            self.emotion_processor = EmotionalStateMachine.from_dict(
                self.current_user_context.emotion_state
            )
        
        if self.current_user_context.memory_state:
            self.memory_system = ThreeTierMemorySystem.from_dict(
                self.current_user_context.memory_state
            )
        
        if self.current_user_context.personality_state:
            self.personality_system = DynamicPersonalitySystem.from_dict(
                self.current_user_context.personality_state
            )
        
        if self.current_user_context.context_state:
            self.context_manager = ContextualAwarenessEngine.from_dict(
                self.current_user_context.context_state
            )
        
        if self.current_user_context.sentiment_state:
            self.sentiment_analyzer = AdvancedSentimentAnalyzer.from_dict(
                self.current_user_context.sentiment_state
            )
        
        if self.current_user_context.conversation_state:
            self.conversation_flow_manager = ConversationFlowManager.from_dict(
                self.current_user_context.conversation_state
            )
        
        # Reconnect systems after restoration
        self._connect_systems()
    
    async def process_user_input(self, user_input: str) -> str:
        """Process user input and generate response."""
        if not self.is_initialized:
            return "I'm still initializing. Please wait a moment."
        
        try:
            # Validate input
            if not self.input_validator.validate_input(user_input):
                return "I'm sorry, I couldn't understand that. Could you please rephrase?"
            
            # Update interaction count
            self.interaction_count += 1
            
            # Update context
            self.context_manager.update_context(user_input)
            
            # Process through conversation flow manager
            response = self.conversation_flow_manager.process_user_input(user_input)
            
            # Record interaction
            await self._record_interaction(user_input, response)
            
            # Auto-save periodically
            if self._should_auto_save():
                await self._save_user_context()
            
            return response
            
        except Exception as e:
            self.logger.error(f"Error processing user input: {e}")
            return "I'm sorry, I encountered an issue. Could you please try again?"
    
    async def start_conversation(self) -> str:
        """Start a new conversation."""
        if not self.is_initialized:
            await self.initialize()
        
        # Start conversation through flow manager
        greeting = self.conversation_flow_manager.start_conversation()
        
        # Record as interaction
        await self._record_interaction("", greeting)
        
        return greeting
    
    async def end_conversation(self) -> str:
        """End current conversation."""
        if not self.is_initialized:
            return "Goodbye!"
        
        # Generate farewell
        farewell = self._generate_farewell()
        
        # Save user context
        await self._save_user_context()
        
        return farewell
    
    def _generate_farewell(self) -> str:
        """Generate appropriate farewell message."""
        farewells = [
            "Thank you for such a wonderful conversation! I really enjoyed our time together.",
            "I've loved talking with you today. Take care, and I hope we can chat again soon!",
            "This has been such a meaningful conversation. Until next time, take care of yourself!",
            "I always treasure our conversations. I'll be here whenever you want to talk again!"
        ]
        
        import random
        return random.choice(farewells)
    
    async def _record_interaction(self, user_input: str, ai_response: str):
        """Record interaction for analytics and learning."""
        try:
            # Create interaction record
            interaction = InteractionRecord(
                user_id=self.user_id,
                timestamp=datetime.now(),
                user_input=user_input,
                ai_response=ai_response,
                context={
                    "affinity_summary": self.affinity_engine.affinity.get_affinity_summary(),
                    "emotional_context": self.emotion_processor.get_emotional_context(),
                    "personality_context": self.personality_system.get_personality_context(),
                    "conversation_analytics": self.conversation_flow_manager.get_conversation_analytics()
                }
            )
            
            # Save interaction
            await self.data_manager.save_interaction(interaction)
            
            # Update user context
            if self.current_user_context:
                self.current_user_context.total_interactions += 1
                self.current_user_context.last_interaction = datetime.now()
            
        except Exception as e:
            self.logger.error(f"Failed to record interaction: {e}")
    
    def _should_auto_save(self) -> bool:
        """Check if auto-save should be triggered."""
        time_since_save = (datetime.now() - self.last_save_time).total_seconds()
        return time_since_save >= self.config.auto_save_interval
    
    async def _save_user_context(self):
        """Save current user context to persistent storage."""
        try:
            if not self.current_user_context:
                return
            
            # Update context with current system states
            self.current_user_context.affinity_state = self.affinity_engine.affinity.to_dict()
            self.current_user_context.emotion_state = self.emotion_processor.to_dict()
            self.current_user_context.memory_state = self.memory_system.to_dict()
            self.current_user_context.personality_state = self.personality_system.to_dict()
            self.current_user_context.context_state = self.context_manager.to_dict()
            self.current_user_context.sentiment_state = self.sentiment_analyzer.to_dict()
            self.current_user_context.conversation_state = self.conversation_flow_manager.to_dict()
            
            # Save to storage
            await self.data_manager.save_user_context(self.current_user_context)
            
            self.last_save_time = datetime.now()
            self.logger.info("User context saved successfully")
            
        except Exception as e:
            self.logger.error(f"Failed to save user context: {e}")
    
    async def get_system_status(self) -> Dict[str, Any]:
        """Get comprehensive system status."""
        try:
            status = {
                "system_info": {
                    "app_name": self.config.app_name,
                    "app_version": self.config.app_version,
                    "ai_name": self.config.ai_name,
                    "user_id": self.user_id,
                    "is_initialized": self.is_initialized,
                    "interaction_count": self.interaction_count
                },
                "relationship_status": {
                    "affinity_summary": self.affinity_engine.affinity.get_affinity_summary(),
                    "relationship_stage": self.affinity_engine.affinity.get_relationship_stage(),
                    "days_together": (datetime.now() - self.current_user_context.creation_date).days if self.current_user_context else 0
                },
                "emotional_status": {
                    "emotional_context": self.emotion_processor.get_emotional_context(),
                    "mood_descriptor": self.emotion_processor.mood.get_mood_descriptor()
                },
                "personality_status": {
                    "personality_context": self.personality_system.get_personality_context(),
                    "trait_descriptors": {
                        trait.value: self.personality_system.personality_model.get_trait_descriptor(trait)
                        for trait in self.personality_system.personality_model.traits
                    }
                },
                "memory_status": {
                    "working_memory_size": len(self.memory_system.working_memory.items),
                    "episodic_memory_size": len(self.memory_system.episodic_memory.items),
                    "semantic_memory_size": len(self.memory_system.semantic_memory.items)
                },
                "conversation_status": self.conversation_flow_manager.get_conversation_analytics(),
                "context_status": {
                    "current_context": self.context_manager.get_response_context_modifiers() if self.context_manager.current_context else None
                }
            }
            
            return status
            
        except Exception as e:
            self.logger.error(f"Failed to get system status: {e}")
            return {"error": str(e)}
    
    async def shutdown(self):
        """Shutdown the AI system gracefully."""
        try:
            self.logger.info("Shutting down Romantic Companion AI...")
            
            # Save final state
            await self._save_user_context()
            
            # Close data manager
            await self.data_manager.close()
            
            self.logger.info("Shutdown complete")
            
        except Exception as e:
            self.logger.error(f"Error during shutdown: {e}")


async def main():
    """Main entry point for the romantic companion AI."""
    try:
        # Set up logging
        setup_logging()
        
        # Load configuration
        config = RomanticCompanionConfig.from_file("setting.json")
        
        # Create AI instance
        ai = RomanticCompanionAI(config)
        
        # Initialize
        if not await ai.initialize():
            print("Failed to initialize AI system")
            return
        
        # Create CLI interface
        cli = RomanticCompanionCLI(ai)
        
        # Start interactive session
        await cli.start_interactive_session()
        
    except KeyboardInterrupt:
        print("\nGoodbye!")
    except Exception as e:
        print(f"Error: {e}")
        logging.error(f"Application error: {e}")


if __name__ == "__main__":
    asyncio.run(main())