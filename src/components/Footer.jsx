"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { CgArrowDown } from "react-icons/cg";
import { formatUSD, formatPercent } from "@/lib/utils";

const FOOTER_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Investment", href: "/investment" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
];

const COIN_IDS = [
  "bitcoin",
  "ethereum",
  "solana",
  "binancecoin",
  "xrp",
  "litecoin",
].join(",");

const Footer = () => {
  const [tickers, setTickers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const fetchTickers = async () => {
      try {
        setIsLoading(true);
        setHasError(false);

        const res = await fetch(
          `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${COIN_IDS}&order=market_cap_desc&sparkline=false`
        );

        if (!res.ok) {
          throw new Error("Footer ticker fetch failed.");
        }

        const data = await res.json();
        setTickers(data);
      } catch (error) {
        console.error("❌ Footer ticker error:", error);
        setHasError(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTickers();
    const interval = setInterval(fetchTickers, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <footer
      className="w-full bg-primary border-t border-blue-300/20 relative overflow-hidden px-6 py-10 sm:px-10"
      style={{
        backgroundImage:
          "linear-gradient(rgba(147,197,253,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(147,197,253,.05) 1px,transparent 1px)",
        backgroundSize: "40px 40px",
      }}
    >
      <div
        className="absolute bottom-[-60px] left-1/2 -translate-x-1/2 w-[500px] h-[120px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse,rgba(147,197,253,.12) 0%,transparent 70%)",
        }}
      />

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="grid gap-10 lg:grid-cols-[1.7fr_1fr]">
          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <span
                className="text-white text-[22px] font-extrabold tracking-tight"
                style={{ fontFamily: "'Syne', sans-serif" }}
              >
                Crypto<span className="text-blue-300">Vest</span>Hub
              </span>
              <span className="text-[10px] text-blue-300/70 tracking-[3px] uppercase font-mono">
                Decentralized · Secure · Always On
              </span>
            </div>
            <p className="max-w-xl text-sm leading-6 text-white/70">
              We surface real-time cryptocurrency quotes directly from CoinGecko.
              Every price shown here is loaded from the official CoinGecko market
              endpoints and displayed consistently in USD format.
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {FOOTER_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm text-white/70 hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-blue-300/20 bg-white/5 p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[2px] text-blue-100/70 font-mono">
                  Live market quotes
                </p>
                <p className="mt-1 text-sm text-white/80">Powered by CoinGecko</p>
              </div>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[1px] text-blue-200">
                USD
              </span>
            </div>

            <div className="mt-5 grid gap-3">
              {isLoading ? (
                <p className="text-sm text-gray-300">Loading prices...</p>
              ) : hasError ? (
                <p className="text-sm text-red-300">
                  Live market data unavailable.
                </p>
              ) : (
                tickers.map((coin, index) => (
                  <div
                    key={coin.id || index}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <Image
                        src={coin.image}
                        alt={coin.symbol}
                        width={28}
                        height={28}
                        className="rounded-full"
                      />
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {coin.symbol.toUpperCase()}
                        </p>
                        <p className="text-xs text-white/60">{coin.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-white">
                        {formatUSD(coin.current_price)}
                      </p>
                      <p
                        className={`text-xs font-semibold ${
                          coin.price_change_24h >= 0
                            ? "text-green-300"
                            : "text-red-300"
                        }`}
                      >
                        <CgArrowDown
                          className={`inline-block mr-1 ${
                            coin.price_change_24h >= 0 ? "rotate-180" : ""
                          }`}
                        />
                        {formatUSD(coin.price_change_24h)} (
                        {formatPercent(coin.price_change_percentage_24h)})
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-blue-300/10 pt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-white/50 tracking-[.5px] font-mono">
            © 2025 <span className="text-blue-300">CryptoVestHub</span> · All rights reserved
          </p>

          <div className="flex flex-wrap gap-2 text-[11px] text-white/60">
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
              Network Live
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
              SSL Secured
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
              Web3 Ready
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
