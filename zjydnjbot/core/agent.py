"""
Main agent orchestration logic.
Handles conversation flow, tool calling, and response generation.
"""

import yaml
from pathlib import Path
from typing import Optional, Dict, Any
from rich.console import Console
from rich.markdown import Markdown

from core.llm_client import LLMClient
from core.memory import ConversationMemory
from core.tools import registry

# Import tool modules to register them
import tools.file_tools
import tools.code_tools


console = Console()


class ZjydnjbotAgent:
    """Main agent class for zjydnjbot."""
    
    def __init__(self, config_path: str = "config/config.yaml"):
        """Initialize the agent.
        
        Args:
            config_path: Path to configuration file
        """
        self.config = self._load_config(config_path)
        self.llm = LLMClient(self.config)
        
        agent_config = self.config.get('agent', {})
        self.memory = ConversationMemory(
            max_turns=agent_config.get('max_history_turns', 20),
            context_window=agent_config.get('context_window', 24576)
        )
        
        self.enable_tools = agent_config.get('enable_tools', True)
        self.max_tool_iterations = agent_config.get('max_tool_iterations', 5)
        self.verbose = agent_config.get('verbose', True)
        
        self._setup_system_prompt()
    
    def _load_config(self, config_path: str) -> Dict[str, Any]:
        """Load configuration from YAML file.
        
        Args:
            config_path: Path to config file
            
        Returns:
            Configuration dictionary
        """
        with open(config_path, 'r', encoding='utf-8') as f:
            return yaml.safe_load(f)
    
    def _setup_system_prompt(self):
        """Set up the system prompt for the agent."""
        system_prompt = """你是 zjydnjbot，一个基于 Qwen 模型的智能助手。

你的能力：
- 进行自然的多轮对话
- 使用工具完成各种任务
- 理解和执行复杂的指令

可用工具：
- read_file: 读取文件内容
- write_file: 写入文件内容
- list_directory: 列出目录内容
- search_files: 搜索文件
- execute_python: 执行 Python 代码
- execute_shell: 执行 Shell 命令

请用中文回复，保持友好和专业。当需要使用工具时，请明确说明你要做什么。"""
        
        self.memory.set_system_prompt(system_prompt)
    
    def chat(self, user_input: str) -> str:
        """Process user input and generate response.
        
        Args:
            user_input: User's message
            
        Returns:
            Agent's response
        """
        self.memory.add_user_message(user_input)
        
        tools = registry.get_schemas() if self.enable_tools else None
        messages = self.memory.get_messages()
        
        iteration = 0
        while iteration < self.max_tool_iterations:
            iteration += 1
            
            if self.verbose:
                console.print(f"[dim]Thinking... (iteration {iteration})[/dim]")
            
            response = self.llm.chat(messages, stream=False, tools=tools)
            
            # Simple tool detection (this is a simplified version)
            # In production, you'd parse the actual function calling response
            if self.enable_tools and self._contains_tool_call(response):
                tool_result = self._execute_tool_from_response(response)
                if tool_result:
                    self.memory.add_tool_message("tool", tool_result)
                    messages = self.memory.get_messages()
                    continue
            
            # No more tool calls, return final response
            self.memory.add_assistant_message(response)
            return response
        
        # Max iterations reached
        final_response = "抱歉，达到了最大工具调用次数。请尝试简化您的请求。"
        self.memory.add_assistant_message(final_response)
        return final_response
    
    def _contains_tool_call(self, response: str) -> bool:
        """Check if response contains tool call indication.
        
        Note: This is a placeholder. Real implementation would parse
        the structured function calling response from the LLM.
        
        Args:
            response: LLM response
            
        Returns:
            True if contains tool call
        """
        # Placeholder logic
        return False
    
    def _execute_tool_from_response(self, response: str) -> Optional[str]:
        """Parse and execute tool from response.
        
        Note: This is a placeholder. Real implementation would parse
        the structured function calling response.
        
        Args:
            response: LLM response
            
        Returns:
            Tool execution result or None
        """
        # Placeholder logic
        return None
    
    def chat_interactive(self):
        """Start interactive chat session."""
        console.print("[bold green]zjydnjbot Agent[/bold green]")
        console.print("Type 'exit' or 'quit' to end the conversation\n")
        
        while True:
            try:
                user_input = console.input("[bold blue]You:[/bold blue] ")
                
                if user_input.lower() in ['exit', 'quit', 'q']:
                    console.print("[yellow]Goodbye![/yellow]")
                    break
                
                if not user_input.strip():
                    continue
                
                console.print()
                response = self.chat(user_input)
                
                console.print(f"[bold green]Agent:[/bold green] {response}\n")
                
            except KeyboardInterrupt:
                console.print("\n[yellow]Goodbye![/yellow]")
                break
            except Exception as e:
                console.print(f"[red]Error: {e}[/red]\n")
    
    def save_conversation(self, filepath: str):
        """Save conversation history.
        
        Args:
            filepath: Path to save conversation
        """
        self.memory.save(filepath)
        console.print(f"[green]Conversation saved to {filepath}[/green]")
    
    def load_conversation(self, filepath: str):
        """Load conversation history.
        
        Args:
            filepath: Path to load conversation from
        """
        if self.memory.load(filepath):
            console.print(f"[green]Conversation loaded from {filepath}[/green]")
        else:
            console.print(f"[red]Failed to load conversation[/red]")
