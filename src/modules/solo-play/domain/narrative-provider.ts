export type NarrativeRequest = { campaignName: string; recentPlayerInput: string };
export type NarrativeProvider = { generate(request: NarrativeRequest): Promise<string> };

/** Safe local provider for development; clearly not an external model integration. */
export const localNarrativeProvider: NarrativeProvider = {
  async generate({ recentPlayerInput }) {
    const prompt = recentPlayerInput.trim().slice(0, 500);
    return prompt
      ? `A cena reage à sua decisão: ${prompt}. O que você faz a seguir?`
      : "A aventura começa em uma estrada antiga. O que você faz?";
  },
};

export function getNarrativeProvider(): NarrativeProvider {
  // Paid network calls are opt-in and require explicit provider/model configuration.
  if (process.env.AI_PROVIDER === "openai") {
    throw new Error("Provider OpenAI ainda não foi configurado neste ambiente. Nenhuma chamada externa foi feita.");
  }
  return localNarrativeProvider;
}
