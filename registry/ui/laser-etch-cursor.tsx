"use client";

import * as React from "react";
import {
  ElasticTypingCursor,
  type ElasticTypingCursorProps,
} from "./elastic-typing-cursor";

export type LaserEtchCursorProps = Omit<ElasticTypingCursorProps, "variant">;

export function LaserEtchCursor(props: LaserEtchCursorProps) {
  return <ElasticTypingCursor {...props} variant="laser-etch" />;
}

export default LaserEtchCursor;
