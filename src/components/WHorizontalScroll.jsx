"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CgArrowDown } from "react-icons/cg";
import { formatUSD, formatPercent } from "@/lib/utils";

const COIN_IDS = [
  "bitcoin",
  "bitcoin-gold",
  "dash",
  "ethereum-classic",
  "ethereum",
  "litecoin",
  "tether",
  "monero",
  "xrp",
  "solana",
  "binancecoin",
  "tron",
].join(",");

const WHorizontalScroll = () => {
  const [coins, setCoins] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCoins = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const res = await fetch(
          `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${COIN_IDS}&order=market_cap_desc&sparkline=false`
        );

        if (!res.ok) {
          throw new Error("Failed to load wide ticker coin data.");
        }

        const data = await res.json();
        setCoins(data);
      } catch (err) {
        console.error("❌ WHorizontalScroll fetch error:", err);
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCoins();
    const interval = setInterval(fetchCoins, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white py-2 w-full overflow-x-hidden text-blue-600">
      <div className="flex animate-scroll hover:animate-none whitespace-nowrap">
        {isLoading ? (
          <p className="text-sm text-gray-500 px-3">Loading coin prices...</p>
        ) : error ? (
          <p className="text-sm text-red-500 px-3">
            Live market data is temporarily unavailable.
          </p>
        ) : (
          coins.map((coin, i) => (
            <div key={i} className="flex flex-col items-start px-3">
              <div className="flex items-center text-sm font-medium mb-1">
                <Image
                  src={coin.image}
                  alt={coin.symbol}
                  width={20}
                  height={20}
                  className="inline-block mr-2 rounded-lg"
                />
                {coin.name} ({coin.symbol.toUpperCase()})
              </div>

              <div className="flex items-center space-x-2 text-sm">
                <span>{formatUSD(coin.current_price)}</span>
                <span
                  className={`flex items-center font-semibold ${
                    coin.price_change_24h >= 0
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  <CgArrowDown
                    className={`${
                      coin.price_change_24h >= 0 ? "rotate-180" : ""
                    } mr-1`}
                  />
                  {formatUSD(coin.price_change_24h)} (
                  {formatPercent(coin.price_change_percentage_24h)})
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default WHorizontalScroll;
