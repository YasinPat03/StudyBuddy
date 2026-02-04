import { useEffect, useMemo, useState } from "react";
import type {
  BackgroundResponse,
  ChatMessage,
  PageContext
} from "../../shared/messaging";

const emptyContext: PageContext = {
  source: "unknown",
  title: "",
  url: "",
  text: ""
};

const sendMessage = async (payload: unknown) =>
  (await chrome.runtime.sendMessage(payload)) as BackgroundResponse;

const formatSource = (context: PageContext) =>
  context.source === "unknown" ? "No context" : `Context: ${context.source}`;

export const App = () => {
  const [context, setContext] = useState<PageContext>(emptyContext);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const contextSummary = useMemo(() => {
    if (context.source === "unknown") {
      return "No context loaded.";
    }

    return `${formatSource(context)} • ${context.title || "Untitled"}`;
  }, [context]);

  const refreshContext = async () => {
    setIsLoading(true);
    setError(null);
    const response = await sendMessage({ type: "GET_CONTEXT" });
    if (response.type === "CONTEXT_RESULT") {
      setContext(response.context);
      setError(response.error ?? null);
    }
    setIsLoading(false);
  };

  const handleSend = async () => {
    if (!input.trim()) {
      return;
    }

    const question = input.trim();
    setInput("");
    setIsLoading(true);
    setError(null);
    setMessages((prev) => [...prev, { role: "user", content: question }]);

    const response = await sendMessage({
      type: "CHAT_REQUEST",
      question,
      history: messages
    });

    if (response.type === "CHAT_RESULT") {
      if (response.context) {
        setContext(response.context);
      }
      if (response.error) {
        setError(response.error);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: response.answer }
        ]);
      }
    }

    setIsLoading(false);
  };

  useEffect(() => {
    refreshContext();
  }, []);

  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">StudyBuddy</h1>
          <p className="text-xs text-slate-400">{contextSummary}</p>
        </div>
        <button
          className="rounded-md border border-slate-700 px-3 py-1 text-xs text-slate-200 hover:bg-slate-800"
          onClick={refreshContext}
          disabled={isLoading}
        >
          Refresh
        </button>
      </header>

      <div className="flex-1 overflow-y-auto rounded-lg border border-slate-800 bg-slate-900/40 p-3 text-sm">
        {messages.length === 0 ? (
          <p className="text-slate-400">
            Ask a question about this page or PDF.
          </p>
        ) : (
          <div className="space-y-3">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`rounded-md px-3 py-2 ${
                  message.role === "user"
                    ? "bg-slate-800 text-slate-100"
                    : "bg-slate-950 text-slate-200"
                }`}
              >
                <p className="text-xs uppercase text-slate-400">
                  {message.role}
                </p>
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {error ? (
        <div className="rounded-md border border-red-500/40 bg-red-500/10 p-2 text-xs text-red-200">
          {error}
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <textarea
          className="h-20 w-full resize-none rounded-md border border-slate-700 bg-slate-900 p-2 text-sm text-slate-100 placeholder:text-slate-500"
          placeholder="Ask about this page..."
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              handleSend();
            }
          }}
        />
        <button
          className="rounded-md bg-indigo-500 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-indigo-800"
          onClick={handleSend}
          disabled={isLoading}
        >
          {isLoading ? "Working..." : "Send"}
        </button>
      </div>
    </div>
  );
};
