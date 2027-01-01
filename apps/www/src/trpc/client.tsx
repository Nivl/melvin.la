"use client";

import type { QueryClient } from "@tanstack/react-query";
import type { TRPCClient } from "@trpc/client";
import type { TRPCOptionsProxy } from "@trpc/tanstack-react-query";
import { createTRPCContext } from "@trpc/tanstack-react-query";
import type { FC, ReactNode } from "react";

import type { AppRouter } from "./routers/_app";

// Explicitly type exports because @trpc/tanstack-react-query@11.37.2 returns
// CreateTRPCContextResult without re-exporting it from its entrypoint (TS4023
// under `composite: true`).
export const {
  TRPCProvider,
  useTRPC,
}: {
  TRPCProvider: FC<{
    children: ReactNode;
    queryClient: QueryClient;
    trpcClient: TRPCClient<AppRouter>;
  }>;
  useTRPC: () => TRPCOptionsProxy<AppRouter>;
} = createTRPCContext<AppRouter>();
