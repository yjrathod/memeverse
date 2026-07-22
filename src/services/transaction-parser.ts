const PROGRAMS = {
  RAYDIUM: "675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8",
  METEORA: "LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo",
  PUMPSWAP: "pAMMBay6oceH9fJKBRHGP5D4bD4sWpmSwMn52FMfXEA",
};


export function parseTransaction(tx: any) {
  const involved = [];

  const message = tx.transaction.message;

  for (const ix of message.instructions) {
    const account = message.accountKeys[ix.programIdIndex];

    const programId =
      typeof account === "string"
        ? account
        : account.pubkey.toString();

    for (const [name, address] of Object.entries(PROGRAMS)) {
      if (programId === address) {
        involved.push(name);
      }
    }
  }
  return involved;
}
