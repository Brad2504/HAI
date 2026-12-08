import { GoogleAuth } from "google-auth-library";

export async function generateGeminiText({
  project,
  location,
  model,
  systemInstruction,
  contents,
  generationConfig,
}) {
  const serviceAccountJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  const auth = serviceAccountJson
    ? new GoogleAuth({
        credentials: JSON.parse(serviceAccountJson),
        scopes: ["https://www.googleapis.com/auth/cloud-platform"],
      })
    : new GoogleAuth({
        scopes: ["https://www.googleapis.com/auth/cloud-platform"],
      });
  const client = await auth.getClient();
  const accessToken = await client.getAccessToken();
  const token =
    typeof accessToken === "string" ? accessToken : accessToken?.token;
  if (!token) {
    throw new Error(
      "Google Cloud authentication did not return an access token.",
    );
  }

  const endpoint =
    location === "global"
      ? "https://aiplatform.googleapis.com"
      : `https://${location}-aiplatform.googleapis.com`;

  const response = await fetch(
    `${endpoint}/v1/projects/${encodeURIComponent(project)}/locations/${encodeURIComponent(location)}/publishers/google/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig,
      }),
    },
  );
  const responseText = await response.text();

  let payload;
  try {
    payload = JSON.parse(responseText);
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const providerMessage =
      payload?.error?.message ||
      payload?.message ||
      responseText.trim() ||
      "Gemini returned an empty error response.";
    throw new Error(
      `Gemini request failed (${response.status} ${response.statusText}): ${providerMessage}`,
    );
  }

  if (!payload) throw new Error("Gemini returned invalid JSON.");

  const text = payload.candidates?.[0]?.content?.parts
    ?.filter((part) => typeof part.text === "string")
    .map((part) => part.text)
    .join("\n");
  if (!text) throw new Error("Gemini returned no text.");

  return text;
}
