import { useState } from "react";
import { sendAssistantMessage } from "../api/assistant";

interface Message {
  sender: "user" | "assistant";
  text: string;
}

export default function AssistantPanel() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "assistant",
      text: "Hi, I can help you with rooms, bookings, creating reservations, and cancellations.",
    },
  ]);
  const [loading, setLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmed = input.trim();
    if (!trimmed) return;

    const userMessage: Message = { sender: "user", text: trimmed };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const reply = await sendAssistantMessage(trimmed);

      const assistantMessage: Message = {
        sender: "assistant",
        text: reply,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      const assistantMessage: Message = {
        sender: "assistant",
        text: "Something went wrong while contacting the assistant.",
      };

      setMessages((prev) => [...prev, assistantMessage]);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4">
        <p className="text-sm font-medium text-slate-500">AI Assistant</p>
        <h3 className="mt-1 text-2xl font-semibold text-slate-900">
          Scheduling Assistant
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Try: show rooms, show my bookings, book | Team Meeting | 1 |
          2026-04-16T10:00:00 | 2026-04-16T11:00:00, or cancel booking | 3
        </p>
      </div>

      <div className="mb-4 h-80 space-y-3 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${
              message.sender === "user"
                ? "ml-auto bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-700"
            }`}
          >
            {message.text}
          </div>
        ))}

        {loading && (
          <div className="max-w-[85%] rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
            Thinking...
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="flex gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. show rooms or book | Team Meeting | 1 | 2026-04-16T10:00:00 | 2026-04-16T11:00:00"
          className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Send
        </button>
      </form>
    </section>
  );
}