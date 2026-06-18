"use client";

import type { ComponentProps, CSSProperties, HTMLAttributes } from "react";
import type {
  BundledLanguage,
  BundledTheme,
  HighlighterGeneric,
  ThemedToken,
} from "shiki";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CheckIcon, CopyIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createHighlighter } from "shiki";

// Shiki uses bitflags for font styles: 1=italic, 2=bold, 4=underline
const isItalic = (fontStyle: number | undefined) => fontStyle && fontStyle & 1;
const isBold = (fontStyle: number | undefined) => fontStyle && fontStyle & 2;
const isUnderline = (fontStyle: number | undefined) =>
  fontStyle && fontStyle & 4;

interface KeyedToken {
  token: ThemedToken;
  key: string;
}
interface KeyedLine {
  tokens: KeyedToken[];
  key: string;
}

const addKeysToTokens = (lines: ThemedToken[][]): KeyedLine[] =>
  lines.map((line, lineIdx) => ({
    key: `line-${lineIdx}`,
    tokens: line.map((token, tokenIdx) => ({
      key: `line-${lineIdx}-${tokenIdx}`,
      token,
    })),
  }));

const TokenSpan = ({ token }: { token: ThemedToken }) => (
  <span
    className="dark:!bg-[var(--shiki-dark-bg)] dark:!text-[var(--shiki-dark)]"
    style={
      {
        backgroundColor: token.bgColor,
        color: token.color,
        fontStyle: isItalic(token.fontStyle) ? "italic" : undefined,
        fontWeight: isBold(token.fontStyle) ? "bold" : undefined,
        textDecoration: isUnderline(token.fontStyle) ? "underline" : undefined,
      } as CSSProperties
    }
  >
    {token.content}
  </span>
);

const LineSpan = ({
  keyedLine,
  showLineNumbers,
}: {
  keyedLine: KeyedLine;
  showLineNumbers: boolean;
}) => (
  <span className={showLineNumbers ? "block pl-4" : "block"}>
    {keyedLine.tokens.length === 0
      ? "\n"
      : keyedLine.tokens.map(({ token, key }) => (
          <TokenSpan key={key} token={token} />
        ))}
  </span>
);

type CodeBlockProps = HTMLAttributes<HTMLDivElement> & {
  code: string;
  language: BundledLanguage;
  showLineNumbers?: boolean;
};

interface TokenizedCode {
  tokens: ThemedToken[][];
  fg: string;
  bg: string;
}

const highlighterCache = new Map<
  string,
  Promise<HighlighterGeneric<BundledLanguage, BundledTheme>>
>();

const tokensCache = new Map<string, TokenizedCode>();

const subscribers = new Map<string, Set<(result: TokenizedCode) => void>>();

const getTokensCacheKey = (code: string, language: BundledLanguage) => {
  const start = code.slice(0, 100);
  const end = code.length > 100 ? code.slice(-100) : "";
  return `${language}:${code.length}:${start}:${end}`;
};

const getHighlighter = (
  language: BundledLanguage
): Promise<HighlighterGeneric<BundledLanguage, BundledTheme>> => {
  const cached = highlighterCache.get(language);
  if (cached) {
    return cached;
  }

  const promise = createHighlighter({
    themes: ["github-light", "github-dark"],
    langs: [language],
  });

  highlighterCache.set(language, promise);
  return promise;
};

const tokenize = async (
  code: string,
  language: BundledLanguage
): Promise<TokenizedCode> => {
  const cacheKey = getTokensCacheKey(code, language);
  const cached = tokensCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const highlighter = await getHighlighter(language);
  const tokens = highlighter.codeToTokensBase(code, {
    lang: language,
    theme: "github-dark",
  });

  const result: TokenizedCode = {
    tokens,
    fg: highlighter.getTheme("github-dark").fg,
    bg: highlighter.getTheme("github-dark").bg || "transparent",
  };

  tokensCache.set(cacheKey, result);

  // Notify subscribers
  const subs = subscribers.get(cacheKey);
  if (subs) {
    subs.forEach((cb) => cb(result));
    subscribers.delete(cacheKey);
  }

  return result;
};

export const CodeBlock = ({
  code,
  language,
  showLineNumbers = false,
  className,
  ...props
}: CodeBlockProps) => {
  const [tokenized, setTokenized] = useState<TokenizedCode | null>(null);
  const [copied, setCopied] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const cacheKey = getTokensCacheKey(code, language);
    const cached = tokensCache.get(cacheKey);

    if (cached) {
      if (mountedRef.current) {
        setTokenized(cached);
      }
      return;
    }

    // Subscribe to async update
    if (!subscribers.has(cacheKey)) {
      subscribers.set(cacheKey, new Set());
    }

    const callback = (result: TokenizedCode) => {
      if (mountedRef.current) {
        setTokenized(result);
      }
    };

    subscribers.get(cacheKey)?.add(callback);

    // Trigger tokenization
    tokenize(code, language).catch(console.error);

    return () => {
      subscribers.get(cacheKey)?.delete(callback);
    };
  }, [code, language]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [code]);

  const keyedLines = useMemo(() => {
    if (!tokenized) {
      return [];
    }
    return addKeysToTokens(tokenized.tokens);
  }, [tokenized]);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border bg-muted",
        className
      )}
      {...props}
    >
      <div className="flex items-center justify-between border-b bg-muted/50 px-4 py-2">
        <span className="text-xs font-medium text-muted-foreground">
          {language}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={handleCopy}
          className="h-7 w-7"
        >
          {copied ? (
            <CheckIcon className="h-4 w-4" />
          ) : (
            <CopyIcon className="h-4 w-4" />
          )}
        </Button>
      </div>
      <div className="overflow-x-auto p-4">
        <pre
          className={cn(
            "text-sm",
            showLineNumbers && "counter-reset line-number"
          )}
          style={
            {
              "--shiki-dark-bg": tokenized?.bg,
              "--shiki-dark": tokenized?.fg,
            } as CSSProperties
          }
        >
          <code>
            {keyedLines.map((keyedLine) => (
              <LineSpan
                key={keyedLine.key}
                keyedLine={keyedLine}
                showLineNumbers={showLineNumbers}
              />
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
};
