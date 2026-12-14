"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, ChevronUp, ArrowRight } from "lucide-react";

export function WelcomeHero() {
  const [expanded, setExpanded] = useState(true);
  useEffect(() => {
    try {
      setExpanded(
        localStorage.getItem("tinytask:welcome-collapsed") !== "true",
      );
    } catch {
      /* Welcome still works without storage. */
    }
  }, []);
  function toggle() {
    const next = !expanded;
    setExpanded(next);
    try {
      localStorage.setItem("tinytask:welcome-collapsed", String(!next));
    } catch {
      /* Remembering is optional. */
    }
  }
  return (
    <section
      aria-labelledby="welcome-heading"
      className="border-b bg-[#fcf1df]"
    >
      {expanded ? (
        <div className="relative isolate overflow-hidden">
          <div className="relative h-44 sm:h-56 lg:absolute lg:inset-0 lg:h-auto">
            <Image
              src="/hero_image_1.jpg"
              alt="A cheerful cardboard folder beside a checklist, plant, and teal mug"
              fill
              priority
              sizes="100vw"
              className="object-cover object-[75%_65%] lg:object-right"
            />
          </div>
          <div className="relative mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-8 lg:py-16">
            <div className="max-w-md space-y-5 lg:min-h-80 lg:max-w-[43%] lg:rounded-2xl lg:bg-[#fcf1df]/75 lg:p-5 lg:backdrop-blur-[2px]">
              <p className="text-sm font-semibold text-[#236f73]">
                Simple tools. A little less busywork.
              </p>
              <h1
                id="welcome-heading"
                className="text-4xl font-bold leading-tight tracking-tight text-[#29251e] sm:text-5xl"
              >
                Tiny tools for
                <br />
                <span className="text-[#236f73]">your next big task.</span>
              </h1>
              <p className="max-w-sm leading-relaxed text-[#595449]">
                Make an invoice, tidy up text, or create something with your own
                colors and logo. Pick a tool and make it yours.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#find-tool"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#236f73] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1c595c]"
                >
                  Find a tool{" "}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </a>
                <Link
                  href="/login"
                  className="inline-flex min-h-11 items-center rounded-xl border border-[#cbb999] bg-[#fffaf1] px-5 py-3 text-sm font-semibold text-[#29251e] hover:bg-white"
                >
                  Save my brand for free
                </Link>
              </div>
              <p className="text-xs leading-relaxed text-[#595449]">
                Tools are free to start. An optional free account keeps your
                colors, brand details, and compact logos ready for next time.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-6 sm:px-6 lg:px-8">
          <div>
            <p className="text-sm font-semibold text-[#236f73]">
              Welcome back to TinyTask
            </p>
            <h1
              id="welcome-heading"
              className="mt-1 text-2xl font-bold text-[#29251e]"
            >
              What would you like to get done?
            </h1>
          </div>
        </div>
      )}
      <div className="mx-auto flex max-w-6xl justify-end px-4 pb-2 sm:px-6 lg:px-8">
        <button
          onClick={toggle}
          aria-expanded={expanded}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#595449] underline-offset-4 hover:underline"
        >
          {expanded ? (
            <>
              <ChevronUp aria-hidden="true" className="h-4 w-4" />
              Show less next time
            </>
          ) : (
            <>
              <ChevronDown aria-hidden="true" className="h-4 w-4" />
              Show the welcome graphic
            </>
          )}
        </button>
      </div>
    </section>
  );
}
