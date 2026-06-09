import { StartClient } from "@tanstack/react-start/client";
import { hydrateRoot } from "react-dom/client";

// Default hat StrictMode enabled, finde ich aber für Demo-Zwecke
// nervig, deswegen ausgeschaltet
// https://tanstack.com/start/v0/docs/framework/react/guide/client-entry-point
hydrateRoot(document, <StartClient />);
