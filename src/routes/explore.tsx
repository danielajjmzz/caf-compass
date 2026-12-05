import { createFileRoute, redirect } from "@tanstack/react-router";

// Explore was folded into the Now screen; keep old links working.
export const Route = createFileRoute("/explore")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});
