import type {
  BackgroundRequest,
  BackgroundResponse,
  ChatMessage,
  ContentResponse,
  PageContext
} from "../shared/messaging";
import { truncateText } from "../shared/chunking";

type StoredSettings = {
  apiKey?: string;
  apiBaseUrl?: string;
  model?: string;
};

const DEFAULT_BASE_URL = "https://api.openai.com/v1/chat/completions";
const DEFAULT_MODEL = "gpt-4o-mini";

const getActiveTab = async () => {
  const [tab] = await chrome.tabs.query({
    active: true,
    lastFocusedWindow: true
  });
  return tab;
};

const getContextForTab = async (): Promise<PageContext> => {
  const tab = await getActiveTab();
  if (!tab?.id) {
    return { source: "unknown", title: "", url: "", text: "" };
  }

  try {
    const response = (await chrome.tabs.sendMessage(tab.id, {
      type: "EXTRACT_CONTEXT"
    })) as ContentResponse;
    return response.context;
  } catch (error) {
    return {
      source: "unknown",
      title: tab.title ?? "",
      url: tab.url ?? "",
      text: ""
    };
  }
};

const getSettings = async (): Promise<Required<StoredSettings>> => {
  const stored = (await chrome.storage.sync.get([
    "apiKey",
    "apiBaseUrl",
    "model"
  ])) as StoredSettings;

  return {
    apiKey: stored.apiKey ?? "",
    apiBaseUrl: stored.apiBaseUrl ?? DEFAULT_BASE_URL,
    model: stored.model ?? DEFAULT_MODEL
  };
};

const toApiMessages = (
  history: ChatMessage[],
  question: string,
  context: PageContext
) => {
  const contextText = truncateText(context.text);
  const header = [
    "You are an assistant embedded in a browser sidebar.",
    "Answer using the provided context when relevant.",
    "If the context is insufficient, say so and ask a clarifying question.",
    "",
    `Page title: ${context.title}`,
    `Page URL: ${context.url}`,
    `Context source: ${context.source}`,
    "",
    "Context:",
    contextText
  ].join("\n");

  return [
    { role: "system", content: header },
    ...history.slice(-6),
    { role: "user", content: question }
  ];
};

const callExternalApi = async (
  settings: Required<StoredSettings>,
  history: ChatMessage[],
  question: string,
  context: PageContext
) => {
  if (!settings.apiKey) {
    throw new Error("Missing API key. Set it in the extension options.");
  }

  const response = await fetch(settings.apiBaseUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${settings.apiKey}`
    },
    body: JSON.stringify({
      model: settings.model,
      messages: toApiMessages(history, question, context),
      temperature: 0.2
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`API error ${response.status}: ${text}`);
  }

  const data = await response.json();
  const answer =
    data?.choices?.[0]?.message?.content ??
    "No response returned from the API.";

  return answer as string;
};

chrome.runtime.onInstalled.addListener(() => {
  if (chrome.sidePanel?.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
  }
});

chrome.runtime.onMessage.addListener(
  (message: BackgroundRequest, _sender, sendResponse) => {
    const handle = async () => {
      if (message?.type === "GET_CONTEXT") {
        const context = await getContextForTab();
        const response: BackgroundResponse = {
          type: "CONTEXT_RESULT",
          context
        };
        sendResponse(response);
        return;
      }

      if (message?.type === "CHAT_REQUEST") {
        const context = await getContextForTab();
        try {
          const settings = await getSettings();
          const answer = await callExternalApi(
            settings,
            message.history,
            message.question,
            context
          );

          const response: BackgroundResponse = {
            type: "CHAT_RESULT",
            answer,
            context
          };
          sendResponse(response);
        } catch (error) {
          const response: BackgroundResponse = {
            type: "CHAT_RESULT",
            answer: "",
            context,
            error: error instanceof Error ? error.message : "Unknown error"
          };
          sendResponse(response);
        }
      }
    };

    handle();
    return true;
  }
);
