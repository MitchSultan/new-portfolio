import Navbar from "../components/navbar";
import Footer from "../components/footer";
import AskAssistant from "./AskAssistant";
import { pageMetadata } from "../../lib/seo";

export const metadata = pageMetadata({
  title: "Ask AI",
  description: "Ask a question and get an AI-generated response.",
  path: "/ask",
});

export default function AskPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-900">
      <Navbar />
      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-10 md:px-8 md:py-16">
        <div className="mb-10 border-t border-neutral-900 pt-5 md:mb-14">
          <p className="mb-3 text-sm text-neutral-500">A small AI experiment</p>
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
            Ask a question.
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-neutral-600 md:text-lg">
            Share what you&apos;re thinking about and get a response.
          </p>
        </div>
        <AskAssistant />
      </main>
      <Footer />
    </div>
  );
}
