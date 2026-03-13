import { Token } from "../generated/schema";
import { BigInt, Address } from "@graphprotocol/graph-ts";
import { IERC20 } from "../generated/UniswapV2Factory/IERC20";

// Helper function to load token info from contract
export function fetchTokenInfo(tokenAddress: Address, token: Token): void {
  let contract = IERC20.bind(tokenAddress);

  // Try to fetch name
  let nameResult = contract.try_name();
  if (!nameResult.reverted) {
    token.name = nameResult.value;
  }

  // Try to fetch symbol
  let symbolResult = contract.try_symbol();
  if (!symbolResult.reverted) {
    token.symbol = symbolResult.value;
  }

  // Try to fetch decimals (uint8 is already i32 in AssemblyScript)
  let decimalsResult = contract.try_decimals();
  if (!decimalsResult.reverted) {
    token.decimals = decimalsResult.value;
  }

  token.save();
}
