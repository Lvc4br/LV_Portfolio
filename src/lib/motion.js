import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Register once at module load; components only consume the shared motion setup.
gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Creates a scoped GSAP media context with explicit motion-preference modes.
 * Animations are only started in the no-preference mode. Reduced-motion
 * consumers remain in their natural, fully visible CSS state.
 */
export function createMotionMedia(scope, { motion, reduced } = {}) {
  const media = gsap.matchMedia(scope);

  media.add(
    {
      motion: "(prefers-reduced-motion: no-preference)",
      reduced: "(prefers-reduced-motion: reduce)",
      desktop: "(min-width: 761px)",
    },
    (context) => {
      if (context.conditions.motion) motion?.(context);
      if (context.conditions.reduced) reduced?.(context);
    },
  );

  return media;
}

export { gsap, ScrollTrigger, useGSAP };
