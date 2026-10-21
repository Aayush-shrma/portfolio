"use client";

import { ReactLenis } from "lenis/react";
import { MotionConfig, useReducedMotion } from "motion/react";
import { ThemeProvider } from "next-themes";
import "lenis/dist/lenis.css";

export function Providers({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const content = (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ThemeProvider>
  );
  if (reduce) return content;
  return (
    <ReactLenis root options={{ lerp: 0.09, wheelMultiplier: 1, anchors: { offset: -64 } }}>
      {content}
    </ReactLenis>
  );
}
