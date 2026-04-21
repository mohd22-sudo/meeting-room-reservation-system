from langgraph.graph import StateGraph, END
from app.graph.state import AgentState
from app.graph.nodes import detect_intent_node, tool_node, respond_node


def build_graph():
    graph = StateGraph(AgentState)

    graph.add_node("detect_intent", detect_intent_node)
    graph.add_node("tool_call", tool_node)
    graph.add_node("respond", respond_node)

    graph.set_entry_point("detect_intent")
    graph.add_edge("detect_intent", "tool_call")
    graph.add_edge("tool_call", "respond")
    graph.add_edge("respond", END)

    return graph.compile()