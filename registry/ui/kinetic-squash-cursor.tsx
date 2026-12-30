"use client";

import * as React from "react";
import {
  ElasticTypingCursor,
  type ElasticTypingCursorProps,
} from "./elastic-typing-cursor";

export type KineticSquashCursorProps = Omit<ElasticTypingCursorProps, "variant">;

export function KineticSquashCursor(props: KineticSquashCursorProps) {
  return <ElasticTypingCursor {...props} variant="kinetic-squash" />;
}

export default KineticSquashCursor;
