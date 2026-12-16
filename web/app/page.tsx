import type { Metadata } from "next";
import Image from "next/image";

import { About } from "./about";
import CodeEditors from "./code-editors";
import { FAQ } from "./faq";
import { HowItWorks } from "./how-it-works";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main id="main-content" className="mx-auto w-full max-w-312 px-4 sm:px-8">
      <section className="relative py-7 sm:py-10 lg:py-10" aria-labelledby="page-title">
        <Image
          src="/landscape.svg"
          width={560}
          height={140}
          alt=""
          aria-hidden="true"
          className="absolute right-0 bottom-0 hidden h-auto w-2/5 opacity-90 md:block dark:opacity-75"
        />
        <h1
          id="page-title"
          className="relative text-3xl font-semibold tracking-tighter sm:text-5xl"
        >
          Groovy <span className="font-normal text-muted-foreground">to</span>{" "}
          <span className="text-primary">Kotlin DSL</span>
        </h1>
        <p className="relative mt-3 text-sm text-muted-foreground sm:text-base">
          Paste your Gradle script to convert it instantly.
        </p>
      </section>
      <CodeEditors />
      <HowItWorks />
      <FAQ />
      <About />
    </main>
  );
}
