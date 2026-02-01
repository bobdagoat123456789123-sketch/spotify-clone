from abc import ABC, abstractmethod
from typing import Dict, Any

class BaseTool(ABC):
    """Base class for all medical AI tools"""
    
    @property
    @abstractmethod
    def name(self) -> str:
        """Tool name"""
        pass
    
    @property
    @abstractmethod
    def description(self) -> str:
        """Tool description for agent"""
        pass
    
    @property
    @abstractmethod
    def input_schema(self) -> str:
        """Input JSON schema description"""
        pass
    
    @property
    @abstractmethod
    def output_schema(self) -> str:
        """Output JSON schema description"""
        pass
    
    @abstractmethod
    async def execute(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Execute the tool with given input"""
        pass