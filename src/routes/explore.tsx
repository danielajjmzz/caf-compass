import { createFileRoute, redirect } from "@tanstack/react-router";

// Explore is the home screen; keep old /explore links working.
export const Route = createFileRoute("/explore")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});
