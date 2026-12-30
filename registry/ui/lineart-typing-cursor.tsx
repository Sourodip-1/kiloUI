"use client";

import * as React from "react";
import {
  ElasticTypingCursor,
  type ElasticTypingCursorProps,
} from "./elastic-typing-cursor";

export type LineartTypingCursorProps = Omit<ElasticTypingCursorProps, "variant">;

export function LineartTypingCursor(props: LineartTypingCursorProps) {
  return <ElasticTypingCursor {...props} variant="lineart-sketch" />;
}

export default LineartTypingCursor;
