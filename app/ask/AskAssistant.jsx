"use client";

import { useState } from "react";

const MAX_PROMPT_LENGTH = 4000;

export default function AskAssistant() {
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt || isLoading) return;

    setIsLoading(true);
    setError("");
    setAnswer("");

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmedPrompt }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Your request couldn't be completed.");
      }

      setAnswer(result.answer);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Your request couldn't be completed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="grid gap-10 md:grid-cols-12 md:gap-8">
      <form className="md:col-span-7" onSubmit={handleSubmit}>
        <label
          className="mb-2 block text-sm font-medium text-neutral-800"
          htmlFor="prompt"
        >
          Your request
        </label>
        <textarea
          id="prompt"
          name="prompt"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          maxLength={MAX_PROMPT_LENGTH}
          rows={7}
          placeholder="What would you like to know?"
          required
          disabled={isLoading}
          className="w-full resize-y rounded-md border border-primary bg-white p-4 text-base leading-relaxed text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 disabled:bg-neutral-50"
          aria-describedby="prompt-hint"
        />
        <div className="mt-2 flex items-center justify-between gap-4">
          <p id="prompt-hint" className="text-sm text-neutral-500">
            Keep your request under {MAX_PROMPT_LENGTH.toLocaleString()} characters.
          </p>
          <span className="shrink-0 text-xs tabular-nums text-neutral-500" aria-hidden="true">
            {prompt.length}/{MAX_PROMPT_LENGTH}
          </span>
        </div>
        <button
          type="submit"
          disabled={isLoading || !prompt.trim()}
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-md bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? "Thinking…" : "Get an answer"}
        </button>
      </form>

      <div className="md:col-span-5" aria-live="polite" aria-busy={isLoading}>
        <h2 className="border-b border-neutral-200 pb-3 text-sm font-medium text-neutral-800">
          Response
        </h2>
        {isLoading ? (
          <p className="py-5 text-sm text-neutral-500">Working on your response…</p>
        ) : error ? (
          <p className="py-5 text-sm leading-relaxed text-red-700">{error}</p>
        ) : answer ? (
          <p className="whitespace-pre-wrap py-5 text-base leading-relaxed text-neutral-700">
            {answer}
          </p>
        ) : (
          <p className="py-5 text-sm leading-relaxed text-neutral-500">
            Your response will appear here.
          </p>
        )}
      </div>
    </section>
  );
}
