import { createFileRoute } from "@tanstack/react-router";
import { PortfolioHome } from "@/components/portfolio-home";
import { contentQuery } from "@/lib/content-query";
import { portfolioHead } from "@/lib/portfolio-head";
export const Route = createFileRoute("/")({
  loader: ({context})=>context.queryClient.ensureQueryData(contentQuery),
  head: ({loaderData}) =>
    portfolioHead(
      loaderData?.pages?.home?.metaTitle.en ??
      "Baraa Mahmoud Abu Watfa — AI Automation Developer & Software Engineer",
      loaderData?.pages?.home?.metaDescription.en ?? "Explore Baraa’s software engineering, quality assurance, AI-assisted creative work, and workflow automation portfolio.",
    ),
  component: PortfolioHome,
});
