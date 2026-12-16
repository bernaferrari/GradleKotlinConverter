"use client";

import { useEffect, useRef, useState } from "react";
import Editor, { type BeforeMount } from "@monaco-editor/react";
import {
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Check,
  ClipboardPaste,
  Copy,
  Download,
  RotateCcw,
} from "lucide-react";
import type { editor } from "monaco-editor";
import { useTheme } from "next-themes";
import { toast } from "sonner";

import { Icons } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { editorExamples } from "./editor-examples";
import { GradleToKtsConverter } from "./logic";

const converter = new GradleToKtsConverter();
const initialInput = editorExamples[0].input;
const editorOptions: editor.IStandaloneEditorConstructionOptions = {
  minimap: { enabled: false },
  fontSize: 14,
  lineHeight: 22,
  fontFamily: 'var(--font-jetbrains-mono), "SFMono-Regular", Consolas, monospace',
  lineNumbersMinChars: 4,
  lineDecorationsWidth: 18,
  guides: { indentation: false },
  bracketPairColorization: { enabled: false },
  padding: { top: 20, bottom: 20 },
  scrollBeyondLastLine: false,
  renderLineHighlight: "none",
  overviewRulerLanes: 0,
  hideCursorInOverviewRuler: true,
  folding: false,
  automaticLayout: true,
  tabSize: 4,
  wordWrap: "on",
  scrollbar: {
    verticalScrollbarSize: 8,
    horizontalScrollbarSize: 8,
    alwaysConsumeMouseWheel: false,
  },
};

const defineThemes: BeforeMount = (monaco) => {
  if (!monaco.languages.getLanguages().some(({ id }: { id: string }) => id === "groovy")) {
    monaco.languages.register({ id: "groovy" });
    monaco.languages.setMonarchTokensProvider("groovy", {
      tokenizer: {
        root: [
          [/\/\/.*$/, "comment"],
          [/\/\*/, "comment", "@comment"],
          [/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/, "string"],
          [/\b\d+(?:\.\d+)?\b/, "number"],
          [/\b(?:def|if|else|class|return|import|true|false|null|for|in)\b/, "keyword"],
          [/[\w$]+(?=\s*\{)/, "keyword"],
        ],
        comment: [
          [/\*\//, "comment", "@pop"],
          [/./, "comment"],
        ],
      },
    });
  }
  monaco.editor.defineTheme("converter-light", {
    base: "vs",
    inherit: true,
    rules: [
      { token: "", foreground: "28263d" },
      { token: "string", foreground: "08745d" },
      { token: "number", foreground: "b04c17" },
      { token: "keyword", foreground: "7043c3" },
    ],
    colors: {
      "editor.background": "#ffffff",
      "editorLineNumber.foreground": "#858396",
      "editor.lineHighlightBackground": "#f8f7fb",
      "editor.selectionBackground": "#e7dffa",
    },
  });
  monaco.editor.defineTheme("converter-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "", foreground: "e3e1ee" },
      { token: "string", foreground: "80dbbb" },
      { token: "number", foreground: "ffb783" },
      { token: "keyword", foreground: "bc9bff" },
    ],
    colors: {
      "editor.background": "#1c1b20",
      "editorLineNumber.foreground": "#9d99ae",
      "editor.lineHighlightBackground": "#25232c",
      "editor.selectionBackground": "#483660",
    },
  });
};

export default function CodeEditors() {
  const [input, setInput] = useState(initialInput);
  const [result, setResult] = useState(() => ({
    source: initialInput,
    output: converter.convert(initialInput),
    failed: false,
  }));
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { resolvedTheme } = useTheme();
  const pending = input !== result.source;
  const showError = result.failed && !pending;
  const hasOutput = Boolean(result.output.trim()) && !pending && !result.failed;
  const output = input.trim() ? result.output : "";

  useEffect(() => {
    if (input === result.source) return;
    const timer = setTimeout(() => {
      try {
        setResult({
          source: input,
          output: input.trim() ? converter.convert(input) : "",
          failed: false,
        });
      } catch {
        setResult({
          source: input,
          output: "",
          failed: true,
        });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [input, result.source]);

  useEffect(() => {
    setCopied(false);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, [result.output]);

  async function copyOutput() {
    try {
      await navigator.clipboard.writeText(result.output);
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Clipboard access unavailable", {
        description: "Select the Kotlin code and copy it with your keyboard.",
      });
    }
  }

  async function pasteInput() {
    try {
      setInput(await navigator.clipboard.readText());
    } catch {
      toast.error("Paste directly into the Groovy editor", {
        description: "Your browser didn’t allow clipboard access. Use ⌘V or Ctrl+V instead.",
      });
    }
  }

  function downloadOutput() {
    const url = URL.createObjectURL(
      new Blob([result.output], { type: "text/plain;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "build.gradle.kts";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success("Downloaded build.gradle.kts");
  }

  return (
    <section aria-label="Gradle to Kotlin converter">
      <div className="flex flex-col md:flex-row">
        <div className="min-w-0 overflow-hidden rounded-xl border bg-card shadow-sm md:flex-1">
          <div className="flex h-15 items-center justify-between border-b bg-muted/25 pr-2 pl-3 sm:pr-3 sm:pl-5">
            <div className="flex items-center gap-2">
              <Icons.groovy
                className="hidden xs:block size-6 text-brand-kotlin-dark shrink-0"
                aria-hidden="true"
              />
              <h2
                className="font-mono text-xs font-semibold lg:text-sm"
                aria-label="Groovy: build.gradle"
              >
                build.gradle
              </h2>
            </div>
            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="editor-icon"
                      aria-label="Restore example"
                      disabled={input === initialInput}
                      onClick={() => {
                        setInput(initialInput);
                        toast.info("Example restored");
                      }}
                    >
                      <RotateCcw className="size-4" />
                    </Button>
                  }
                />
                <TooltipContent>Restore example</TooltipContent>
              </Tooltip>
              <Button
                variant="outline"
                size="editor-action"
                aria-label="Paste Groovy code"
                onClick={pasteInput}
              >
                <ClipboardPaste className="size-4" /> Paste
              </Button>
            </div>
          </div>
          <div className="relative h-80 md:h-110 lg:h-132">
            <Editor
              height="100%"
              language="groovy"
              value={input}
              onChange={(value) => setInput(value ?? "")}
              beforeMount={defineThemes}
              theme={resolvedTheme === "dark" ? "converter-dark" : "converter-light"}
              options={{ ...editorOptions, ariaLabel: "Groovy source code" }}
              loading={
                <EditorFallback label="Groovy source code" value={input} onChange={setInput} />
              }
            />
            {!input && (
              <div className="pointer-events-none absolute top-5 right-4 left-16 text-sm leading-6 text-muted-foreground">
                Paste your Groovy script here.
              </div>
            )}
          </div>
        </div>
        <div
          aria-hidden="true"
          className="flex size-11 shrink-0 rotate-90 items-center justify-center self-center text-primary md:rotate-0"
        >
          <ArrowRight
            data-pending={pending}
            className="size-6 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:data-[pending=true]:translate-x-1"
          />
        </div>
        <div
          data-error={showError}
          className="min-w-0 overflow-hidden rounded-xl border bg-card shadow-sm data-[error=true]:border-destructive/45 md:flex-1"
        >
          <div className="flex h-15 items-center justify-between border-b bg-muted/25 pr-2 pl-3 sm:pr-3 sm:pl-5">
            <div className="flex items-center gap-2">
              <Icons.kotlin className="hidden xs:block size-6 shrink-0" aria-hidden="true" />
              <h2
                className="font-mono text-xs font-semibold lg:text-sm"
                aria-label="Kotlin DSL: build.gradle.kts"
              >
                build.gradle.kts
              </h2>
            </div>
            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="editor-icon"
                      aria-label="Download Kotlin script"
                      disabled={!hasOutput}
                      onClick={downloadOutput}
                    >
                      <Download className="size-4" />
                    </Button>
                  }
                />
                <TooltipContent>Download build.gradle.kts</TooltipContent>
              </Tooltip>
              <Button
                size="editor-action"
                aria-label={copied ? "Copied!" : "Copy Kotlin code"}
                disabled={!hasOutput}
                onClick={copyOutput}
              >
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </div>
          <div className="relative h-80 md:h-110 lg:h-132" aria-busy={pending}>
            {showError ? (
              <div role="alert" className="flex items-start gap-3 p-5 sm:p-6">
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-destructive"
                />
                <div>
                  <h3 className="font-semibold tracking-tight">Couldn’t convert this script</h3>
                  <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
                    Try one Gradle block at a time to narrow down the problem. Conversion retries
                    automatically as you edit.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <Editor
                  height="100%"
                  language="kotlin"
                  value={output}
                  onChange={(value) => {
                    if (!pending) setResult((previous) => ({ ...previous, output: value ?? "" }));
                  }}
                  beforeMount={defineThemes}
                  theme={resolvedTheme === "dark" ? "converter-dark" : "converter-light"}
                  options={{
                    ...editorOptions,
                    readOnly: pending || !input.trim(),
                    ariaLabel: "Kotlin DSL output",
                  }}
                  loading={<EditorFallback label="Kotlin DSL output" value={output} />}
                />
                {!output && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-8 text-center text-sm text-muted-foreground">
                    {pending ? "Converting…" : "Kotlin output will appear here."}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground sm:px-1">
        <ShieldCheck className="size-4" aria-hidden="true" />
        Runs locally in your browser
      </p>
      <span role="status" className="sr-only">
        {pending ? "Converting…" : result.failed || !input.trim() ? "" : "Converted"}
      </span>
      <span role="status" className="sr-only">
        {copied ? "Kotlin code copied to clipboard." : ""}
      </span>
    </section>
  );
}

function EditorFallback({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange?: (value: string) => void;
}) {
  return (
    <textarea
      aria-label={label}
      value={value}
      onChange={onChange ? (event) => onChange(event.target.value) : undefined}
      readOnly={!onChange}
      spellCheck={false}
      className="h-full w-full resize-none bg-card p-5 font-mono text-sm leading-6 -outline-offset-2"
    />
  );
}
