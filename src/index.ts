import { startIndexer } from "./services/transaction-parser.ts";

console.log("Memeverse indexer starting...");
await startIndexer();