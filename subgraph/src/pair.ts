import {
  Mint as MintEvent,
  Burn as BurnEvent,
  Swap as SwapEvent,
  Sync as SyncEvent,
} from "../generated/templates/UniswapV2Pair/UniswapV2Pair";
import { Pair, Mint, Burn, Swap, Sync, Transaction, Factory, Token } from "../generated/schema";
import { ONE_BI, convertTokenToDecimal, convertEthToUSD } from "./utils";
import { BigInt } from "@graphprotocol/graph-ts";

// Handle Mint event (liquidity added)
export function handleMint(event: MintEvent): void {
  let pair = Pair.load(event.address.toHexString());
  if (pair === null) return;

  let transactionId = event.transaction.hash.toHexString();
  let transaction = _loadOrCreateTransaction(transactionId, event.block.number, event.block.timestamp);

  let mint = new Mint(`${transactionId}-${event.logIndex.toString()}`);
  mint.transaction = transactionId;
  mint.timestamp = event.block.timestamp;
  mint.pair = pair.id;
  mint.to = event.params.sender;
  mint.liquidity = convertTokenToDecimal(event.params.amount0, 18);
  mint.save();

  // Update pair and token data
  pair.txCount = pair.txCount.plus(ONE_BI);
  pair.save();
}

// Handle Burn event (liquidity removed)
export function handleBurn(event: BurnEvent): void {
  let pair = Pair.load(event.address.toHexString());
  if (pair === null) return;

  let transactionId = event.transaction.hash.toHexString();
  let transaction = _loadOrCreateTransaction(transactionId, event.block.number, event.block.timestamp);

  let burn = new Burn(`${transactionId}-${event.logIndex.toString()}`);
  burn.transaction = transactionId;
  burn.timestamp = event.block.timestamp;
  burn.pair = pair.id;
  burn.to = event.params.to;
  burn.liquidity = convertTokenToDecimal(event.params.amount0, 18);
  burn.amount0 = convertTokenToDecimal(event.params.amount0, 18);
  burn.amount1 = convertTokenToDecimal(event.params.amount1, 18);
  burn.save();

  // Update pair and token data
  pair.txCount = pair.txCount.plus(ONE_BI);
  pair.save();
}

// Handle Swap event
export function handleSwap(event: SwapEvent): void {
  let pair = Pair.load(event.address.toHexString());
  if (pair === null) return;

  let transactionId = event.transaction.hash.toHexString();
  let transaction = _loadOrCreateTransaction(transactionId, event.block.number, event.block.timestamp);

  let swap = new Swap(`${transactionId}-${event.logIndex.toString()}`);
  swap.transaction = transactionId;
  swap.timestamp = event.block.timestamp;
  swap.pair = pair.id;
  swap.sender = event.params.sender;
  swap.amount0In = convertTokenToDecimal(event.params.amount0In, 18);
  swap.amount1In = convertTokenToDecimal(event.params.amount1In, 18);
  swap.amount0Out = convertTokenToDecimal(event.params.amount0Out, 18);
  swap.amount1Out = convertTokenToDecimal(event.params.amount1Out, 18);
  swap.to = event.params.to;
  swap.save();

  // Update pair and token data
  pair.txCount = pair.txCount.plus(ONE_BI);
  pair.save();

  // Update factory total tx count
  let factory = Factory.load(pair.factory);
  if (factory !== null) {
    factory.totalTxCount = factory.totalTxCount.plus(ONE_BI);
    factory.save();
  }
}

// Handle Sync event (reserve updates)
export function handleSync(event: SyncEvent): void {
  let pair = Pair.load(event.address.toHexString());
  if (pair === null) return;

  // Load tokens to get actual decimals
  let token0 = Token.load(pair.token0);
  let token1 = Token.load(pair.token1);
  if (token0 === null || token1 === null) return;

  // Convert reserves using actual token decimals
  let reserve0 = convertTokenToDecimal(event.params.reserve0, token0.decimals);
  let reserve1 = convertTokenToDecimal(event.params.reserve1, token1.decimals);

  pair.reserve0 = reserve0;
  pair.reserve1 = reserve1;
  pair.reserveUSD = convertEthToUSD(reserve0.plus(reserve1));
  pair.save();

  let sync = new Sync(`${event.transaction.hash.toHexString()}-${event.logIndex.toString()}`);
  sync.pair = pair.id;
  sync.timestamp = event.block.timestamp;
  sync.reserve0 = reserve0;
  sync.reserve1 = reserve1;
  sync.save();
}

// Helper function to load or create transaction
function _loadOrCreateTransaction(txId: string, blockNumber: BigInt, timestamp: BigInt): Transaction {
  let transaction = Transaction.load(txId);
  if (transaction === null) {
    transaction = new Transaction(txId);
    transaction.blockNumber = blockNumber;
    transaction.timestamp = timestamp;
    transaction.save();
  }
  return transaction;
}
