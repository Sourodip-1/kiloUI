import type { Metadata } from "next";
import { AnimatedCodeBlockPlayground } from "@/components/animated-code-block-playground";

export const metadata: Metadata = {
  title: "Animated Code Block Playground | KiloUI",
  description:
    "Interactive dark-mode animated code-block playground with live syntax highlighting, autoplay tab progress, smooth line transitions, and full customization.",
};

export default function AnimatedCodeBlockPage() {
  return (
    <main>
      <AnimatedCodeBlockPlayground />
    </main>
  );
}
