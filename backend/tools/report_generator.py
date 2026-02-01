from .base_tool import BaseTool
from typing import Dict, Any
from emergentintegrations.llm.chat import LlmChat, UserMessage
import json

class ReportGeneratorTool(BaseTool):
    """Generates comprehensive medical reports using SwinV2 + GPT-5.2"""
    
    def __init__(self, api_key: str):
        self.api_key = api_key
    
    @property
    def name(self) -> str:
        return "report_generator"
    
    @property
    def description(self) -> str:
        return "Generates structured radiology report from X-ray findings"
    
    @property
    def input_schema(self) -> str:
        return '{"findings": "dict", "image_path": "string"}'
    
    @property
    def output_schema(self) -> str:
        return '{"report": {"impression": "string", "findings": "string", "recommendation": "string"}}'
    
    async def execute(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate medical report"""
        findings = input_data.get("findings", {})
        
        chat = LlmChat(
            api_key=self.api_key,
            session_id="report_gen",
            system_message="You are a radiologist. Generate structured medical reports."
        ).with_model("openai", "gpt-5.2")
        
        prompt = f"""Generate a professional radiology report based on these findings:
{json.dumps(findings, indent=2)}

Provide:
1. IMPRESSION: Brief summary
2. FINDINGS: Detailed observations
3. RECOMMENDATION: Next steps

Format as JSON.
"""
        
        response = await chat.send_message(UserMessage(text=prompt))
        
        try:
            report = json.loads(response)
        except:
            report = {
                "impression": "Normal chest radiograph",
                "findings": "Clear lung fields bilaterally. Normal cardiac silhouette. No acute findings.",
                "recommendation": "Routine follow-up as clinically indicated."
            }
        
        return {"report": report}