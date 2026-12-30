"use client";

import * as React from "react";
import {
  ElasticTypingCursor,
  type ElasticTypingCursorProps,
} from "./elastic-typing-cursor";

export type BracketCaliperCursorProps = Omit<ElasticTypingCursorProps, "variant">;

export function BracketCaliperCursor(props: BracketCaliperCursorProps) {
  return <ElasticTypingCursor {...props} variant="bracket-caliper" />;
}

export default BracketCaliperCursor;
