import type { Metadata } from "next";
import { ResultsView } from "@/components/ResultsView";

export const metadata: Metadata = {
  title: "Your LLM cost report",
  description:
    "See your current LLM spend, optimised spend, annual savings, lever-by-lever breakdown and the best model options for each workload line.",
};

export default function ResultsPage() {
  return <ResultsView />;
}
