"""
Command Line Interface for the Romantic Companion AI.
"""

import asyncio
import json
import os
import sys
from typing import Dict, Any, Optional
from datetime import datetime
from rich.console import Console
from rich.panel import Panel
from rich.text import Text
from rich.prompt import Prompt, Confirm
from rich.table import Table
from rich.progress import Progress, SpinnerColumn, TextColumn

from ..main import RomanticCompanionAI, RomanticCompanionConfig
from ..utils.helpers import format_timestamp, calculate_time_ago, format_bytes


class RomanticCompanionCLI:
    """Command line interface for the Romantic Companion AI."""
    
    def __init__(self, ai: RomanticCompanionAI):
        self.ai = ai
        self.console = Console()
        self.running = False
        
        # CLI commands
        self.commands = {
            "/help": self.show_help,
            "/status": self.show_status,
            "/stats": self.show_statistics,
            "/save": self.save_data,
            "/load": self.load_data,
            "/reset": self.reset_conversation,
            "/profile": self.show_profile,
            "/quit": self.quit_session,
            "/exit": self.quit_session,
            "/clear": self.clear_screen,
            "/debug": self.toggle_debug,
            "/backup": self.create_backup,
            "/config": self.show_config
        }
        
        self.debug_mode = False
    
    async def start_interactive_session(self):
        """Start interactive CLI session."""
        self.running = True
        
        # Welcome message
        self.show_welcome()
        
        # Start conversation
        greeting = await self.ai.start_conversation()
        self.display_ai_message(greeting)
        
        # Main interaction loop
        while self.running:
            try:
                # Get user input
                user_input = await self.get_user_input()
                
                if not user_input:
                    continue
                
                # Check for commands
                if user_input.startswith('/'):
                    await self.handle_command(user_input)
                    continue
                
                # Show typing indicator
                with self.console.status("[bold green]Typing...", spinner="dots"):
                    await asyncio.sleep(0.5)  # Simulate typing delay
                    response = await self.ai.process_user_input(user_input)
                
                # Display response
                self.display_ai_message(response)
                
            except KeyboardInterrupt:
                self.console.print("\n[yellow]Use /quit to exit properly.[/yellow]")
                continue
            except Exception as e:
                self.console.print(f"[red]Error: {e}[/red]")
                if self.debug_mode:
                    self.console.print_exception()
        
        # Goodbye message
        farewell = await self.ai.end_conversation()
        self.display_ai_message(farewell)
    
    def show_welcome(self):
        """Show welcome message."""
        welcome_text = f"""
        [bold magenta]Welcome to {self.ai.config.app_name}[/bold magenta]
        
        You're now chatting with [bold cyan]{self.ai.config.ai_name}[/bold cyan], your romantic companion.
        
        [dim]Type your message and press Enter to chat.
        Type /help for available commands.
        Type /quit to exit.[/dim]
        """
        
        panel = Panel(
            welcome_text,
            title="🌹 Romantic Companion AI 🌹",
            title_align="center",
            border_style="magenta"
        )
        
        self.console.print(panel)
        self.console.print()
    
    async def get_user_input(self) -> str:
        """Get user input with prompt."""
        try:
            # Create prompt
            prompt_text = f"[bold blue]You:[/bold blue] "
            
            # Get input
            user_input = await asyncio.get_event_loop().run_in_executor(
                None, 
                lambda: Prompt.ask(prompt_text, console=self.console)
            )
            
            return user_input.strip()
            
        except (EOFError, KeyboardInterrupt):
            return "/quit"
    
    def display_ai_message(self, message: str):
        """Display AI message with formatting."""
        # Create AI message panel
        ai_text = Text(message, style="white")
        
        panel = Panel(
            ai_text,
            title=f"💕 {self.ai.config.ai_name}",
            title_align="left",
            border_style="cyan",
            padding=(1, 2)
        )
        
        self.console.print(panel)
        self.console.print()
    
    async def handle_command(self, command: str):
        """Handle CLI commands."""
        command_parts = command.split()
        command_name = command_parts[0].lower()
        
        if command_name in self.commands:
            await self.commands[command_name](command_parts[1:])
        else:
            self.console.print(f"[red]Unknown command: {command_name}[/red]")
            self.console.print("[yellow]Type /help for available commands.[/yellow]")
    
    async def show_help(self, args: list):
        """Show help information."""
        help_text = """
        [bold]Available Commands:[/bold]
        
        [cyan]/help[/cyan] - Show this help message
        [cyan]/status[/cyan] - Show system status
        [cyan]/stats[/cyan] - Show conversation statistics
        [cyan]/profile[/cyan] - Show user profile
        [cyan]/save[/cyan] - Save current state
        [cyan]/load[/cyan] - Load saved state
        [cyan]/reset[/cyan] - Reset conversation
        [cyan]/clear[/cyan] - Clear screen
        [cyan]/debug[/cyan] - Toggle debug mode
        [cyan]/backup[/cyan] - Create data backup
        [cyan]/config[/cyan] - Show configuration
        [cyan]/quit[/cyan] - Exit the application
        
        [dim]Just type normally to chat with your companion![/dim]
        """
        
        panel = Panel(
            help_text,
            title="Help",
            border_style="yellow"
        )
        
        self.console.print(panel)
    
    async def show_status(self, args: list):
        """Show system status."""
        with self.console.status("[bold green]Getting system status...", spinner="dots"):
            status = await self.ai.get_system_status()
        
        if "error" in status:
            self.console.print(f"[red]Error getting status: {status['error']}[/red]")
            return
        
        # Create status table
        table = Table(title="System Status", show_header=True, header_style="bold magenta")
        table.add_column("Component", style="cyan")
        table.add_column("Status", style="green")
        table.add_column("Details", style="white")
        
        # System info
        sys_info = status.get("system_info", {})
        table.add_row(
            "System",
            "✓ Online" if sys_info.get("is_initialized") else "✗ Offline",
            f"Version {sys_info.get('app_version', 'Unknown')}"
        )
        
        # Relationship status
        rel_status = status.get("relationship_status", {})
        rel_stage = rel_status.get("relationship_stage", "Unknown")
        days_together = rel_status.get("days_together", 0)
        table.add_row(
            "Relationship",
            f"Stage: {rel_stage}",
            f"{days_together} days together"
        )
        
        # Memory status
        mem_status = status.get("memory_status", {})
        table.add_row(
            "Memory",
            "Active",
            f"Working: {mem_status.get('working_memory_size', 0)}, "
            f"Episodes: {mem_status.get('episodic_memory_size', 0)}, "
            f"Semantic: {mem_status.get('semantic_memory_size', 0)}"
        )
        
        # Emotional status
        emo_status = status.get("emotional_status", {})
        mood_desc = emo_status.get("mood_descriptor", "Unknown")
        table.add_row(
            "Emotional",
            f"Mood: {mood_desc}",
            "Emotional processing active"
        )
        
        self.console.print(table)
    
    async def show_statistics(self, args: list):
        """Show conversation statistics."""
        with self.console.status("[bold green]Gathering statistics...", spinner="dots"):
            status = await self.ai.get_system_status()
        
        if "error" in status:
            self.console.print(f"[red]Error getting statistics: {status['error']}[/red]")
            return
        
        # Create statistics display
        stats_text = f"""
        [bold]Conversation Statistics[/bold]
        
        [cyan]Total Interactions:[/cyan] {self.ai.interaction_count}
        [cyan]User ID:[/cyan] {self.ai.user_id}
        [cyan]AI Name:[/cyan] {self.ai.config.ai_name}
        
        [bold]Relationship Progress[/bold]
        """
        
        # Add relationship stats
        rel_status = status.get("relationship_status", {})
        affinity_summary = rel_status.get("affinity_summary", {})
        
        if affinity_summary:
            overall_affinity = affinity_summary.get("overall_affinity", 0)
            stats_text += f"\n[cyan]Overall Affinity:[/cyan] {overall_affinity:.1f}%"
            
            # Add dimension breakdown
            dimensions = affinity_summary.get("dimensions", {})
            for dim_name, dim_data in dimensions.items():
                if isinstance(dim_data, dict):
                    value = dim_data.get("value", 0)
                    stats_text += f"\n[cyan]{dim_name.replace('_', ' ').title()}:[/cyan] {value:.1f}"
        
        panel = Panel(
            stats_text,
            title="Statistics",
            border_style="green"
        )
        
        self.console.print(panel)
    
    async def show_profile(self, args: list):
        """Show user profile."""
        if not self.ai.current_user_context:
            self.console.print("[red]No user context available[/red]")
            return
        
        context = self.ai.current_user_context
        
        profile_text = f"""
        [bold]User Profile[/bold]
        
        [cyan]User ID:[/cyan] {context.user_id}
        [cyan]Member Since:[/cyan] {format_timestamp(context.creation_date)}
        [cyan]Last Interaction:[/cyan] {calculate_time_ago(context.last_interaction)}
        [cyan]Total Interactions:[/cyan] {context.total_interactions}
        [cyan]Relationship Duration:[/cyan] {context.get_relationship_duration()} days
        """
        
        panel = Panel(
            profile_text,
            title="Profile",
            border_style="blue"
        )
        
        self.console.print(panel)
    
    async def save_data(self, args: list):
        """Save current data."""
        with self.console.status("[bold green]Saving data...", spinner="dots"):
            await self.ai._save_user_context()
        
        self.console.print("[green]✓ Data saved successfully[/green]")
    
    async def load_data(self, args: list):
        """Load saved data."""
        with self.console.status("[bold green]Loading data...", spinner="dots"):
            await self.ai._load_user_context()
        
        self.console.print("[green]✓ Data loaded successfully[/green]")
    
    async def reset_conversation(self, args: list):
        """Reset conversation."""
        confirm = Confirm.ask("[yellow]Are you sure you want to reset the conversation?[/yellow]")
        
        if confirm:
            # Start new conversation
            greeting = await self.ai.start_conversation()
            self.display_ai_message(greeting)
            self.console.print("[green]✓ Conversation reset[/green]")
        else:
            self.console.print("[yellow]Reset cancelled[/yellow]")
    
    async def quit_session(self, args: list):
        """Quit the session."""
        self.running = False
        self.console.print("[yellow]Ending session...[/yellow]")
    
    async def clear_screen(self, args: list):
        """Clear the screen."""
        self.console.clear()
    
    async def toggle_debug(self, args: list):
        """Toggle debug mode."""
        self.debug_mode = not self.debug_mode
        status = "enabled" if self.debug_mode else "disabled"
        self.console.print(f"[yellow]Debug mode {status}[/yellow]")
    
    async def create_backup(self, args: list):
        """Create data backup."""
        with self.console.status("[bold green]Creating backup...", spinner="dots"):
            try:
                await self.ai.data_manager.create_backup()
                self.console.print("[green]✓ Backup created successfully[/green]")
            except Exception as e:
                self.console.print(f"[red]Backup failed: {e}[/red]")
    
    async def show_config(self, args: list):
        """Show configuration."""
        config_text = f"""
        [bold]Configuration[/bold]
        
        [cyan]App Name:[/cyan] {self.ai.config.app_name}
        [cyan]App Version:[/cyan] {self.ai.config.app_version}
        [cyan]AI Name:[/cyan] {self.ai.config.ai_name}
        [cyan]AI Gender:[/cyan] {self.ai.config.ai_gender}
        [cyan]AI Age:[/cyan] {self.ai.config.ai_age_appearance}
        [cyan]Debug Mode:[/cyan] {self.ai.config.debug_mode}
        [cyan]Encryption:[/cyan] {self.ai.config.encryption_enabled}
        [cyan]Data Directory:[/cyan] {self.ai.config.data_dir}
        """
        
        panel = Panel(
            config_text,
            title="Configuration",
            border_style="magenta"
        )
        
        self.console.print(panel)


# Standalone CLI function
async def run_cli():
    """Run the CLI interface standalone."""
    try:
        # Load configuration
        config = RomanticCompanionConfig.from_file("setting.json")
        
        # Create AI instance
        ai = RomanticCompanionAI(config)
        
        # Initialize
        console = Console()
        
        with console.status("[bold green]Initializing AI system...", spinner="dots"):
            if not await ai.initialize():
                console.print("[red]Failed to initialize AI system[/red]")
                return
        
        # Create CLI interface
        cli = RomanticCompanionCLI(ai)
        
        # Start interactive session
        await cli.start_interactive_session()
        
    except KeyboardInterrupt:
        console.print("\n[yellow]Goodbye![/yellow]")
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")


if __name__ == "__main__":
    asyncio.run(run_cli())