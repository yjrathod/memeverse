const PROGRAMS = {
  RAYDIUM: "675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8",
  METEORA: "LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo",
  PUMPSWAP: "pAMMBay6oceH9fJKBRHGP5D4bD4sWpmSwMn52FMfXEA",
} as const;

export interface ParsedTransaction {
  transactionId: string | null;
  type: "swap" | "transfer" | "unknown";
  transactionType: "swap" | "transfer" | "unknown";
  status: "success" | "failed" | "unknown";
  slot: bigint | null;
  blockTime: number | null;
  involved: string[];
  programNames: string[];
  programIds: string[];
  instructionCount: number;
  signerCount: number;
  fee: number | null;
  computeUnitsConsumed: number | null;
  accountKeys: string[];
  feePayer: string | null;
  description: string;
}

interface ParseContext {
  slot?: bigint | number | null;
  blockTime?: number | null;
}

function getAccountKey(account: unknown): string | null {
  if (typeof account === "string") {
    return account;
  }

  if (account && typeof account === "object" && "pubkey" in account) {
    const pubkey = (account as { pubkey?: { toString?: () => string } }).pubkey;
    if (pubkey && typeof pubkey.toString === "function") {
      return pubkey.toString();
    }
  }

  return null;
}

function getProgramName(programId: string): string | null {
  const match = Object.entries(PROGRAMS).find(([, address]) => address === programId);
  return match ? match[0] : null;
}

export function parseTransaction(tx: any, context?: ParseContext): ParsedTransaction | null {
  const transaction = tx?.transaction ?? tx;
  const message = transaction?.message;

  if (!message) {
    return null;
  }

  const instructions = Array.isArray(message.instructions) ? message.instructions : [];
  const accountKeys: string[] = Array.isArray(message.accountKeys)
    ? message.accountKeys
        .map((account: unknown) => getAccountKey(account))
        .filter((account: unknown): account is string => Boolean(account))
    : [];

  const programIds: string[] = instructions
    .map((instruction: any) => {
      const programIndex = Number(instruction?.programIdIndex ?? -1);
      const account = message.accountKeys?.[programIndex];
      return getAccountKey(account);
    })
    .filter((programId: unknown): programId is string => Boolean(programId));

  const involved: string[] = Array.from(
    new Set(
      programIds
        .map((programId) => getProgramName(programId))
        .filter((programName): programName is string => Boolean(programName))
    )
  );

  if (!instructions.length || !involved.length) {
    return null;
  }

  const status = tx?.meta?.err == null ? "success" : "failed";
  if (status !== "success") {
    return null;
  }

  const transactionType = "swap";
  const fee = typeof tx?.meta?.fee === "number" ? tx.meta.fee : null;
  const computeUnitsConsumed =
    typeof tx?.meta?.computeUnitsConsumed === "number" ? tx.meta.computeUnitsConsumed : null;
  const signerCount =
    typeof message?.header?.numRequiredSignatures === "number"
      ? message.header.numRequiredSignatures
      : 0;
  const transactionId = transaction?.signatures?.[0] ?? null;

  return {
    transactionId,
    type: transactionType,
    transactionType,
    status,
    slot: context?.slot != null ? BigInt(context.slot) : null,
    blockTime: typeof context?.blockTime === "number" ? context.blockTime : null,
    involved,
    programNames: involved,
    programIds,
    instructionCount: instructions.length,
    signerCount,
    fee,
    computeUnitsConsumed,
    accountKeys,
    feePayer: accountKeys[0] ?? null,
    description: involved.length
      ? `DEX interaction via ${involved.join(", ")}`
      : "General Solana transaction",
  };
}
