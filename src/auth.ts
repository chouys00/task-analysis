import { createHash } from "node:crypto";
import axios, { type AxiosInstance } from "axios";
import { wrapper } from "axios-cookiejar-support";
import * as cheerio from "cheerio";
import { CookieJar } from "tough-cookie";

export interface AuthConfig {
  baseUrl: string;
  loginUrl: string;
  username: string;
  password: string;
}

export function loadAuthConfig(): AuthConfig {
  const baseUrl = process.env.BASE_URL;
  const loginUrl = process.env.LOGIN_URL;
  const username = process.env.USERNAME;
  const password = process.env.PASSWORD;

  if (!baseUrl || !loginUrl || !username || !password) {
    throw new Error(
      "Missing required env vars: BASE_URL, LOGIN_URL, USERNAME, PASSWORD",
    );
  }

  return {
    baseUrl: baseUrl.replace(/\/+$/, ""),
    loginUrl,
    username,
    password,
  };
}

function md5(input: string): string {
  return createHash("md5").update(input).digest("hex");
}

function extractVerifyRand(html: string): string {
  const $ = cheerio.load(html);

  const hidden = $('input[name="verifyRand"]').val();
  if (typeof hidden === "string" && hidden) return hidden;

  const match = html.match(/verifyRand['"]?\s*(?:value=|[:,])\s*['"]?(\d+)/);
  if (match?.[1]) return match[1];

  throw new Error(
    "Failed to extract verifyRand from login page — ZenTao may have changed its template",
  );
}

export class AuthSession {
  private client: AxiosInstance;
  private jar: CookieJar;
  private config: AuthConfig;
  private loggedIn = false;

  constructor(config: AuthConfig) {
    this.config = config;
    this.jar = new CookieJar();
    this.client = wrapper(
      axios.create({
        jar: this.jar,
        withCredentials: true,
        maxRedirects: 5,
        timeout: 30_000,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
        },
      }),
    );
  }

  get httpClient(): AxiosInstance {
    return this.client;
  }

  get isLoggedIn(): boolean {
    return this.loggedIn;
  }

  get baseUrl(): string {
    return this.config.baseUrl;
  }

  async login(): Promise<void> {
    try {
      const loginPage = await this.client.get<string>(this.config.loginUrl, {
        responseType: "text",
      });
      const verifyRand = extractVerifyRand(loginPage.data);

      const payload = {
        account: this.config.username,
        password: md5(this.config.password),
        passwordStrength: "1",
        referer: "/",
        verifyRand,
        keepLogin: "1",
      };

      const response = await this.client.post(this.config.loginUrl, payload, {
        validateStatus: (status) => status < 400,
      });

      this.loggedIn = true;

      const cookies = await this.jar.getCookies(this.config.baseUrl);
      if (cookies.length === 0) {
        console.error(
          `[auth] Warning: login responded ${response.status} but no cookies were set`,
        );
      }
    } catch (error) {
      this.loggedIn = false;
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Login failed (${error.response?.status ?? "network error"}): ${error.message}`,
        );
      }
      throw error;
    }
  }

  async ensureLoggedIn(): Promise<void> {
    if (!this.loggedIn) {
      await this.login();
    }
  }

  async checkSession(): Promise<{
    loggedIn: boolean;
    cookieCount: number;
    cookies: string[];
  }> {
    const cookies = await this.jar.getCookies(this.config.baseUrl);
    return {
      loggedIn: this.loggedIn,
      cookieCount: cookies.length,
      cookies: cookies.map((c) => `${c.key}=***`),
    };
  }
}
