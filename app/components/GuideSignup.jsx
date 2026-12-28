"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const SESSION_KEY = "guide-signup-seen";

export default function GuideSignup() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const dialogRef = useRef(null);
  const nameInputRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (window.sessionStorage.getItem(SESSION_KEY)) return undefined;

    const timer = window.setTimeout(() => {
      window.sessionStorage.setItem(SESSION_KEY, "true");
      setIsOpen(true);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    nameInputRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll(
        'button:not([disabled]), input:not([disabled])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const openPopup = () => {
    window.sessionStorage.setItem(SESSION_KEY, "true");
    setIsOpen(true);
  };

  const closePopup = () => {
    window.sessionStorage.setItem(SESSION_KEY, "true");
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("sending");
    setErrorMessage("");

    try {
      const response = await fetch("/api/guides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "We couldn't send the guide. Please try again.");
      }

      setStatus("sent");
    } catch (error) {
      setErrorMessage(error.message || "We couldn't send the guide. Please try again.");
      setStatus("error");
    }
  };

  return (
    <>
      <section className="border-y border-neutral-900 bg-white px-5 py-10 text-neutral-900 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-neutral-500">
              Free guide
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">
              Get the Search &amp; AI Visibility Playbook
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-600 md:text-base">
              Practical ways to improve how your business shows up in search and AI.
            </p>
          </div>
          <button
            ref={triggerRef}
            type="button"
            onClick={openPopup}
            className="flex min-h-12 items-center justify-between gap-8 border border-neutral-900 bg-primary px-5 py-3 text-left text-sm font-semibold text-white transition-colors hover:bg-secondary hover:text-neutral-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900"
          >
            <span>Send me the guide</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>

      {isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[10001] flex items-center justify-center overflow-y-auto bg-neutral-900/60 p-4"
            data-no-scroll-reveal
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closePopup();
            }}
          >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="guide-signup-title"
            className="relative my-auto w-full max-w-lg border border-neutral-900 bg-white text-neutral-900 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-neutral-300 px-5 py-4">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-neutral-500">
                Free download
              </p>
              <button
                type="button"
                onClick={closePopup}
                aria-label="Close guide signup"
                className="px-2 py-1 text-sm font-semibold hover:bg-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-neutral-900"
              >
                Close
              </button>
            </div>

            {status === "sent" ? (
              <div role="status" className="px-6 py-10">
                <h2
                  id="guide-signup-title"
                  className="text-3xl font-semibold tracking-tight"
                >
                  Check your inbox
                </h2>
                <p className="mt-3 leading-relaxed text-neutral-600">
                  The Search &amp; AI Visibility Playbook is on its way to {email}.
                </p>
                <button
                  type="button"
                  onClick={closePopup}
                  className="mt-7 border bg-primary text-white border-neutral-900 px-5 py-3 text-sm font-semibold hover:bg-secondary hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="px-6 pb-2 pt-8">
                  <h2
                    id="guide-signup-title"
                    className="text-3xl font-semibold tracking-tight"
                  >
                    Get the playbook
                  </h2>
                  <p className="mt-3 leading-relaxed text-neutral-600">
                    Enter your name and email and I&apos;ll send the 2027 Search &amp;
                    AI Visibility Playbook straight to your inbox.
                  </p>
                </div>
                <form onSubmit={handleSubmit} className="px-6 pb-7 pt-5">
                  <label
                    htmlFor="guide-signup-name"
                    className="mb-2 block text-sm font-medium"
                  >
                    Your name
                  </label>
                  <input
                    ref={nameInputRef}
                    id="guide-signup-name"
                    name="name"
                    autoComplete="name"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="mb-5 h-12 w-full border border-primary px-3 outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900"
                  />
                  <label
                    htmlFor="guide-signup-email"
                    className="mb-2 block text-sm font-medium"
                  >
                    Email address
                  </label>
                  <input
                    id="guide-signup-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="h-12 w-full border border-primary px-3 outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900"
                  />
                  {status === "error" && (
                    <p role="alert" className="mt-3 text-sm text-red-700">
                      {errorMessage}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="mt-6 flex min-h-12 w-full items-center justify-between border border-neutral-900 bg-primary px-5 py-3 text-left text-sm font-semibold text-white transition-colors hover:bg-secondary hover:text-neutral-900 disabled:cursor-wait disabled:opacity-60"
                  >
                    <span>
                      {status === "sending" ? "Sending..." : "Email me the guide"}
                    </span>
                    <span aria-hidden="true">→</span>
                  </button>
                  <p className="mt-4 text-xs leading-relaxed text-neutral-500">
                    Your details are only used to send you this guide.
                  </p>
                </form>
              </>
            )}
          </div>
          </div>,
          document.body,
        )}
    </>
  );
}
