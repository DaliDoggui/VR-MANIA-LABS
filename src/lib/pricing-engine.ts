import { CATALOG_FEATURES, EXCHANGE_RATES, SERVICES } from "@/data/catalog";
import type {
  Currency,
  FeatureItem,
  PricingBreakdown,
  ServiceId,
} from "@/types/platform";

export function formatMoney(amount: number, currency: Currency): string {
  const rounded = Math.round(amount);
  const formatted = rounded.toLocaleString("en-US");
  return currency === "KWD" ? `${formatted} KWD` : `${formatted} AED`;
}

export function resolveFeatureDependencies(
  selectedFeatureIds: string[],
  catalog: FeatureItem[] = CATALOG_FEATURES
): { resolvedIds: string[]; autoAdded: string[] } {
  const byId = new Map(catalog.map((f) => [f.id, f]));
  const finalSet = new Set<string>();
  const autoAdded: string[] = [];

  const visit = (id: string, isRoot: boolean) => {
    const feat = byId.get(id);
    if (!feat || !feat.available) return;
    if (finalSet.has(id)) return;
    for (const dep of feat.dependencies) {
      visit(dep, false);
    }
    finalSet.add(id);
    if (!isRoot && !selectedFeatureIds.includes(id)) {
      autoAdded.push(id);
    }
  };

  for (const id of selectedFeatureIds) {
    visit(id, true);
  }

  return {
    resolvedIds: Array.from(finalSet),
    autoAdded,
  };
}

export function calculatePricing(params: {
  selectedServices: ServiceId[];
  selectedFeatures: string[];
  branches: number;
  currency: Currency;
  catalog?: FeatureItem[];
}): PricingBreakdown {
  const catalog = params.catalog ?? CATALOG_FEATURES;
  const rate = EXCHANGE_RATES[params.currency];
  const branches = Math.max(1, Math.min(100, params.branches || 1));

  const servicesList = SERVICES.filter((s) =>
    params.selectedServices.includes(s.id)
  );
  const { resolvedIds, autoAdded } = resolveFeatureDependencies(
    params.selectedFeatures,
    catalog
  );
  const featuresList = catalog.filter((f) => resolvedIds.includes(f.id));

  // Base service setup (if multi-service bundle, apply a 12% ecosystem efficiency discount on additional services)
  const sortedServices = [...servicesList].sort(
    (a, b) => b.baseSetupKwd - a.baseSetupKwd
  );
  const setupBaseKwd = sortedServices.reduce((acc, s, idx) => {
    return acc + (idx === 0 ? s.baseSetupKwd : s.baseSetupKwd * 0.88);
  }, 0);

  const featuresSetupKwd = featuresList.reduce((acc, f) => acc + f.setupKwd, 0);

  // Branch scaling applies when >1 branch and POS/BMS/Restaurant features are active
  const hasBranchOps =
    params.selectedServices.some((s) => ["pos", "bms"].includes(s)) ||
    featuresList.some((f) =>
      ["pos", "restaurant", "entertainment"].includes(f.category)
    );
  const branchScalingKwd =
    branches > 1 && hasBranchOps ? (branches - 1) * 185 : 0;

  const monthlySubKwd =
    servicesList.reduce((acc, s) => acc + s.baseMonthlyKwd, 0) +
    featuresList.reduce((acc, f) => acc + f.monthlyKwd, 0) +
    (branches > 1 && hasBranchOps ? (branches - 1) * 18 : 0);

  const hostingMonthlyKwd =
    servicesList.length === 0 ? 0 : 25 + servicesList.length * 10;
  const maintenanceMonthlyKwd =
    servicesList.length === 0 ? 0 : Math.round((setupBaseKwd + featuresSetupKwd) * 0.025);
  const thirdPartyMonthlyKwd = featuresList.some((f) =>
    ["web-ai-chat", "adv-ai-assistant", "mob-otp", "adv-automation"].includes(
      f.id
    )
  )
    ? 22
    : 8;

  const hardwareEstimateKwd = featuresList.reduce((acc, f) => {
    if (!f.requiresHardware || !f.hardwareKwdPerBranch) return acc;
    return acc + f.hardwareKwdPerBranch * branches;
  }, 0);

  // Realistic parallelized engineering days
  const serviceDays = sortedServices.reduce(
    (acc, s, idx) => acc + (idx === 0 ? s.baseDays : Math.round(s.baseDays * 0.6)),
    0
  );
  const featureDays = Math.round(
    featuresList.reduce((acc, f) => acc + f.extraDays, 0) * 0.65
  );
  const estimatedDays = Math.max(7, serviceDays + featureDays);
  const estimatedWeeks = Math.max(1, Math.ceil(estimatedDays / 5));

  const totalSetupKwd = setupBaseKwd + featuresSetupKwd + branchScalingKwd;
  const totalMonthlyKwd =
    monthlySubKwd + hostingMonthlyKwd + maintenanceMonthlyKwd + thirdPartyMonthlyKwd;

  return {
    currency: params.currency,
    setupBase: Math.round(setupBaseKwd * rate),
    featuresSetup: Math.round(featuresSetupKwd * rate),
    branchScaling: Math.round(branchScalingKwd * rate),
    totalSetup: Math.round(totalSetupKwd * rate),
    monthlySubscription: Math.round(monthlySubKwd * rate),
    hostingMonthly: Math.round(hostingMonthlyKwd * rate),
    maintenanceMonthly: Math.round(maintenanceMonthlyKwd * rate),
    thirdPartyMonthly: Math.round(thirdPartyMonthlyKwd * rate),
    totalMonthly: Math.round(totalMonthlyKwd * rate),
    hardwareEstimate: Math.round(hardwareEstimateKwd * rate),
    estimatedDays,
    estimatedWeeks,
    autoAddedDependencies: autoAdded,
  };
}
