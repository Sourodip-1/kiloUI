"use client";

import * as React from "react";
import {
  ElasticTypingCursor,
  type ElasticTypingCursorProps,
} from "./elastic-typing-cursor";

export type EchoRippleCursorProps = Omit<ElasticTypingCursorProps, "variant">;

export function EchoRippleCursor(props: EchoRippleCursorProps) {
  return <ElasticTypingCursor {...props} variant="echo-ripple" />;
}

export default EchoRippleCursor;
