"use client";

import * as React from "react";
import {
  ElasticTypingCursor,
  type ElasticTypingCursorProps,
} from "./elastic-typing-cursor";

export type PaperEngraveCursorProps = Omit<ElasticTypingCursorProps, "variant">;

export function PaperEngraveCursor(props: PaperEngraveCursorProps) {
  return <ElasticTypingCursor {...props} variant="paper-engrave" />;
}

export default PaperEngraveCursor;
