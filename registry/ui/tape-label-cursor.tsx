"use client";

import * as React from "react";
import {
  ElasticTypingCursor,
  type ElasticTypingCursorProps,
} from "./elastic-typing-cursor";

export type TapeLabelCursorProps = Omit<ElasticTypingCursorProps, "variant">;

export function TapeLabelCursor(props: TapeLabelCursorProps) {
  return <ElasticTypingCursor {...props} variant="tape-label" />;
}

export default TapeLabelCursor;
