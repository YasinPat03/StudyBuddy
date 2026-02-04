import type { ContentRequest, ContentResponse, PageContext } from "../shared/messaging";

const getPdfText = () => {
  const textLayers = Array.from(document.querySelectorAll(".textLayer"));
  if (!textLayers.length) {
    return "";
  }

  return textLayers
    .map((layer) =>
      Array.from(layer.querySelectorAll("span"))
        .map((span) => span.textContent ?? "")
        .join(" ")
    )
    .join("\n");
};

const getPageText = () => {
  const main =
    document.querySelector("article") ||
    document.querySelector("main") ||
    document.querySelector('[role="main"]') ||
    document.body;

  return main?.innerText ?? "";
};

const detectSource = (): "pdf" | "page" => {
  if (document.contentType === "application/pdf") {
    return "pdf";
  }

  if (document.querySelector(".textLayer") || document.querySelector("#viewer")) {
    return "pdf";
  }

  return "page";
};

const extractContext = (): PageContext => {
  const source = detectSource();
  const text = source === "pdf" ? getPdfText() : getPageText();

  return {
    source,
    title: document.title ?? "",
    url: window.location.href,
    text
  };
};

chrome.runtime.onMessage.addListener(
  (message: ContentRequest, _sender, sendResponse) => {
    if (message?.type !== "EXTRACT_CONTEXT") {
      return false;
    }

    const context = extractContext();
    const response: ContentResponse = { type: "CONTEXT_RESULT", context };
    sendResponse(response);
    return true;
  }
);
