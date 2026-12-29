/** Single Zod entry point. jitless: no eval/new Function, so the strict CSP stays clean. */
import { z } from "zod";

z.config({ jitless: true });

export { z };
