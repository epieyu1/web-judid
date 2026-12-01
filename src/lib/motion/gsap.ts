"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export const EASE_EDITORIAL = "cubic-bezier(0.16, 1, 0.3, 1)";
export const EASE_GSAP = "expo.out";

export { gsap, ScrollTrigger, SplitText, useGSAP };
