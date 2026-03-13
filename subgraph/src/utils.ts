import { BigDecimal, BigInt } from "@graphprotocol/graph-ts";

// Constants
export const ZERO_BI = BigInt.fromI32(0);
export const ONE_BI = BigInt.fromI32(1);
export const ZERO_BD = BigDecimal.fromString("0");
export const ONE_BD = BigDecimal.fromString("1");
export const BI_18 = BigInt.fromI32(18);

// Convert BigInt to BigDecimal
export function exponentToBigDecimal(decimals: i32): BigDecimal {
  let bd = BigDecimal.fromString("1");
  for (let i = 0; i < decimals; i++) {
    bd = bd.times(BigDecimal.fromString("10"));
  }
  return bd;
}

// Convert token amount to BigDecimal
export function convertTokenToDecimal(tokenAmount: BigInt, exchangeDecimals: i32): BigDecimal {
  if (exchangeDecimals == 0) {
    return tokenAmount.toBigDecimal();
  }
  return tokenAmount.toBigDecimal().div(exponentToBigDecimal(exchangeDecimals));
}

// Convert ETH to USD (mock value for now)
export const ETH_USD_PRICE = BigDecimal.fromString("2000");

export function convertEthToUSD(ethAmount: BigDecimal): BigDecimal {
  return ethAmount.times(ETH_USD_PRICE);
}
