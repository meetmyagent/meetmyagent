import type { Metadata } from "next";
import StyleQuiz from "./StyleQuiz";

export const metadata: Metadata = {
  title: "What's your agent style? | Meet My Agent",
  description: "A 60-second quiz for real estate agents. Get a style card you can share, and get matched with clients who fit how you work.",
};

export default function StylePage() {
  return <StyleQuiz />;
}
