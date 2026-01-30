"""
Code execution tools for the agent.
"""

import subprocess
import sys
from typing import Optional
from core.tools import registry


@registry.register(
    name="execute_python",
    description="Execute Python code and return the output",
    parameters={
        "type": "object",
        "properties": {
            "code": {
                "type": "string",
                "description": "Python code to execute"
            }
        },
        "required": ["code"]
    }
)
def execute_python(code: str) -> str:
    """Execute Python code safely."""
    try:
        # Use subprocess for isolation
        result = subprocess.run(
            [sys.executable, "-c", code],
            capture_output=True,
            text=True,
            timeout=10  # 10 second timeout
        )
        
        output = result.stdout
        if result.stderr:
            output += f"\nErrors:\n{result.stderr}"
        
        return f"Python execution result:\n{output}" if output else "Code executed successfully (no output)"
    except subprocess.TimeoutExpired:
        return "Error: Code execution timed out (10s limit)"
    except Exception as e:
        return f"Error executing Python code: {str(e)}"


@registry.register(
    name="execute_shell",
    description="Execute a shell command and return the output",
    parameters={
        "type": "object",
        "properties": {
            "command": {
                "type": "string",
                "description": "Shell command to execute"
            }
        },
        "required": ["command"]
    }
)
def execute_shell(command: str) -> str:
    """Execute a shell command."""
    try:
        result = subprocess.run(
            command,
            shell=True,
            capture_output=True,
            text=True,
            timeout=30  # 30 second timeout
        )
        
        output = result.stdout
        if result.stderr:
            output += f"\nErrors:\n{result.stderr}"
        
        return f"Shell command result:\n{output}" if output else "Command executed successfully (no output)"
    except subprocess.TimeoutExpired:
        return "Error: Command execution timed out (30s limit)"
    except Exception as e:
        return f"Error executing shell command: {str(e)}"
