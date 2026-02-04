export type ContextSource = "page" | "pdf" | "unknown";

export interface PageContext {
  source: ContextSource;
  title: string;
  url: string;
  text: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export type BackgroundRequest =
  | { type: "GET_CONTEXT" }
  | { type: "CHAT_REQUEST"; question: string; history: ChatMessage[] };

export type BackgroundResponse =
  | { type: "CONTEXT_RESULT"; context: PageContext; error?: string }
  | { type: "CHAT_RESULT"; answer: string; context: PageContext | null; error?: string };

export type ContentRequest = { type: "EXTRACT_CONTEXT" };

export type ContentResponse = {
  type: "CONTEXT_RESULT";
  context: PageContext;
};
