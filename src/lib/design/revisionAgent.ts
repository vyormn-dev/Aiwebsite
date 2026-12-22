import {
  designProviderLabel,
  inferDesignAiBackend,
  type DesignAiBackend,
} from "@/lib/design/providerRotation";

/**
 * Chat revisions stay with the agent that created the design:
 * personal-key Dedicated Design → api, Grok Designs → cursor.
 */
export function revisionBackendForConcept(input: {
  aiBackend?: string | null;
  model?: string | null;
  provider?: string | null;
}): DesignAiBackend {
  return inferDesignAiBackend(input) ?? "cursor";
}

export function dedicatedRevisionAgentLabel(
  provider: string | null | undefined,
): string {
  return `Dedicated ${designProviderLabel(provider)}`;
}
