"use client";

import * as React from "react";
import { Box, Stack, Typography, useColorScheme } from "@mui/material";
import type { DesignProvider } from "@/lib/design/providerRotation";
import {
  DESIGN_REVIEW_PAGE_COPY,
  designReviewTokens,
} from "./designReviewAppearance";

/** Resolve active scheme — with cssVariables, theme.palette.mode stays on the default scheme. */
export function useDesignReviewTokens() {
  const { mode, systemMode } = useColorScheme();
  const resolved = mode === "system" ? systemMode : mode;
  return {
    mode: resolved === "dark" ? "dark" : "light",
    tokens: designReviewTokens(resolved === "dark" ? "dark" : "light"),
  } as const;
}

export function DesignReviewHeader() {
  const { tokens } = useDesignReviewTokens();

  return (
    <Box
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 3,
        px: { xs: 2, md: 3 },
        py: { xs: 2.5, md: 3 },
        background: `linear-gradient(135deg, ${tokens.headerFrom} 0%, ${tokens.headerTo} 62%)`,
      }}
    >
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        alignItems={{ md: "center" }}
        justifyContent="space-between"
      >
        <Box sx={{ maxWidth: 720, minWidth: 0 }}>
          <Box
            component="span"
            sx={{
              display: "inline-flex",
              alignItems: "center",
              px: 1.25,
              py: 0.35,
              mb: 1.25,
              borderRadius: 999,
              bgcolor: tokens.accent,
              color: "#fff",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 0.2,
            }}
          >
            Design Review
          </Box>
          <Typography
            variant="h4"
            component="h1"
            sx={{
              color: tokens.text,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              mb: 1,
            }}
          >
            Design Review
          </Typography>
          <Typography variant="body1" sx={{ color: tokens.muted, lineHeight: 1.6 }}>
            {DESIGN_REVIEW_PAGE_COPY}
          </Typography>
        </Box>
        <Box
          aria-hidden
          sx={{
            display: { xs: "none", md: "block" },
            width: 220,
            flexShrink: 0,
          }}
        >
          <DesignReviewIllustration accent={tokens.accent} card={tokens.card} />
        </Box>
      </Stack>
    </Box>
  );
}

function DesignReviewIllustration({
  accent,
  card,
}: {
  accent: string;
  card: string;
}) {
  return (
    <Box
      component="svg"
      viewBox="0 0 220 120"
      sx={{ width: "100%", height: "auto", display: "block" }}
    >
      <rect x="86" y="10" width="122" height="86" rx="14" fill={card} stroke={accent} strokeOpacity="0.22" />
      <rect x="86" y="10" width="122" height="16" rx="14" fill={accent} opacity="0.12" />
      <circle cx="98" cy="18" r="2.4" fill={accent} opacity="0.55" />
      <circle cx="106" cy="18" r="2.4" fill={accent} opacity="0.35" />
      <circle cx="114" cy="18" r="2.4" fill={accent} opacity="0.22" />
      <rect x="98" y="36" width="98" height="10" rx="5" fill={accent} opacity="0.16" />
      <rect x="98" y="52" width="48" height="32" rx="8" fill={accent} opacity="0.1" />
      <rect x="152" y="52" width="44" height="14" rx="6" fill={accent} opacity="0.22" />
      <rect x="152" y="70" width="44" height="14" rx="6" fill={accent} opacity="0.12" />
      <rect x="14" y="28" width="108" height="78" rx="14" fill={card} stroke={accent} strokeOpacity="0.38" />
      <rect x="14" y="28" width="108" height="16" rx="14" fill={accent} opacity="0.16" />
      <circle cx="26" cy="36" r="2.4" fill={accent} opacity="0.7" />
      <circle cx="34" cy="36" r="2.4" fill={accent} opacity="0.45" />
      <circle cx="42" cy="36" r="2.4" fill={accent} opacity="0.28" />
      <rect x="26" y="52" width="52" height="8" rx="4" fill={accent} opacity="0.28" />
      <rect x="26" y="66" width="84" height="28" rx="8" fill={accent} opacity="0.12" />
      <path d="M168 78l16 10-7 2 4 10-5 2-4-10-6 5z" fill={accent} opacity="0.85" />
    </Box>
  );
}

export function DesignProviderMark({
  provider,
}: {
  provider: DesignProvider;
}) {
  if (provider === "openai") {
    return (
      <Box
        component="svg"
        viewBox="0 0 24 24"
        sx={{ width: 28, height: 28, display: "block" }}
        aria-hidden
      >
        <circle cx="12" cy="12" r="11" fill="#10A37F" />
        <path
          d="M12 5.4c1.7 0 3.2.9 4 2.3.3-.1.6-.1.9-.1 2 0 3.6 1.6 3.6 3.6 0 .4-.1.8-.2 1.1 1 .7 1.6 1.8 1.6 3.1 0 2-1.6 3.6-3.6 3.6-.3 0-.6 0-.9-.1-.8 1.4-2.3 2.3-4 2.3s-3.2-.9-4-2.3c-.3.1-.6.1-.9.1-2 0-3.6-1.6-3.6-3.6 0-1.3.6-2.4 1.6-3.1-.1-.3-.2-.7-.2-1.1 0-2 1.6-3.6 3.6-3.6.3 0 .6 0 .9.1.8-1.4 2.3-2.3 4-2.3Z"
          fill="#fff"
          opacity="0.95"
        />
      </Box>
    );
  }
  if (provider === "gemini") {
    return (
      <Box
        component="svg"
        viewBox="0 0 24 24"
        sx={{ width: 28, height: 28, display: "block" }}
        aria-hidden
      >
        <path
          d="M12 2.4 13.7 9l6.6 1.7-6.6 1.7L12 19.1l-1.7-6.7L3.7 10.7 10.3 9 12 2.4Z"
          fill="#4285F4"
        />
        <path
          d="M18.6 14.2 19.4 17l2.8.8-2.8.8-.8 2.8-.8-2.8-2.8-.8 2.8-.8.8-2.8Z"
          fill="#FBBC05"
        />
      </Box>
    );
  }
  return (
    <Box
      component="svg"
      viewBox="0 0 24 24"
      sx={{ width: 28, height: 28, display: "block" }}
      aria-hidden
    >
      <rect x="2" y="2" width="20" height="20" rx="6" fill="#D97757" />
      <path
        d="M8.2 16.4 11.1 7h1.9l2.9 9.4h-1.8l-.6-2.1H10.6l-.6 2.1H8.2Zm2.8-3.5h2.1L12 9.3l-1 3.6Z"
        fill="#fff"
      />
    </Box>
  );
}
