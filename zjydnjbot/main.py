#!/usr/bin/env python3
"""
zjydnjbot - A ClaudeBot-like agent powered by local Qwen models
"""

import sys
import argparse
from pathlib import Path

from rich.console import Console
from core.agent import ZjydnjbotAgent


console = Console()


def main():
    """Main entry point for zjydnjbot."""
    parser = argparse.ArgumentParser(
        description="zjydnjbot - Local LLM-powered Agent"
    )
    parser.add_argument(
        "--config",
        type=str,
        default="config/config.yaml",
        help="Path to configuration file"
    )
    parser.add_argument(
        "--test",
        action="store_true",
        help="Run connection test"
    )
    parser.add_argument(
        "--load",
        type=str,
        help="Load conversation from file"
    )
    
    args = parser.parse_args()
    
    try:
        # Initialize agent
        console.print("[dim]Initializing zjydnjbot...[/dim]")
        agent = ZjydnjbotAgent(config_path=args.config)
        
        if args.test:
            # Run connection test
            console.print("\n[yellow]Testing connection to LLM service...[/yellow]")
            if agent.llm.test_connection():
                console.print("[green]✓ Connection successful![/green]\n")
                
                # Try a simple query
                console.print("[yellow]Testing chat functionality...[/yellow]")
                response = agent.chat("你好")
                console.print(f"[green]Response:[/green] {response}\n")
            else:
                console.print("[red]✗ Connection failed[/red]")
                sys.exit(1)
            return
        
        # Load conversation if specified
        if args.load:
            agent.load_conversation(args.load)
        
        # Start interactive session
        agent.chat_interactive()
        
    except FileNotFoundError as e:
        console.print(f"[red]Error: Configuration file not found: {e}[/red]")
        sys.exit(1)
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")
        sys.exit(1)


if __name__ == "__main__":
    main()
