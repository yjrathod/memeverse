import { solanaWs } from "../lib/solana.ts";

const controller = new AbortController();

export const slotSubscription = await solanaWs
  .slotNotifications()
  .subscribe({ abortSignal: controller.signal });
