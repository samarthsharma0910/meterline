/** Single place to rename the product. */
export const SITE = {
  name: "Tokenwise",
  tagline: "See what your LLM bill should cost.",
  description:
    "Describe your LLM workload and get a line-by-line cost breakdown, cheaper models that fit your quality bar, and the pricing levers you are missing.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;
