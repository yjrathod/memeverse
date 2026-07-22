import {
  createSolanaRpc,
  createSolanaRpcSubscriptions
} from "@solana/kit";

export const SOLANA = {
  RPC: "https://api.mainnet-beta.solana.com",
  WS: "wss://api.mainnet-beta.solana.com",
};

export const solanaRpc = createSolanaRpc(SOLANA.RPC);
export const solanaWs = createSolanaRpcSubscriptions(SOLANA.WS);
