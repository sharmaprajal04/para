"use client";

import { useState } from "react";
import { useAccount, useWallet, setIsOpen } from "@getpara/react-sdk";
import { Coins, ArrowLeft, Shield, Lock, CheckCircle2, AlertCircle, LogOut } from "lucide-react";
import Link from "next/link";
import { policyToReadableRules, buildAllowancePolicy } from "@/lib/permissions";
import { useLogout } from "@getpara/react-sdk";

export default function ChildPage() {
  const { isConnected, isLoading, embedded } = useAccount();
  const { data: wallet } = useWallet();
  const { mutate: logout } = useLogout();
  const [showDetails, setShowDetails] = useState(false);

  // Demo policy — in production this would be fetched from Para's backend
  // based on the logged-in user's wallet permissions
  const DEMO_CONFIG = {
    maxTransactionValueUSD: 15,
    allowlistedAddresses: [],
    childEmail: embedded?.email || "child@test.getpara.com",
  };

  const demoPolicy = buildAllowancePolicy(DEMO_CONFIG, "allowance-wallet-beta");
  const readableRules = policyToReadableRules(demoPolicy);

  const handleOpenModal = () => {
    setIsOpen(true);
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-white/40 hover:text-white/70 transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-emerald-500 rounded-lg flex items-center justify-center">
                <Coins className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-white font-semibold">AllowanceWallet</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isConnected && (
              <>
                <span className="text-white/40 text-sm hidden sm:block">
                  {embedded?.email || wallet?.address?.slice(0, 8) + "..." || "Connected"}
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-white/40 hover:text-white/70 text-sm transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </>
            )}
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-full px-3 py-1">
              <span className="text-emerald-300 text-xs font-medium">Child</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 text-white/40 py-20">
            <div className="w-5 h-5 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
            <span>Loading...</span>
          </div>
        ) : !isConnected ? (
          /* Login screen */
          <div className="max-w-md mx-auto text-center">
            <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Coins className="w-8 h-8 text-emerald-400" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-3">Your Allowance Wallet</h1>
            <p className="text-white/50 mb-8">
              Sign in with Para to view your wallet and see the rules your parent has set.
              Use a test email ending in <code className="text-emerald-300 bg-emerald-500/10 px-1 rounded">@test.getpara.com</code> with code <code className="text-emerald-300 bg-emerald-500/10 px-1 rounded">123456</code>.
            </p>
            <button
              onClick={handleOpenModal}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 rounded-xl transition-colors"
            >
              Sign In with Para
            </button>
          </div>
        ) : (
          /* Logged-in view */
          <div className="max-w-2xl mx-auto">
            {/* Welcome */}
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Coins className="w-8 h-8 text-emerald-400" />
              </div>
              <h1 className="text-3xl font-bold text-white mb-2">Your Allowance Wallet</h1>
              <p className="text-white/50 text-sm">
                Signed in as <span className="text-emerald-300">{embedded?.email || "Connected"}</span>
              </p>
              {wallet && (
                <p className="text-white/30 text-xs font-mono mt-1">{wallet.address}</p>
              )}
            </div>

            {/* First-login notice */}
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-5 mb-6 flex gap-3">
              <AlertCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-emerald-300 font-medium text-sm mb-1">Welcome! Your wallet has rules</h3>
                <p className="text-white/50 text-sm">
                  Your parent has set up this wallet with Para permissions. The rules below are
                  enforced by Para&apos;s backend — they cannot be bypassed.
                </p>
              </div>
            </div>

            {/* Rules */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 bg-indigo-500/20 rounded-xl flex items-center justify-center">
                  <Shield className="w-4.5 h-4.5 text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-white font-semibold">Your Wallet Rules</h2>
                  <p className="text-white/40 text-xs">Enforced by Para on every transaction</p>
                </div>
              </div>

              <ul className="space-y-3 mb-4">
                {/* Network */}
                <li className="flex items-start gap-3">
                  <div className="w-7 h-7 bg-blue-500/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-2 h-2 bg-blue-400 rounded-full" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">Base Network Only</p>
                    <p className="text-white/40 text-xs">All transactions are restricted to the Base chain (chainId: 8453)</p>
                  </div>
                </li>

                {/* Max value */}
                <li className="flex items-start gap-3">
                  <div className="w-7 h-7 bg-amber-500/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-amber-400 text-xs font-bold">$</span>
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">Max ${DEMO_CONFIG.maxTransactionValueUSD} Per Transaction</p>
                    <p className="text-white/40 text-xs">You cannot send more than ${DEMO_CONFIG.maxTransactionValueUSD} USD in a single transaction</p>
                  </div>
                </li>

                {readableRules.map((rule, i) => {
                  if (rule.startsWith("  •") || rule.includes("Base")) return null;
                  return (
                    <li key={i} className="flex items-start gap-3">
                      <div className="w-7 h-7 bg-emerald-500/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      </div>
                      <div>
                        <p className="text-white/70 text-sm">{rule}</p>
                      </div>
                    </li>
                  );
                })}

                {/* Blocked actions */}
                <li className="flex items-start gap-3">
                  <div className="w-7 h-7 bg-red-500/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Lock className="w-3.5 h-3.5 text-red-400" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">No Contract Deployments</p>
                    <p className="text-white/40 text-xs">Deploying smart contracts is blocked</p>
                  </div>
                </li>
              </ul>
            </div>

            {/* Para Policy Schema */}
            <div className="bg-black/30 border border-white/10 rounded-2xl overflow-hidden mb-6">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="w-full flex items-center justify-between px-5 py-3 text-left hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
                  </div>
                  <span className="text-white/50 text-xs">Raw Para Policy — Click to {showDetails ? "hide" : "show"}</span>
                </div>
                <Shield className="w-4 h-4 text-white/30" />
              </button>
              {showDetails && (
                <div className="border-t border-white/10 p-4 overflow-x-auto">
                  <pre className="text-xs text-green-400/80 leading-relaxed">
                    {JSON.stringify(demoPolicy, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            {/* Permitted scope */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 text-center">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
                <p className="text-white text-sm font-medium">Transfers</p>
                <p className="text-white/40 text-xs">Up to ${DEMO_CONFIG.maxTransactionValueUSD}</p>
              </div>
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-center">
                <Lock className="w-5 h-5 text-red-400 mx-auto mb-2" />
                <p className="text-white text-sm font-medium">Deploy Contracts</p>
                <p className="text-white/40 text-xs">Blocked</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
