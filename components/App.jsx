"use client";
import { useEffect } from "react";
import { SHELL } from "./shell";
import { startEngine } from "../lib/engine";

export default function App({ product }) {
  const name = product === "full" ? "EnquiraCRM" : "Enquira";
  const other = product === "full" ? "Enquira" : "EnquiraCRM";
  const html = SHELL.replaceAll("{{PRODUCT_NAME}}", name).replaceAll("{{OTHER_NAME}}", other);

  // The engine is bundled with the page, so the app appears as soon as the page loads.
  useEffect(() => {
    startEngine({ product });
  }, [product]);

  return <div id="enq-root" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
