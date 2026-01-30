"""
LLM Client for Xinference and vLLM integration.
Provides OpenAI-compatible API client for local models.
"""

from typing import List, Dict, Optional, Iterator, Any
import httpx
from openai import OpenAI


class LLMClient:
    """Client for interacting with vLLM and Xinference services."""
    
    def __init__(self, config: Dict[str, Any]):
        """Initialize LLM client with configuration.
        
        Args:
            config: Configuration dictionary with llm settings
        """
        self.config = config
        llm_config = config.get('llm', {})
        
        # vLLM client for chat
        self.vllm_client = OpenAI(
            base_url=llm_config.get('vllm_url', 'http://192.168.2.96:8000/v1'),
            api_key="EMPTY"  # vLLM doesn't require API key
        )
        self.model = llm_config.get('vllm_model', 'qwen')
        
        # Xinference client for reranking
        self.xinference_client = OpenAI(
            base_url=llm_config.get('xinference_url', 'http://192.168.2.96:9997/v1'),
            api_key="EMPTY"
        )
        self.rerank_model = llm_config.get('rerank_model', 'bce-reranker-base_v1')
        
        # Generation parameters
        self.temperature = llm_config.get('temperature', 0.7)
        self.max_tokens = llm_config.get('max_tokens', 2048)
        self.top_p = llm_config.get('top_p', 0.9)
        self.stream = llm_config.get('stream', True)
    
    def chat(
        self, 
        messages: List[Dict[str, str]], 
        stream: Optional[bool] = None,
        tools: Optional[List[Dict]] = None
    ) -> str:
        """Generate chat completion.
        
        Args:
            messages: List of message dictionaries with 'role' and 'content'
            stream: Whether to stream response (default: self.stream)
            tools: Optional list of tool definitions for function calling
            
        Returns:
            Generated response text
        """
        stream = stream if stream is not None else self.stream
        
        try:
            kwargs = {
                "model": self.model,
                "messages": messages,
                "temperature": self.temperature,
                "max_tokens": self.max_tokens,
                "top_p": self.top_p,
                "stream": stream
            }
            
            if tools:
                kwargs["tools"] = tools
                kwargs["tool_choice"] = "auto"
            
            response = self.vllm_client.chat.completions.create(**kwargs)
            
            if stream:
                return self._handle_stream(response)
            else:
                return response.choices[0].message.content
                
        except Exception as e:
            return f"Error: {str(e)}"
    
    def chat_stream(
        self, 
        messages: List[Dict[str, str]],
        tools: Optional[List[Dict]] = None
    ) -> Iterator[str]:
        """Generate streaming chat completion.
        
        Args:
            messages: List of message dictionaries
            tools: Optional tool definitions
            
        Yields:
            Response chunks as they arrive
        """
        try:
            kwargs = {
                "model": self.model,
                "messages": messages,
                "temperature": self.temperature,
                "max_tokens": self.max_tokens,
                "top_p": self.top_p,
                "stream": True
            }
            
            if tools:
                kwargs["tools"] = tools
                kwargs["tool_choice"] = "auto"
            
            response = self.vllm_client.chat.completions.create(**kwargs)
            
            for chunk in response:
                if chunk.choices[0].delta.content:
                    yield chunk.choices[0].delta.content
                    
        except Exception as e:
            yield f"Error: {str(e)}"
    
    def _handle_stream(self, response) -> str:
        """Handle streaming response and concatenate chunks.
        
        Args:
            response: Streaming response object
            
        Returns:
            Complete response text
        """
        full_response = ""
        for chunk in response:
            if chunk.choices[0].delta.content:
                content = chunk.choices[0].delta.content
                full_response += content
                print(content, end='', flush=True)
        print()  # New line after streaming
        return full_response
    
    def rerank(
        self, 
        query: str, 
        documents: List[str], 
        top_n: int = 3
    ) -> List[Dict[str, Any]]:
        """Rerank documents based on relevance to query.
        
        Args:
            query: Search query
            documents: List of document texts
            top_n: Number of top results to return
            
        Returns:
            List of reranked documents with scores
        """
        try:
            # Note: This is a placeholder implementation
            # The actual reranker API might differ
            response = httpx.post(
                f"{self.config['llm']['xinference_url'].rstrip('/v1')}/v1/rerank",
                json={
                    "model": self.rerank_model,
                    "query": query,
                    "documents": documents,
                    "top_n": top_n
                },
                timeout=30.0
            )
            response.raise_for_status()
            return response.json().get('results', [])
        except Exception as e:
            print(f"Rerank error: {e}")
            return []
    
    def test_connection(self) -> bool:
        """Test connection to vLLM service.
        
        Returns:
            True if connection successful
        """
        try:
            response = self.vllm_client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": "hi"}],
                max_tokens=10
            )
            return True
        except Exception as e:
            print(f"Connection test failed: {e}")
            return False
