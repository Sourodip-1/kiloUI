"use client";

import * as React from "react";
import {
  ElasticTypingCursor,
  type ElasticTypingCursorProps,
} from "./elastic-typing-cursor";

export type CipherDecodeCursorProps = Omit<ElasticTypingCursorProps, "variant">;

export function CipherDecodeCursor(props: CipherDecodeCursorProps) {
  return <ElasticTypingCursor {...props} variant="cipher-decode" />;
}

export default CipherDecodeCursor;
