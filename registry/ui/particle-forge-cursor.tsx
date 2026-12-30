"use client";

import * as React from "react";
import {
  ElasticTypingCursor,
  type ElasticTypingCursorProps,
} from "./elastic-typing-cursor";

export type ParticleForgeCursorProps = Omit<ElasticTypingCursorProps, "variant">;

export function ParticleForgeCursor(props: ParticleForgeCursorProps) {
  return <ElasticTypingCursor {...props} variant="particle-forge" />;
}

export default ParticleForgeCursor;
