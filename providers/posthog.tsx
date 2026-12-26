"use client";

import type { PostHog } from "posthog-js";
import { useEffect, useState, type ComponentType, type ReactNode } from "react";

type PostHogProviderComponent = ComponentType<{
  client: PostHog;
  children?: ReactNode;
}>;

let posthogInitialized = false;

export default function PostHogProviderWrapper({
  children,
}: {
  children: ReactNode;
}) {
  const [state, setState] = useState<{
    client: PostHog;
    Provider: PostHogProviderComponent;
  } | null>(null);
  const key = process.env.NEXT_PUBLIC_POSTHOG_API_KEY;

  useEffect(() => {
    if (!key || typeof window === "undefined") return;
    let cancelled = false;

    Promise.all([import("posthog-js"), import("posthog-js/react")]).then(
      ([posthogModule, reactModule]) => {
        if (cancelled) return;
        const posthog = posthogModule.default;
        if (!posthogInitialized) {
          posthog.init(key, {
            api_host: process.env.NEXT_PUBLIC_POSTHOG_API_HOST,
            person_profiles: "always",
          });
          posthogInitialized = true;
        }
        setState({
          client: posthog,
          Provider: reactModule.PostHogProvider,
        });
      }
    );

    return () => {
      cancelled = true;
    };
  }, [key]);

  if (!key || !state) {
    return <>{children}</>;
  }

  const { Provider, client } = state;
  return <Provider client={client}>{children}</Provider>;
}
