"use client";

import { useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { FiCopy, FiShare2, FiCheck, FiAlertTriangle } from "react-icons/fi";
import toast from "react-hot-toast";

export default function WalletQRCode({ walletAddress }: { walletAddress: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(walletAddress);
      setCopied(true);
      toast.success("Wallet address copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error("Failed to copy!");
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "My Wallet Address",
          text: `Here’s my wallet address: ${walletAddress}`,
        });
        toast.success("Shared successfully!");
      } catch (err) {
        toast.error("Share cancelled or failed");
      }
    } else {
      toast.error("Sharing not supported on this device");
    }
  };

  return (
    <div className="flex flex-col items-center gap-5 p-5 bg-white rounded-2xl shadow-md border border-gray-100 w-full max-w-sm mx-auto">
      {/* QR Code */}
      <QRCodeCanvas
        value={walletAddress}
        size={180}
        bgColor="#ffffff"
        fgColor="#000000"
        level="H"
        includeMargin
      />

      {/* Wallet Address */}
      <p className="text-sm font-mono break-all text-gray-700 text-center">
        {walletAddress}
      </p>

      {/* Buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-800 text-white hover:bg-gray-700 transition"
        >
          {copied ? <FiCheck /> : <FiCopy />}
          {copied ? "Copied" : "Copy"}
        </button>

        <button
          onClick={handleShare}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-500 transition"
        >
          <FiShare2 />
          Share
        </button>
      </div>

      {/* ✨ Disclaimer */}
      <div className="mt-4 p-3 text-xs text-gray-700 bg-gray-50 border border-gray-200 rounded-lg w-full">
        <div className="flex items-start gap-2">
          <FiAlertTriangle className="text-yellow-500 mt-0.5 flex-shrink-0" />
          <p className="leading-snug">
            <strong className="text-gray-800">Disclaimer:</strong>  
            Ensure all payments or investments are made <strong>only</strong> to the wallet address shown above.  
            After payment, kindly enter the amount correctly in the provided input field.  
            Our verification team will promptly review and confirm your request.
          </p>
        </div>
      </div>
    </div>
  );
}
