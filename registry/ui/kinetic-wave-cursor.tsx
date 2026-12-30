"use client";

import * as React from "react";
import {
  ElasticTypingCursor,
  type ElasticTypingCursorProps,
} from "./elastic-typing-cursor";

export type KineticWaveCursorProps = Omit<ElasticTypingCursorProps, "variant">;

export function KineticWaveCursor(props: KineticWaveCursorProps) {
  return <ElasticTypingCursor {...props} variant="kinetic-wave" />;
}

export default KineticWaveCursor;
