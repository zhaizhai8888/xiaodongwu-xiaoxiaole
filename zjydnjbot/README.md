# zjydnjbot Agent

A ClaudeBot-like intelligent agent system powered by locally deployed Qwen models via Xinference and vLLM.

## Features

🤖 **Multi-turn Conversations**: Context-aware dialogue with conversation history
🛠️ **Tool Calling**: Execute tools like file operations, code execution, and web search
🧠 **Local LLM Integration**: Direct integration with Xinference and vLLM
💬 **Streaming Responses**: Real-time response streaming for better UX
🎙️ **Speech-to-Text**: Optional STT support via Faster-Whisper

## Architecture

```
zjydnjbot/
├── config/           # Configuration files
├── core/            # Core agent logic
│   ├── agent.py     # Main orchestration
│   ├── llm_client.py # LLM client
│   ├── memory.py    # Conversation history
│   └── tools.py     # Tool system
├── tools/           # Tool implementations
│   ├── file_tools.py
│   ├── code_tools.py
│   └── web_tools.py
└── main.py          # CLI entry point
```

## Services

The agent connects to the following services on `192.168.2.96`:

- **vLLM** (port 8000): Qwen chat model
- **Xinference** (port 9997): BCE reranker model
- **vLLM Intent** (port 8005): Intent rewriting service
- **Faster-Whisper** (port 8003): Speech-to-text service

## Quick Start

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Configure the agent:
   ```bash
   cp config/config.yaml.example config/config.yaml
   # Edit config.yaml with your settings
   ```

3. Run the agent:
   ```bash
   python main.py
   ```

## Usage

### Interactive Mode

```bash
python main.py
```

Then chat with the agent:
```
You: 你好，请介绍一下你自己
Agent: 你好！我是 zjydnjbot，一个基于 Qwen 模型的智能助手...

You: 帮我创建一个名为 test.txt 的文件
Agent: [Uses file_tools to create the file]
已为您创建文件 test.txt
```

### Programmatic Usage

```python
from core.agent import ZjydnjbotAgent

agent = ZjydnjbotAgent(config_path="config/config.yaml")
response = agent.chat("你好，请帮我写一个 Python 函数")
print(response)
```

## Configuration

Edit `config/config.yaml`:

```yaml
llm:
  vllm_url: http://192.168.2.96:8000/v1
  xinference_url: http://192.168.2.96:9997/v1
  model: qwen
  temperature: 0.7
  max_tokens: 2048

agent:
  max_history: 20
  enable_tools: true
```

## Available Tools

- **File Tools**: read_file, write_file, list_directory
- **Code Tools**: execute_python, execute_shell
- **Web Tools**: search_web, fetch_url

## Development

### Running Tests

```bash
pytest tests/ -v
```

### Adding New Tools

1. Create a new file in `tools/` directory
2. Define tool functions with proper docstrings
3. Register in `core/tools.py`

## License

MIT

## Author

Built for local LLM experimentation and automation
