import type { Metadata } from "next";
import { Dashboard } from "./dashboard";

export const metadata: Metadata = {
  title: "Decision Center",
  description:
    "An interactive Simplyze analytics demo with dynamic insights and a what-if scenario lab.",
};

export default function Home() {
  return <Dashboard />;
}
