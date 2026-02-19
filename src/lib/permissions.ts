// Para Permissions Architecture Types
// Based on the official Para permissions schema

export type PermissionEffect = "ALLOW" | "DENY";
export type PermissionType = "TRANSFER" | "SIGN_MESSAGE" | "SMART_CONTRACT" | "DEPLOY_CONTRACT";
export type ConditionType = "STATIC";
export type ConditionResource = "VALUE" | "TO_ADDRESS" | "ARGUMENTS[1]";
export type ConditionComparator = "EQUALS" | "GREATER_THAN" | "INCLUDED_IN";

export interface PolicyCondition {
  type: ConditionType;
  resource: ConditionResource;
  comparator: ConditionComparator;
  reference: number | string | string[];
}

export interface PolicyPermission {
  effect: PermissionEffect;
  chainId: string;
  type: PermissionType;
  smartContractFunction?: string;
  smartContractAddress?: string;
  conditions: PolicyCondition[];
}

export interface PolicyScope {
  name: string;
  description: string;
  required: boolean;
  permissions: PolicyPermission[];
}

export interface ParaPolicy {
  partnerId: string;
  validFrom?: number;
  validTo?: number;
  scopes: PolicyScope[];
}

// Allowance wallet policy configuration
export interface AllowanceConfig {
  maxTransactionValueUSD: number;
  allowlistedAddresses: string[];
  childEmail: string;
}

// Build a Para-compliant policy from allowance config
// Chain: Base (chainId 8453)
export function buildAllowancePolicy(config: AllowanceConfig, partnerId: string): ParaPolicy {
  const BASE_CHAIN_ID = "8453";

  const permissions: PolicyPermission[] = [
    // ALLOW transfers on Base
    {
      effect: "ALLOW",
      chainId: BASE_CHAIN_ID,
      type: "TRANSFER",
      conditions: [
        // Restrict by max value (in wei-equivalent; we store as USD cents for clarity)
        // Reference: max USD value * 1e18 (in wei, assuming 1 USD ~ 1e18 wei for demo)
        // In practice, Para backend converts USD to wei using live price feeds
        {
          type: "STATIC",
          resource: "VALUE",
          comparator: "GREATER_THAN",
          // Store as USD * 100 (cents) so backend can compare
          reference: 0, // minimum: allow any positive value
        },
        {
          type: "STATIC",
          resource: "VALUE",
          comparator: "EQUALS",
          // max value in USD (stored as a number, Para backend enforces)
          reference: config.maxTransactionValueUSD,
        },
      ],
    },
    // DENY contract deployments
    {
      effect: "DENY",
      chainId: BASE_CHAIN_ID,
      type: "DEPLOY_CONTRACT",
      conditions: [],
    },
  ];

  // If allowlist provided, add TO_ADDRESS condition
  if (config.allowlistedAddresses.length > 0) {
    permissions[0].conditions.push({
      type: "STATIC",
      resource: "TO_ADDRESS",
      comparator: "INCLUDED_IN",
      reference: config.allowlistedAddresses,
    });
  }

  return {
    partnerId,
    scopes: [
      {
        name: "Allowance Transfer",
        description: `Send up to $${config.maxTransactionValueUSD} USD per transaction on Base network`,
        required: true,
        permissions,
      },
      {
        name: "No Contract Deployments",
        description: "Contract deployments are not permitted",
        required: true,
        permissions: [
          {
            effect: "DENY",
            chainId: BASE_CHAIN_ID,
            type: "DEPLOY_CONTRACT",
            conditions: [],
          },
        ],
      },
    ],
  };
}

// Human-readable rule descriptions
export function policyToReadableRules(policy: ParaPolicy): string[] {
  const rules: string[] = [];

  for (const scope of policy.scopes) {
    for (const perm of scope.permissions) {
      const chainLabel = perm.chainId === "8453" ? "Base" : `Chain ${perm.chainId}`;

      if (perm.effect === "DENY" && perm.type === "DEPLOY_CONTRACT") {
        rules.push("Contract deployments are blocked");
        continue;
      }

      if (perm.effect === "ALLOW" && perm.type === "TRANSFER") {
        const valueCondition = perm.conditions.find(
          (c) => c.resource === "VALUE" && c.comparator === "EQUALS"
        );
        const addressCondition = perm.conditions.find(
          (c) => c.resource === "TO_ADDRESS" && c.comparator === "INCLUDED_IN"
        );

        let rule = `Transfers on ${chainLabel}`;
        if (valueCondition) {
          rule += ` up to $${valueCondition.reference} USD per transaction`;
        }
        rules.push(rule);

        if (addressCondition && Array.isArray(addressCondition.reference)) {
          const addrs = addressCondition.reference as string[];
          rules.push(
            `Recipient must be one of: ${addrs.length} approved address${addrs.length === 1 ? "" : "es"}`
          );
          addrs.forEach((addr) => {
            rules.push(`  • ${addr}`);
          });
        }
      }
    }
  }

  // Remove duplicates
  return [...new Set(rules)];
}
