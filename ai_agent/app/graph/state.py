from typing import TypedDict, Optional, Any


class AgentState(TypedDict):
    message: str
    token: str
    intent: Optional[str]
    result: Optional[Any]
    reply: Optional[str]