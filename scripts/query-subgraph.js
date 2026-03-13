const http = require("http");

/**
 * Query Uniswap V2 Subgraph
 */
function querySubgraph(query) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ query });

    const options = {
      hostname: "localhost",
      port: 8000,
      path: "/subgraphs/name/uniswap-v2-subgraph",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": data.length,
      },
    };

    const req = http.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => {
        try {
          const result = JSON.parse(body);
          if (result.errors) {
            reject(new Error(JSON.stringify(result.errors)));
          } else {
            resolve(result.data);
          }
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on("error", reject);
    req.write(data);
    req.end();
  });
}

async function main() {
  console.log("🔍 Querying Uniswap V2 Subgraph\n");

  // Query Factory
  console.log("📊 Factory:");
  try {
    const factoryData = await querySubgraph(`
      {
        factories(first: 1) {
          id
          pairCount
          totalVolumeUSD
          totalLiquidityUSD
          totalTxCount
        }
      }
    `);
    console.log(JSON.stringify(factoryData, null, 2));
  } catch (e) {
    console.error("Query failed:", e.message);
  }

  // Query Tokens
  console.log("\n🪙 Tokens:");
  try {
    const tokenData = await querySubgraph(`
      {
        tokens(first: 10, orderBy: totalLiquidity, orderDirection: desc) {
          id
          symbol
          name
          decimals
          totalLiquidity
          txCount
        }
      }
    `);
    console.log(JSON.stringify(tokenData, null, 2));
  } catch (e) {
    console.error("Query failed:", e.message);
  }

  // Query Pairs
  console.log("\n💱 Pairs:");
  try {
    const pairData = await querySubgraph(`
      {
        pairs(first: 10, orderBy: txCount, orderDirection: desc) {
          id
          token0 {
            id
            symbol
          }
          token1 {
            id
            symbol
          }
          reserve0
          reserve1
          reserveUSD
          txCount
          createdAtTimestamp
        }
      }
    `);
    console.log(JSON.stringify(pairData, null, 2));
  } catch (e) {
    console.error("Query failed:", e.message);
  }

  // Query Mints
  console.log("\n💧 Mints (Liquidity Added):");
  try {
    const mintData = await querySubgraph(`
      {
        mints(first: 10, orderBy: timestamp, orderDirection: desc) {
          id
          transaction {
            id
          }
          pair {
            id
            token0 {
              symbol
            }
            token1 {
              symbol
            }
          }
          to
          liquidity
          timestamp
        }
      }
    `);
    console.log(JSON.stringify(mintData, null, 2));
  } catch (e) {
    console.error("Query failed:", e.message);
  }

  // Query Swaps
  console.log("\n🔄 Swaps:");
  try {
    const swapData = await querySubgraph(`
      {
        swaps(first: 10, orderBy: timestamp, orderDirection: desc) {
          id
          transaction {
            id
          }
          pair {
            id
            token0 {
              symbol
            }
            token1 {
              symbol
            }
          }
          sender
          amount0In
          amount1In
          amount0Out
          amount1Out
          to
          timestamp
        }
      }
    `);
    console.log(JSON.stringify(swapData, null, 2));
  } catch (e) {
    console.error("Query failed:", e.message);
  }

  // Query Subgraph sync status
  console.log("\n📊 Subgraph Sync Status:");
  try {
    const statusData = await querySubgraph(`
      {
        _meta {
          block {
            number
            hash
            timestamp
          }
          deployment
          hasIndexingErrors
        }
      }
    `);
    console.log(JSON.stringify(statusData, null, 2));
  } catch (e) {
    console.error("Query failed:", e.message);
  }
}

main().catch(console.error);
