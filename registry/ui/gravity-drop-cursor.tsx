"use client";

import * as React from "react";
import {
  ElasticTypingCursor,
  type ElasticTypingCursorProps,
} from "./elastic-typing-cursor";

export type GravityDropCursorProps = Omit<ElasticTypingCursorProps, "variant">;

export function GravityDropCursor(props: GravityDropCursorProps) {
  return <ElasticTypingCursor {...props} variant="gravity-drop" />;
}

export default GravityDropCursor;
