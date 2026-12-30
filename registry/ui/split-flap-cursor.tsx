"use client";

import * as React from "react";
import {
  ElasticTypingCursor,
  type ElasticTypingCursorProps,
} from "./elastic-typing-cursor";

export type SplitFlapCursorProps = Omit<ElasticTypingCursorProps, "variant">;

export function SplitFlapCursor(props: SplitFlapCursorProps) {
  return <ElasticTypingCursor {...props} variant="split-flap" />;
}

export default SplitFlapCursor;
