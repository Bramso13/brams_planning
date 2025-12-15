import { LinearClient } from "@linear/sdk";

let linearClient: LinearClient | null = null;
let currentApiKey: string | null = null;

export function getLinearClient(apiKey: string): LinearClient {
  if (!linearClient || currentApiKey !== apiKey) {
    linearClient = new LinearClient({ apiKey });
    currentApiKey = apiKey;
  }
  return linearClient;
}

export function clearLinearClient(): void {
  linearClient = null;
  currentApiKey = null;
}

