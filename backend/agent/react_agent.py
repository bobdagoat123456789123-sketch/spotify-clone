from typing import List, Dict, Any, Optional
import json
import asyncio
from emergentintegrations.llm.chat import LlmChat, UserMessage
import os
from datetime import datetime, timezone

class ReActAgent:
    """Medical AI Agent using ReAct (Reasoning + Acting) loop"""
    
    def __init__(self, tools: List[Any], api_key: str, session_id: str):
        self.tools = {tool.name: tool for tool in tools}
        self.chat = LlmChat(
            api_key=api_key,
            session_id=session_id,
            system_message=self._get_system_prompt()
        ).with_model("openai", "gpt-5.2")
        self.max_iterations = 10
        self.reasoning_history = []
        
    def _get_system_prompt(self) -> str:
        tools_desc = "\n".join([
            f"- {name}: {tool.description}\n  Input: {tool.input_schema}\n  Output: {tool.output_schema}"
            for name, tool in self.tools.items()
        ])
        
        return f"""You are a medical AI assistant specialized in chest X-ray analysis.

You have access to the following tools:
{tools_desc}

You MUST follow the ReAct framework:
1. THOUGHT: Analyze what you need to do
2. ACTION: Choose a tool to use (format: ACTION: tool_name | input_json)
3. OBSERVATION: Review tool output
4. Repeat until you can provide FINAL ANSWER

Rules:
- Always think before acting
- Use tools when you need specific analysis
- Aggregate multiple tool outputs for comprehensive diagnosis
- Provide confidence scores when available
- Explain findings in clear medical terminology
- When done, output: FINAL ANSWER: [your comprehensive answer]

Example format:
THOUGHT: I need to classify diseases in the X-ray first
ACTION: disease_classifier | {{"image_path": "/path/to/xray.jpg"}}
"""

    async def run(self, query: str, image_path: Optional[str] = None, 
                  context: Optional[Dict] = None) -> Dict[str, Any]:
        """Execute ReAct loop"""
        self.reasoning_history = []
        
        initial_input = f"Query: {query}"
        if image_path:
            initial_input += f"\nImage: {image_path}"
        if context:
            initial_input += f"\nContext: {json.dumps(context)}"
            
        message = UserMessage(text=initial_input)
        iteration = 0
        
        while iteration < self.max_iterations:
            iteration += 1
            
            # Get LLM response
            response = await self.chat.send_message(message)
            
            # Parse response
            step_result = self._parse_response(response)
            self.reasoning_history.append(step_result)
            
            # Check if final answer
            if step_result["type"] == "final_answer":
                return {
                    "answer": step_result["content"],
                    "reasoning_history": self.reasoning_history,
                    "iterations": iteration
                }
            
            # Execute action if present
            if step_result["type"] == "action":
                tool_name = step_result["tool"]
                tool_input = step_result["input"]
                
                if tool_name in self.tools:
                    try:
                        tool_output = await self.tools[tool_name].execute(tool_input)
                        observation = f"OBSERVATION: {json.dumps(tool_output)}"
                    except Exception as e:
                        observation = f"OBSERVATION: Error executing {tool_name}: {str(e)}"
                else:
                    observation = f"OBSERVATION: Tool '{tool_name}' not found"
                
                message = UserMessage(text=observation)
        
        # Max iterations reached
        return {
            "answer": "Analysis incomplete - maximum iterations reached",
            "reasoning_history": self.reasoning_history,
            "iterations": iteration
        }
    
    def _parse_response(self, response: str) -> Dict[str, Any]:
        """Parse LLM response into structured format"""
        lines = response.strip().split('\n')
        
        result = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "raw": response
        }
        
        # Check for final answer
        if "FINAL ANSWER:" in response:
            answer = response.split("FINAL ANSWER:", 1)[1].strip()
            result["type"] = "final_answer"
            result["content"] = answer
            return result
        
        # Parse THOUGHT
        for line in lines:
            if line.startswith("THOUGHT:"):
                result["thought"] = line.replace("THOUGHT:", "").strip()
                break
        
        # Parse ACTION
        for line in lines:
            if line.startswith("ACTION:"):
                action_str = line.replace("ACTION:", "").strip()
                if "|" in action_str:
                    tool_name, input_json = action_str.split("|", 1)
                    try:
                        tool_input = json.loads(input_json.strip())
                        result["type"] = "action"
                        result["tool"] = tool_name.strip()
                        result["input"] = tool_input
                    except json.JSONDecodeError:
                        result["type"] = "thought"
                        result["content"] = response
                else:
                    result["type"] = "thought"
                    result["content"] = response
                return result
        
        # Default to thought
        result["type"] = "thought"
        result["content"] = response
        return result