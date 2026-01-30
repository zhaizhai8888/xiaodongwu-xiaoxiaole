"""
Conversation memory management for the agent.
Handles conversation history, context window management, and persistence.
"""

from typing import List, Dict, Optional
import json
from pathlib import Path
from datetime import datetime


class ConversationMemory:
    """Manages conversation history and context for the agent."""
    
    def __init__(self, max_turns: int = 20, context_window: int = 24576):
        """Initialize conversation memory.
        
        Args:
            max_turns: Maximum number of conversation turns to keep
            context_window: Maximum context window in tokens
        """
        self.max_turns = max_turns
        self.context_window = context_window
        self.messages: List[Dict[str, str]] = []
        self.system_prompt: Optional[str] = None
    
    def set_system_prompt(self, prompt: str):
        """Set system prompt for the conversation.
        
        Args:
            prompt: System prompt text
        """
        self.system_prompt = prompt
    
    def add_user_message(self, content: str):
        """Add user message to history.
        
        Args:
            content: User message content
        """
        self.messages.append({
            "role": "user",
            "content": content,
            "timestamp": datetime.now().isoformat()
        })
        self._trim_history()
    
    def add_assistant_message(self, content: str):
        """Add assistant message to history.
        
        Args:
            content: Assistant message content
        """
        self.messages.append({
            "role": "assistant",
            "content": content,
            "timestamp": datetime.now().isoformat()
        })
        self._trim_history()
    
    def add_tool_message(self, tool_name: str, result: str):
        """Add tool execution result to history.
        
        Args:
            tool_name: Name of the executed tool
            result: Tool execution result
        """
        self.messages.append({
            "role": "tool",
            "name": tool_name,
            "content": result,
            "timestamp": datetime.now().isoformat()
        })
        self._trim_history()
    
    def get_messages(self, include_system: bool = True) -> List[Dict[str, str]]:
        """Get conversation messages for API calls.
        
        Args:
            include_system: Whether to include system prompt
            
        Returns:
            List of message dictionaries
        """
        messages = []
        
        if include_system and self.system_prompt:
            messages.append({
                "role": "system",
                "content": self.system_prompt
            })
        
        # Return messages without timestamps for API
        for msg in self.messages:
            messages.append({
                "role": msg["role"],
                "content": msg["content"]
            })
        
        return messages
    
    def _trim_history(self):
        """Trim conversation history to max_turns."""
        if len(self.messages) > self.max_turns * 2:  # *2 for user+assistant pairs
            # Keep the most recent messages
            self.messages = self.messages[-(self.max_turns * 2):]
    
    def clear(self):
        """Clear conversation history."""
        self.messages = []
    
    def save(self, filepath: str):
        """Save conversation to file.
        
        Args:
            filepath: Path to save conversation
        """
        data = {
            "system_prompt": self.system_prompt,
            "messages": self.messages,
            "metadata": {
                "max_turns": self.max_turns,
                "context_window": self.context_window,
                "saved_at": datetime.now().isoformat()
            }
        }
        
        Path(filepath).parent.mkdir(parents=True, exist_ok=True)
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
    
    def load(self, filepath: str) -> bool:
        """Load conversation from file.
        
        Args:
            filepath: Path to load conversation from
            
        Returns:
            True if successful
        """
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            self.system_prompt = data.get('system_prompt')
            self.messages = data.get('messages', [])
            
            metadata = data.get('metadata', {})
            self.max_turns = metadata.get('max_turns', self.max_turns)
            self.context_window = metadata.get('context_window', self.context_window)
            
            return True
        except Exception as e:
            print(f"Failed to load conversation: {e}")
            return False
    
    def get_context_summary(self) -> str:
        """Get a summary of current context.
        
        Returns:
            Summary string
        """
        total_messages = len(self.messages)
        user_messages = sum(1 for m in self.messages if m['role'] == 'user')
        assistant_messages = sum(1 for m in self.messages if m['role'] == 'assistant')
        
        return f"Conversation: {total_messages} messages ({user_messages} user, {assistant_messages} assistant)"
