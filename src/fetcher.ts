import axios from "axios";
import * as cheerio from "cheerio";
import TurndownService from "turndown";
import type { AuthSession } from "./auth.js";

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  bulletListMarker: "-",
});

const NOISE_SELECTORS = [
  "script",
  "style",
  "noscript",
  "iframe",
  "svg",
  "link[rel=stylesheet]",
  "meta",
  "head",
];

function cleanHtml(html: string): string {
  const $ = cheerio.load(html);
  for (const sel of NOISE_SELECTORS) {
    $(sel).remove();
  }
  return $("body").html() ?? html;
}

function isUrlAllowed(url: string, baseUrl: string): boolean {
  try {
    const target = new URL(url);
    const base = new URL(baseUrl);
    return target.hostname === base.hostname;
  } catch {
    return false;
  }
}

export interface FetchResult {
  url: string;
  title: string;
  markdown: string;
}

export async function fetchPage(
  session: AuthSession,
  url: string,
  _retried = false,
): Promise<FetchResult> {
  if (!isUrlAllowed(url, session.baseUrl)) {
    throw new Error(
      `URL "${url}" is not within the allowed domain (${session.baseUrl})`,
    );
  }

  await session.ensureLoggedIn();

  try {
    const response = await session.httpClient.get<string>(url, {
      responseType: "text",
      validateStatus: (status) => status < 400,
    });

    const html = response.data;
    const $ = cheerio.load(html);
    const title = $("title").first().text().trim() || url;
    const cleaned = cleanHtml(html);
    const markdown = turndown.turndown(cleaned);

    return { url, title, markdown };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;

      if ((status === 401 || status === 403) && !_retried) {
        await session.login();
        return fetchPage(session, url, true);
      }

      throw new Error(
        `Failed to fetch "${url}" (${status ?? "network error"}): ${error.message}`,
      );
    }
    throw error;
  }
}
