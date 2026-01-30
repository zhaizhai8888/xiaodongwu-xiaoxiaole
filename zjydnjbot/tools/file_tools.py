"""
File operation tools for the agent.
"""

import os
from pathlib import Path
from typing import List
from core.tools import registry


@registry.register(
    name="read_file",
    description="Read contents of a file",
    parameters={
        "type": "object",
        "properties": {
            "filepath": {
                "type": "string",
                "description": "Path to the file to read"
            }
        },
        "required": ["filepath"]
    }
)
def read_file(filepath: str) -> str:
    """Read and return file contents."""
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        return f"File contents of {filepath}:\n{content}"
    except FileNotFoundError:
        return f"Error: File '{filepath}' not found"
    except Exception as e:
        return f"Error reading file: {str(e)}"


@registry.register(
    name="write_file",
    description="Write content to a file",
    parameters={
        "type": "object",
        "properties": {
            "filepath": {
                "type": "string",
                "description": "Path to the file to write"
            },
            "content": {
                "type": "string",
                "description": "Content to write to the file"
            }
        },
        "required": ["filepath", "content"]
    }
)
def write_file(filepath: str, content: str) -> str:
    """Write content to a file."""
    try:
        # Create parent directories if needed
        Path(filepath).parent.mkdir(parents=True, exist_ok=True)
        
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        return f"Successfully wrote to {filepath}"
    except Exception as e:
        return f"Error writing file: {str(e)}"


@registry.register(
    name="list_directory",
    description="List files and directories in a path",
    parameters={
        "type": "object",
        "properties": {
            "directory": {
                "type": "string",
                "description": "Directory path to list"
            }
        },
        "required": ["directory"]
    }
)
def list_directory(directory: str) -> str:
    """List contents of a directory."""
    try:
        path = Path(directory)
        if not path.exists():
            return f"Error: Directory '{directory}' not found"
        
        if not path.is_dir():
            return f"Error: '{directory}' is not a directory"
        
        items = []
        for item in sorted(path.iterdir()):
            item_type = "DIR" if item.is_dir() else "FILE"
            size = f"{item.stat().st_size} bytes" if item.is_file() else ""
            items.append(f"[{item_type}] {item.name} {size}")
        
        return f"Contents of {directory}:\n" + "\n".join(items)
    except Exception as e:
        return f"Error listing directory: {str(e)}"


@registry.register(
    name="search_files",
    description="Search for files matching a pattern",
    parameters={
        "type": "object",
        "properties": {
            "directory": {
                "type": "string",
                "description": "Directory to search in"
            },
            "pattern": {
                "type": "string",
                "description": "File name pattern (e.g., '*.py', 'test_*')"
            }
        },
        "required": ["directory", "pattern"]
    }
)
def search_files(directory: str, pattern: str) -> str:
    """Search for files matching a pattern."""
    try:
        path = Path(directory)
        if not path.exists():
            return f"Error: Directory '{directory}' not found"
        
        matches = list(path.glob(f"**/{pattern}"))
        
        if not matches:
            return f"No files matching '{pattern}' found in {directory}"
        
        result = f"Found {len(matches)} file(s) matching '{pattern}':\n"
        for match in matches:
            result += f"- {match}\n"
        
        return result
    except Exception as e:
        return f"Error searching files: {str(e)}"
