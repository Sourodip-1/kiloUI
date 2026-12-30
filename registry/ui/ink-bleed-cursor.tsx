"use client";

import * as React from "react";
import {
  ElasticTypingCursor,
  type ElasticTypingCursorProps,
} from "./elastic-typing-cursor";

export type InkBleedCursorProps = Omit<ElasticTypingCursorProps, "variant">;

export function InkBleedCursor(props: InkBleedCursorProps) {
  return <ElasticTypingCursor {...props} variant="ink-bleed" />;
}

export default InkBleedCursor;
