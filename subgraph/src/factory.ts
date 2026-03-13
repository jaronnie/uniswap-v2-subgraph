import { PairCreated as PairCreatedEvent } from "../generated/UniswapV2Factory/UniswapV2Factory";
import { Factory, Pair, Token } from "../generated/schema";
import { UniswapV2Pair as UniswapV2PairTemplate } from "../generated/templates";
import { ONE_BI, ZERO_BD, ZERO_BI } from "./utils";
// import { fetchTokenInfo } from "./token"; // Temporarily disabled

export function handlePairCreated(event: PairCreatedEvent): void {
  // Create factory entity
  let factory = Factory.load(event.address.toHexString());
  if (factory === null) {
    factory = new Factory(event.address.toHexString());
    factory.pairCount = ZERO_BI;
    factory.totalVolumeUSD = ZERO_BD;
    factory.totalLiquidityUSD = ZERO_BD;
    factory.totalTxCount = ZERO_BI;
  }

  // Create token entities with default values
  let token0 = Token.load(event.params.token0.toHexString());
  if (token0 === null) {
    token0 = new Token(event.params.token0.toHexString());
    token0.symbol = "USDT"; // Default fallback
    token0.name = "Tether USD";
    token0.decimals = 6;
    token0.totalLiquidity = ZERO_BD;
    token0.txCount = ZERO_BI;
    token0.save();

    // TODO: Fetch actual token info from contract (disabled due to gas limit issue)
    // fetchTokenInfo(event.params.token0, token0);
  }

  let token1 = Token.load(event.params.token1.toHexString());
  if (token1 === null) {
    token1 = new Token(event.params.token1.toHexString());
    token1.symbol = "SOL"; // Default fallback (now using SOL)
    token1.name = "Wrapped SOL";
    token1.decimals = 18;
    token1.totalLiquidity = ZERO_BD;
    token1.txCount = ZERO_BI;
    token1.save();

    // TODO: Fetch actual token info from contract (disabled due to gas limit issue)
    // fetchTokenInfo(event.params.token1, token1);
  }

  // Create pair entity
  let pair = new Pair(event.params.pair.toHexString());
  pair.factory = factory.id;
  pair.token0 = token0.id;
  pair.token1 = token1.id;
  pair.reserve0 = ZERO_BD;
  pair.reserve1 = ZERO_BD;
  pair.totalSupply = ZERO_BD;
  pair.reserveUSD = ZERO_BD;
  pair.reserveETH = ZERO_BD;
  pair.txCount = ZERO_BI;
  pair.createdAtTimestamp = event.block.timestamp;
  pair.createdAtBlockNumber = event.block.number;
  pair.save();

  // Create a data source for the new pair
  UniswapV2PairTemplate.create(event.params.pair);

  // Update factory
  factory.pairCount = factory.pairCount.plus(ONE_BI);
  factory.save();
}
