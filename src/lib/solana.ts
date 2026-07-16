import { createSolanaRpc,
         createSolanaRpcSubscriptions
} from "@solana/kit";

export const SOLANA = {
    RPC: "https://api.devnet.solana.com",
    WS: "wss://api.devnet.solana.com",
};

export const solanaRpc = createSolanaRpc(SOLANA.RPC);
export const solanaWs = createSolanaRpcSubscriptions(SOLANA.WS);
