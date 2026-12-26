import type { QueryClient } from "@tanstack/react-query";
import { QueryClientProvider } from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink, routerType } from "@trpc/client";
import { useState } from "react";

import { getWindow } from "#shared/utils/window";

import { TRPCProvider } from "./client";
import { makeQueryClient } from "./query-client";
import type { AppRouter } from "./routers/_app";

let browserQueryClient: QueryClient | undefined = undefined;

const getQueryClient = () => {
  if (getWindow() === undefined) {
    // Server: always make a new query client
    return makeQueryClient();
  }
  // Browser: make a new query client if we don't already have one
  // This is very important, so we don't re-make a new client if React
  // suspends during the initial render. This may not be needed if we
  // have a suspense boundary BELOW the creation of the query client
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
};

const getUrl = () => {
  const base = (() => {
    if (getWindow() !== undefined) {
      return "";
    }
    if (process.env.VERCEL_URL) {
      return `https://${process.env.VERCEL_URL}`;
    }
    return "http://localhost:3000";
  })();

  return `${base}/api/trpc`;
};

export function TRPCReactProvider(
  props: Readonly<{
    children: React.ReactNode;
  }>,
) {
  // NOTE: Avoid useState when initializing the query client if you don't
  //       have a suspense boundary between this and the code that may
  //       suspend because React will throw away the client on the initial
  //       render if it suspends and there is no boundary
  const queryClient = getQueryClient();

  // eslint-disable-next-line react/hook-use-state
  const [trpcClient] = useState(() =>
    createTRPCClient({
      links: [
        httpBatchLink({
          url: getUrl(),
        }),
      ],
      router: routerType<AppRouter>(),
    }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        {props.children}
      </TRPCProvider>
    </QueryClientProvider>
  );
}
