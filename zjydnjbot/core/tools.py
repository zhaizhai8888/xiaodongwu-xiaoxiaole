"""
Tool system for the agent.
Manages tool registration, schema generation, and execution.
"""

from typing import List, Dict, Callable, Any, Optional
import inspect
from functools import wraps


class Tool:
    """Represents a callable tool for the agent."""
    
    def __init__(self, name: str, description: str, func: Callable, parameters: Dict):
        """Initialize tool.
        
        Args:
            name: Tool name
            description: Tool description
            func: Callable function
            parameters: JSON schema for parameters
        """
        self.name = name
        self.description = description
        self.func = func
        self.parameters = parameters
    
    def to_schema(self) -> Dict:
        """Convert tool to OpenAI function schema.
        
        Returns:
            Tool schema dictionary
        """
        return {
            "type": "function",
            "function": {
                "name": self.name,
                "description": self.description,
                "parameters": self.parameters
            }
        }
    
    def execute(self, **kwargs) -> str:
        """Execute the tool function.
        
        Args:
            **kwargs: Tool parameters
            
        Returns:
            Tool execution result as string
        """
        try:
            result = self.func(**kwargs)
            return str(result)
        except Exception as e:
            return f"Tool execution error: {str(e)}"


class ToolRegistry:
    """Registry for managing agent tools."""
    
    def __init__(self):
        """Initialize tool registry."""
        self.tools: Dict[str, Tool] = {}
    
    def register(
        self, 
        name: str, 
        description: str, 
        parameters: Optional[Dict] = None
    ):
        """Decorator to register a function as a tool.
        
        Args:
            name: Tool name
            description: Tool description
            parameters: JSON schema for parameters (auto-generated if None)
            
        Returns:
            Decorator function
        """
        def decorator(func: Callable) -> Callable:
            if parameters is None:
                # Auto-generate schema from function signature
                schema = self._generate_schema(func)
            else:
                schema = parameters
            
            tool = Tool(name, description, func, schema)
            self.tools[name] = tool
            return func
        
        return decorator
    
    def _generate_schema(self, func: Callable) -> Dict:
        """Generate JSON schema from function signature.
        
        Args:
            func: Function to analyze
            
        Returns:
            JSON schema dictionary
        """
        sig = inspect.signature(func)
        properties = {}
        required = []
        
        for param_name, param in sig.parameters.items():
            if param.annotation != inspect.Parameter.empty:
                param_type = self._python_type_to_json_type(param.annotation)
                properties[param_name] = {"type": param_type}
                
                if param.default == inspect.Parameter.empty:
                    required.append(param_name)
        
        return {
            "type": "object",
            "properties": properties,
            "required": required
        }
    
    def _python_type_to_json_type(self, py_type) -> str:
        """Convert Python type to JSON schema type.
        
        Args:
            py_type: Python type
            
        Returns:
            JSON schema type string
        """
        type_map = {
            str: "string",
            int: "integer",
            float: "number",
            bool: "boolean",
            list: "array",
            dict: "object"
        }
        return type_map.get(py_type, "string")
    
    def get_tool(self, name: str) -> Optional[Tool]:
        """Get tool by name.
        
        Args:
            name: Tool name
            
        Returns:
            Tool or None if not found
        """
        return self.tools.get(name)
    
    def get_schemas(self) -> List[Dict]:
        """Get all tool schemas for LLM function calling.
        
        Returns:
            List of tool schemas
        """
        return [tool.to_schema() for tool in self.tools.values()]
    
    def execute(self, tool_name: str, **kwargs) -> str:
        """Execute a tool by name.
        
        Args:
            tool_name: Name of tool to execute
            **kwargs: Tool parameters
            
        Returns:
            Tool execution result
        """
        tool = self.get_tool(tool_name)
        if not tool:
            return f"Error: Tool '{tool_name}' not found"
        
        return tool.execute(**kwargs)
    
    def list_tools(self) -> List[str]:
        """List all available tool names.
        
        Returns:
            List of tool names
        """
        return list(self.tools.keys())


# Global tool registry
registry = ToolRegistry()
