import React, { useEffect, useMemo, useRef, useState } from "react";

// Helpers
const brl = (v) => {
  if (!Number.isFinite(v)) return "—";
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
};
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

// Default MDR configuration (padrão/importado)
// --- PLANOS PARCELADO ---
const defaultParcelRangesParcelStd = [
  { id: "r1", min: 2, max: 6, rate: 2.99 },
  { id: "r2", min: 7, max: 12, rate: 3.49 },
  { id: "r3", min: 13, max: 21, rate: 3.99 },
];

const defaultParcelRangesParcelPrm = [
  { id: "r1", min: 2, max: 6, rate: 2.39 },
  { id: "r2", min: 7, max: 12, rate: 2.99 },
  { id: "r3", min: 13, max: 21, rate: 3.49 },
];

const defaultParcelRangesParcelPrm20k = [
  { id: "r1", min: 2, max: 6, rate: 2.29 },
  { id: "r2", min: 7, max: 12, rate: 2.89 },
  { id: "r3", min: 13, max: 21, rate: 3.39 },
];

const defaultParcelRangesParcelPrm50k = [
  { id: "r1", min: 2, max: 6, rate: 2.19 },
  { id: "r2", min: 7, max: 12, rate: 2.79 },
  { id: "r3", min: 13, max: 21, rate: 3.29 },
];

// --- PLANOS ANTECIPAÇÃO AUTO (TAXA DE ANTECIPAÇÃO por parcela) ---
const anticipAutoStd = [
  { id: "a2", min: 2, max: 2, rate: 5.95 },
  { id: "a3", min: 3, max: 3, rate: 6.93 },
  { id: "a4", min: 4, max: 4, rate: 7.92 },
  { id: "a5", min: 5, max: 5, rate: 8.9 },
  { id: "a6", min: 6, max: 6, rate: 9.89 },
  { id: "a7", min: 7, max: 7, rate: 11.37 },
  { id: "a8", min: 8, max: 8, rate: 12.36 },
  { id: "a9", min: 9, max: 9, rate: 13.35 },
  { id: "a10", min: 10, max: 10, rate: 14.33 },
  { id: "a11", min: 11, max: 11, rate: 15.32 },
  { id: "a12", min: 12, max: 12, rate: 16.3 },
  { id: "a13", min: 13, max: 13, rate: 17.79 },
  { id: "a14", min: 14, max: 14, rate: 18.77 },
  { id: "a15", min: 15, max: 15, rate: 19.76 },
  { id: "a16", min: 16, max: 16, rate: 20.74 },
  { id: "a17", min: 17, max: 17, rate: 21.73 },
  { id: "a18", min: 18, max: 18, rate: 22.72 },
  { id: "a19", min: 19, max: 19, rate: 23.7 },
  { id: "a20", min: 20, max: 20, rate: 24.69 },
  { id: "a21", min: 21, max: 21, rate: 25.67 },
];

const anticipAutoPrm = [
  { id: "a2", min: 2, max: 2, rate: 4.9 },
  { id: "a3", min: 3, max: 3, rate: 5.74 },
  { id: "a4", min: 4, max: 4, rate: 6.58 },
  { id: "a5", min: 5, max: 5, rate: 7.42 },
  { id: "a6", min: 6, max: 6, rate: 8.26 },
  { id: "a7", min: 7, max: 7, rate: 9.7 },
  { id: "a8", min: 8, max: 8, rate: 10.53 },
  { id: "a9", min: 9, max: 9, rate: 11.37 },
  { id: "a10", min: 10, max: 10, rate: 12.21 },
  { id: "a11", min: 11, max: 11, rate: 13.05 },
  { id: "a12", min: 12, max: 12, rate: 13.89 },
  { id: "a13", min: 13, max: 13, rate: 13.09 },
  { id: "a14", min: 14, max: 14, rate: 14.09 },
  { id: "a15", min: 15, max: 15, rate: 15.09 },
  { id: "a16", min: 16, max: 16, rate: 16.09 },
  { id: "a17", min: 17, max: 17, rate: 17.09 },
  { id: "a18", min: 18, max: 18, rate: 18.09 },
  { id: "a19", min: 19, max: 19, rate: 19.09 },
  { id: "a20", min: 20, max: 20, rate: 20.09 },
  { id: "a21", min: 21, max: 21, rate: 21.09 },
];

const anticipAutoPrm20k = [
  { id: "a2", min: 2, max: 2, rate: 4.9 },
  { id: "a3", min: 3, max: 3, rate: 5.39 },
  { id: "a4", min: 4, max: 4, rate: 6.49 },
  { id: "a5", min: 5, max: 5, rate: 7.39 },
  { id: "a6", min: 6, max: 6, rate: 7.79 },
  { id: "a7", min: 7, max: 7, rate: 8.09 },
  { id: "a8", min: 8, max: 8, rate: 9.09 },
  { id: "a9", min: 9, max: 9, rate: 9.69 },
  { id: "a10", min: 10, max: 10, rate: 10.09 },
  { id: "a11", min: 11, max: 11, rate: 11.09 },
  { id: "a12", min: 12, max: 12, rate: 12.89 },
  { id: "a13", min: 13, max: 13, rate: 12.59 },
  { id: "a14", min: 14, max: 14, rate: 13.59 },
  { id: "a15", min: 15, max: 15, rate: 14.59 },
  { id: "a16", min: 16, max: 16, rate: 15.59 },
  { id: "a17", min: 17, max: 17, rate: 16.59 },
  { id: "a18", min: 18, max: 18, rate: 17.59 },
  { id: "a19", min: 19, max: 19, rate: 18.59 },
  { id: "a20", min: 20, max: 20, rate: 19.59 },
  { id: "a21", min: 21, max: 21, rate: 20.59 },
];

const anticipAutoPrm50k = [
  { id: "a2", min: 2, max: 2, rate: 4.22 },
  { id: "a3", min: 3, max: 3, rate: 4.83 },
  { id: "a4", min: 4, max: 4, rate: 5.44 },
  { id: "a5", min: 5, max: 5, rate: 6.05 },
  { id: "a6", min: 6, max: 6, rate: 6.64 },
  { id: "a7", min: 7, max: 7, rate: 7.24 },
  { id: "a8", min: 8, max: 8, rate: 7.82 },
  { id: "a9", min: 9, max: 9, rate: 8.41 },
  { id: "a10", min: 10, max: 10, rate: 8.99 },
  { id: "a11", min: 11, max: 11, rate: 9.79 },
  { id: "a12", min: 12, max: 12, rate: 10.69 },
  { id: "a13", min: 13, max: 13, rate: 12.09 },
  { id: "a14", min: 14, max: 14, rate: 13.09 },
  { id: "a15", min: 15, max: 15, rate: 14.09 },
  { id: "a16", min: 16, max: 16, rate: 15.09 },
  { id: "a17", min: 17, max: 17, rate: 16.09 },
  { id: "a18", min: 18, max: 18, rate: 17.09 },
  { id: "a19", min: 19, max: 19, rate: 18.09 },
  { id: "a20", min: 20, max: 20, rate: 19.09 },
  { id: "a21", min: 21, max: 21, rate: 20.09 },
];

// Clinipay base MDR + configuração de antecipação (importado)
const PLAN_CONFIG = {
  // Parcelado
  parcel_std: {
    kind: "parcelado",
    mdr: { debito: 1.49, avista: 2.39, parcel: defaultParcelRangesParcelStd },
    anticipPontual: 2.29,
  },
  parcel_prm: {
    kind: "parcelado",
    mdr: { debito: 1.19, avista: 1.99, parcel: defaultParcelRangesParcelPrm },
    anticipPontual: 2.09,
  },
  parcel_prm20k: {
    kind: "parcelado",
    mdr: { debito: 1.09, avista: 1.89, parcel: defaultParcelRangesParcelPrm20k },
    anticipPontual: 1.99,
  },
  parcel_prm50k: {
    kind: "parcelado",
    mdr: { debito: 0.99, avista: 1.79, parcel: defaultParcelRangesParcelPrm50k },
    anticipPontual: 1.89,
  },

  // Antecipação Auto (as faixas 2..21 são TAXA de antecipação)
  auto_std: {
    kind: "auto",
    mdr: { debito: 1.3, avista: 4.38, parcel: [] },
    anticip: anticipAutoStd,
  },
  auto_prm: {
    kind: "auto",
    mdr: { debito: 1.27, avista: 3.68, parcel: [] },
    anticip: anticipAutoPrm,
  },
  auto_prm20k: {
    kind: "auto",
    mdr: { debito: 1.09, avista: 3.59, parcel: [] },
    anticip: anticipAutoPrm20k,
  },
  auto_prm50k: {
    kind: "auto",
    mdr: { debito: 0.99, avista: 2.89, parcel: [] },
    anticip: anticipAutoPrm50k,
  },
};

// Pure helpers (facilitam testes)
const computeMonthlyGross = (qty, ticket) => Math.max(0, qty) * Math.max(0, ticket);

const findParcelRate = (ranges, n) => {
  for (const r of ranges) {
    if (n >= r.min && n <= r.max) return r.rate;
  }
  return ranges[ranges.length - 1]?.rate ?? 0;
};

// Minimal dev tests (sem libs)
const runDevTests = () => {
  console.assert(computeMonthlyGross(80, 650) === 52000, "computeMonthlyGross should be 52000 for 80x650");

  console.assert(findParcelRate(defaultParcelRangesParcelPrm, 8) === 2.99, "findParcelRate 8x should be 2.99");

  console.assert(findParcelRate(defaultParcelRangesParcelPrm, 99) === 3.49, "findParcelRate fallback should be last");

  console.assert(findParcelRate(defaultParcelRangesParcelPrm20k, 13) === 3.39, "Premium 20K 13x should be 3.39");

  console.assert(PLAN_CONFIG.parcel_prm50k.mdr.debito === 0.99, "Parcelado Premium 50K debit MDR should be 0.99");

  console.assert(findParcelRate(defaultParcelRangesParcelPrm50k, 18) === 3.29, "Parcelado Premium 50K 18x MDR should be 3.29");

  // cálculo de antecipação automática (auto_std, 2x)
  const venda = 1000;
  const mdrPct = PLAN_CONFIG.auto_std.mdr.avista; // 4.38
  const antPct = findParcelRate(PLAN_CONFIG.auto_std.anticip || [], 2); // 5.95
  const mdrFee = (venda * mdrPct) / 100;
  const netAfterMdr = venda - mdrFee;
  const antFee = (netAfterMdr * antPct) / 100;
  const netFinal = venda - (mdrFee + antFee);
  console.assert(Math.abs(netFinal - 899.87) < 0.06, "Auto antecipação formula should match expected net");
};

if (typeof process !== "undefined" && process?.env?.NODE_ENV !== "production") {
  runDevTests();
}

export default function ClinipayCalculadoraCombinada() {
  const [showMdrTable, setShowMdrTable] = useState(false);

  // Promo especial: 50% off por 6 meses (somente Standard e Premium)
  const [promo50Active, setPromo50Active] = useState(true);

  // ---------- Inputs: Dados da Venda ----------
  const [salesQty, setSalesQty] = useState(80);
  const [saleAmount, setSaleAmount] = useState(650);
  const [modality, setModality] = useState("credito_parcelado");
  const [installments, setInstallments] = useState(10);

  // ---------- Inputs: Custos da Operação Atual ----------
  const [manualHours, setManualHours] = useState(10);
  const [salary, setSalary] = useState(3000);
  const [erpCurrent, setErpCurrent] = useState(199.9);

  // ---------- Inputs: Plano a comparar ----------
  const [plan, setPlan] = useState("parcel_std");

  // ---------- MDR: Solução Atual ----------
  const [mdrDebitoAtual, setMdrDebitoAtual] = useState(1.5);
  const [mdrCreditoAvistaAtual, setMdrCreditoAvistaAtual] = useState(3.19);
  const [mdrCreditoParceladoAtual, setMdrCreditoParceladoAtual] = useState(5.49);

  // ---------- Fixed Commercial Info ----------
  const PLAN_COST = {
    parcel_std: 149.9,
    parcel_prm: 349.9,
    parcel_prm20k: 349.9,
    parcel_prm50k: 349.9,
    auto_std: 149.9,
    auto_prm: 349.9,
    auto_prm20k: 349.9,
    auto_prm50k: 349.9,
  };
  const POS_RENT = 69.9;

  const monthlyGross = computeMonthlyGross(salesQty, saleAmount);

  const maxInstallments = 21;
  const isParcelado = modality === "credito_parcelado";

  const selectedPlanConfig = useMemo(() => PLAN_CONFIG[plan], [plan]);
  const selectedPlanMdr = selectedPlanConfig.mdr;

  // Promo aplica no "mensal do plano"
  const planEligibleForPromo = plan === "parcel_std" || plan === "parcel_prm" || plan === "auto_std" || plan === "auto_prm";
  const erpClinipay = useMemo(() => {
    const base = PLAN_COST[plan] ?? 0;
    if (!promo50Active) return base;
    if (!planEligibleForPromo) return base;
    return base * 0.5;
  }, [plan, promo50Active, planEligibleForPromo]);

  // A. Current Client Costs
  const mdrPercentAtual = useMemo(() => {
    if (modality === "debito") return mdrDebitoAtual;
    if (modality === "credito_avista") return mdrCreditoAvistaAtual;
    return mdrCreditoParceladoAtual;
  }, [modality, mdrDebitoAtual, mdrCreditoAvistaAtual, mdrCreditoParceladoAtual]);

  const mdrFeeAtual = (monthlyGross * mdrPercentAtual) / 100;
  const netSaleAtual = monthlyGross - mdrFeeAtual;
  const reconciliationCostAtual = (salary / 220) * manualHours;
  const totalCurrentCost = mdrFeeAtual + reconciliationCostAtual + erpCurrent;

  // B. Clinicorp + Clinipay
  const mdrPercentClinipay = useMemo(() => {
    if (modality === "debito") return selectedPlanMdr.debito;
    if (modality === "credito_avista") return selectedPlanMdr.avista;

    if (selectedPlanConfig.kind === "parcelado") {
      return findParcelRate(selectedPlanMdr.parcel, installments);
    }
    return selectedPlanMdr.avista; // auto: MDR base do crédito
  }, [modality, selectedPlanMdr, installments, selectedPlanConfig]);

  const mdrFeeClinipay = (monthlyGross * mdrPercentClinipay) / 100;

  const anticipPercentClinipay = useMemo(() => {
    if (selectedPlanConfig.kind !== "auto") return 0;
    if (modality !== "credito_parcelado") return 0;
    return findParcelRate(selectedPlanConfig.anticip || [], installments);
  }, [selectedPlanConfig, modality, installments]);

  const netAfterMdrClinipay = monthlyGross - mdrFeeClinipay;
  const anticipFeeClinipay = (netAfterMdrClinipay * anticipPercentClinipay) / 100;

  const netSaleClinipay = monthlyGross - (mdrFeeClinipay + anticipFeeClinipay);
  const posRent = monthlyGross >= 10000 ? 0 : POS_RENT;
  const totalClinipayCost = mdrFeeClinipay + anticipFeeClinipay + erpClinipay + posRent;

  const savings = totalCurrentCost - totalClinipayCost;

  // ---------- UI helpers ----------
  const Badge = ({ children }) => (
    <span className="text-xs rounded-full px-2 py-1 bg-slate-100 text-slate-700">{children}</span>
  );

  const Card = ({ title, right, children }) => (
    <div className="bg-white rounded-2xl shadow p-5 border border-slate-100">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">{title}</h3>
        {right}
      </div>
      {children}
    </div>
  );

  const Field = ({ label, children }) => (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-slate-700">{label}</span>
      {children}
    </label>
  );

  const NumberInput = ({ value, onChange, min, max, step = 0.01, placeholder, disabled }) => {
    const [text, setText] = useState(String(Number.isFinite(value) ? value : 0));
    const isFocusedRef = useRef(false);

    useEffect(() => {
      if (!isFocusedRef.current) setText(String(Number.isFinite(value) ? value : 0));
    }, [value]);

    const parsePt = (raw) => {
      const normalized = raw.replaceAll(" ", "").replaceAll(",", ".");
      if (normalized === "" || normalized === "-" || normalized === "." || normalized === "-.") return null;
      const n = Number(normalized);
      return Number.isFinite(n) ? n : null;
    };

    const className =
      "border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-300 " +
      (disabled ? "bg-slate-50 text-slate-600" : "");

    return (
      <input
        type="text"
        inputMode="decimal"
        className={className}
        value={text}
        onFocus={() => {
          isFocusedRef.current = true;
        }}
        onBlur={() => {
          isFocusedRef.current = false;
          const parsed = parsePt(text);
          if (parsed !== null) onChange(parsed);
          setText(String(Number.isFinite(parsed ?? value) ? (parsed ?? value) : 0));
        }}
        onChange={(e) => setText(e.target.value)}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
        disabled={disabled}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.target.blur();
        }}
      />
    );
  };

  const PercentInput = ({ value, onChange, disabled }) => (
    <div className="flex items-center gap-2">
      <NumberInput value={value} onChange={onChange} step={0.01} disabled={disabled} />
      <Badge>%</Badge>
    </div>
  );

  const planLabel =
    plan === "parcel_std"
      ? "Parcelado Standard"
      : plan === "parcel_prm"
        ? "Parcelado Premium"
        : plan === "parcel_prm20k"
          ? "Parcelado Premium 20K"
          : plan === "parcel_prm50k"
            ? "Parcelado Premium 50K"
            : plan === "auto_std"
              ? "Antecipação Auto Standard"
              : plan === "auto_prm"
                ? "Antecipação Auto Premium"
                : plan === "auto_prm20k"
                  ? "Antecipação Auto Premium 20K"
                  : "Antecipação Auto Premium 50K";

  const parcelTableForDisplay = useMemo(() => {
    const MAX = 21;
    const base = selectedPlanConfig.kind === "auto" ? selectedPlanConfig.anticip || [] : selectedPlanMdr.parcel || [];
    return base
      .map((r) => {
        if (r.min > MAX) return null;
        return { ...r, max: Math.min(r.max, MAX) };
      })
      .filter(Boolean);
  }, [selectedPlanConfig, selectedPlanMdr]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f9fafb] to-[#f97316] p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Calculadora Combinada – Vendas + Comparador Clinipay</h1>

        <div
          style={{
            fontFamily: "Poppins, sans-serif",
            fontWeight: 700,
            letterSpacing: "0.08em",
            fontSize: 22,
            color: "#000",
          }}
        >
          CLINICORP
        </div>
      </div>

      <p className="text-slate-600 mb-6">
        Simule taxas, custos operacionais e compare o custo total do cliente atual com a proposta Clinicorp + Clinipay.
      </p>

      <div className="grid md:grid-cols-2 gap-5">
        <Card title="Dados da Venda" right={<Badge>Entrada</Badge>}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Quantidade de vendas (mês)">
              <NumberInput value={salesQty} onChange={(v) => setSalesQty(clamp(Math.floor(v), 0, 1000000))} step={1} min={0} />
            </Field>

            <Field label="Valor da venda (R$)">
              <NumberInput value={saleAmount} onChange={(v) => setSaleAmount(Math.max(0, v))} step={1} />
            </Field>

            <Field label="Modalidade">
              <select
                className="border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-300"
                value={modality}
                onChange={(e) => setModality(e.target.value)}
              >
                <option value="debito">Débito</option>
                <option value="credito_avista">Crédito à Vista</option>
                <option value="credito_parcelado">Crédito Parcelado</option>
              </select>
            </Field>

            {isParcelado && (
              <Field label="Número de parcelas (2 a 21)">
                <NumberInput
                  value={installments}
                  onChange={(v) => setInstallments(clamp(Math.floor(v), 2, maxInstallments))}
                  step={1}
                  min={2}
                  max={maxInstallments}
                />
              </Field>
            )}

            <Field label="Plano para comparar">
              <select
                className="border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-300"
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
              >
                <option value="parcel_std">Parcelado Standard</option>
                <option value="parcel_prm">Parcelado Premium</option>
                <option value="parcel_prm20k">Parcelado Premium 20K</option>
                <option value="parcel_prm50k">Parcelado Premium 50K</option>
                <option value="auto_std">Antecipação Auto Standard</option>
                <option value="auto_prm">Antecipação Auto Premium</option>
                <option value="auto_prm20k">Antecipação Auto Premium 20K</option>
                <option value="auto_prm50k">Antecipação Auto Premium 50K</option>
              </select>
            </Field>

            <div className="md:col-span-2 rounded-xl border border-orange-200 bg-orange-50 p-3 flex items-start justify-between gap-3">
              <div className="text-sm">
                <div className="font-semibold">Promo do evento</div>
                <div className="text-slate-600">50% OFF na mensalidade (Standard e Premium) por 6 meses.</div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={promo50Active} onChange={(e) => setPromo50Active(e.target.checked)} />
                Aplicar
              </label>
            </div>
          </div>
        </Card>

        <Card title="Custos da Operação Atual" right={<Badge>Entrada</Badge>}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Tempo de conciliação manual (h/mês)">
              <NumberInput value={manualHours} onChange={setManualHours} step={1} />
            </Field>
            <Field label="Salário do responsável (R$)">
              <NumberInput value={salary} onChange={setSalary} step={1} />
            </Field>
            <Field label="Custo mensal do ERP atual (R$)">
              <NumberInput value={erpCurrent} onChange={setErpCurrent} step={1} />
            </Field>
          </div>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-5 mt-5">
        <Card title="Taxas MDR – Solução Atual" right={<Badge>Editável</Badge>}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Débito (%)">
              <PercentInput value={mdrDebitoAtual} onChange={setMdrDebitoAtual} />
            </Field>
            <Field label="Crédito à vista (%)">
              <PercentInput value={mdrCreditoAvistaAtual} onChange={setMdrCreditoAvistaAtual} />
            </Field>
            <Field label="Crédito parcelado (%)">
              <PercentInput value={mdrCreditoParceladoAtual} onChange={setMdrCreditoParceladoAtual} />
            </Field>
          </div>
          <p className="text-xs text-slate-500 mt-3">
            Nesta versão, o percentual de parcelado da solução atual é único (independente do número de parcelas).
          </p>
        </Card>

        <Card title="Mensalidade do plano (Clinipay)" right={<Badge>Regras</Badge>}>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Plano selecionado</span>
              <span className="font-semibold">{planLabel}</span>
            </div>

            <div className="flex justify-between">
              <span>Mensalidade</span>
              <span className="font-semibold">{brl(erpClinipay)}</span>
            </div>

            {promo50Active && planEligibleForPromo && (
              <div className="text-xs text-slate-600">
                Preço cheio: <span className="line-through">{brl(PLAN_COST[plan])}</span> • Desconto por 6 meses
              </div>
            )}

            {promo50Active && !planEligibleForPromo && (
              <div className="text-xs text-slate-600">Promo não aplica para este plano.</div>
            )}
          </div>
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-5 mt-6">
        <Card title="Sem Clinicorp + Clinipay (Atual)" right={<Badge>Resultado</Badge>}>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Faturamento mensal (base)</span>
              <span>{brl(monthlyGross)}</span>
            </div>
            <div className="flex justify-between">
              <span>MDR (%)</span>
              <span>{mdrPercentAtual.toFixed(2)}%</span>
            </div>
            <div className="flex justify-between">
              <span>MDR (R$)</span>
              <span>{brl(mdrFeeAtual)}</span>
            </div>
            <div className="flex justify-between">
              <span>Valor líquido</span>
              <span>{brl(netSaleAtual)}</span>
            </div>
            <div className="flex justify-between">
              <span>Custo de conciliação</span>
              <span>{brl(reconciliationCostAtual)}</span>
            </div>
            <div className="flex justify-between">
              <span>ERP mensal</span>
              <span>{brl(erpCurrent)}</span>
            </div>
            <hr className="border-slate-200" />
            <div className="flex justify-between font-semibold">
              <span>Total atual</span>
              <span>{brl(totalCurrentCost)}</span>
            </div>
          </div>
        </Card>

        <Card title={`Clinicorp + Clinipay (${planLabel})`} right={<Badge>Resultado</Badge>}>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Faturamento mensal (base)</span>
              <span>{brl(monthlyGross)}</span>
            </div>
            <div className="flex justify-between">
              <span>MDR (%)</span>
              <span>{mdrPercentClinipay.toFixed(2)}%</span>
            </div>
            <div className="flex justify-between">
              <span>MDR (R$)</span>
              <span>{brl(mdrFeeClinipay)}</span>
            </div>

            {anticipFeeClinipay > 0 && (
              <div className="flex justify-between">
                <span>Antecipação (R$)</span>
                <span>{brl(anticipFeeClinipay)}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span>Valor líquido</span>
              <span>{brl(netSaleClinipay)}</span>
            </div>

            <div className="flex justify-between">
              <span>Mensalidade ({planLabel})</span>
              <span>{brl(erpClinipay)}</span>
            </div>

            <div className="flex justify-between">
              <span>Aluguel POS</span>
              <span>{brl(posRent)}</span>
            </div>
            <hr className="border-slate-200" />
            <div className="flex justify-between font-semibold">
              <span>Total Clinipay</span>
              <span>{brl(totalClinipayCost)}</span>
            </div>
          </div>
        </Card>

        <Card title="Economia" right={<Badge>Resumo</Badge>}>
          <div className="text-center">
            <div className={`text-3xl font-extrabold ${savings >= 0 ? "text-emerald-700" : "text-orange-600"}`}>
              {savings >= 0 ? "Você economiza" : "Diferença"}
            </div>
            <div
              className={`text-4xl font-black mt-2 inline-block rounded-2xl px-6 py-4 border ${
                savings >= 0
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-orange-50 text-orange-700 border-orange-200"
              }`}
            >
              {brl(Math.abs(savings))}
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Com base nas entradas e na tabela padrão importada do plano {planLabel}.
            </p>
          </div>
        </Card>
      </div>

      <div className="mt-6 text-xs text-slate-500">
        <p>
          Regras comerciais fixas aplicadas: Planos Standard = {brl(PLAN_COST.parcel_std)} / mês; Planos Premium = {brl(PLAN_COST.parcel_prm)} / mês; Aluguel POS = {brl(POS_RENT)}
          (isento se faturamento ≥ {brl(10000)} no mês).
        </p>

        <div className="mt-4 flex justify-center">
          <button
            type="button"
            className="bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl px-5 py-3 shadow"
            onClick={() => setShowMdrTable(true)}
          >
            Ver tabela de taxas do plano selecionado
          </button>
        </div>
      </div>

      {showMdrTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => setShowMdrTable(false)} />
          <div className="relative w-full max-w-3xl mx-4 bg-white rounded-2xl shadow p-6 border border-slate-100">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold">Tabela de taxas — {planLabel}</h3>
                <p className="text-sm text-slate-600">
                  {selectedPlanConfig.kind === "auto"
                    ? "Referência: MDR por modalidade + taxa de antecipação automática (até 21x)."
                    : "Referência: MDR por modalidade e faixas de parcelamento (até 21x)."}
                </p>
              </div>
              <button type="button" className="text-sm text-slate-600 hover:text-slate-900" onClick={() => setShowMdrTable(false)}>
                Fechar
              </button>
            </div>

            <div className="mt-5 grid md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 p-4">
                <div className="text-sm font-semibold mb-2">Modalidades</div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Débito</span>
                    <span className="font-semibold">{selectedPlanMdr.debito.toFixed(2)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Crédito à vista</span>
                    <span className="font-semibold">{selectedPlanMdr.avista.toFixed(2)}%</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <div className="text-sm font-semibold mb-2">
                  {selectedPlanConfig.kind === "auto" ? "Taxa de antecipação automática" : "Crédito parcelado"}
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs text-slate-500 mb-2">
                  <span>De</span>
                  <span>Até</span>
                  <span>{selectedPlanConfig.kind === "auto" ? "Antecip" : "Taxa"}</span>
                </div>
                <div className="space-y-2">
                  {parcelTableForDisplay.map((r) => (
                    <div key={r.id} className="grid grid-cols-3 gap-2 text-sm">
                      <span>{r.min}x</span>
                      <span>{r.max}x</span>
                      <span className="font-semibold">{r.rate.toFixed(2)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 text-xs text-slate-500">Esta tabela é apenas informativa e segue o plano selecionado no simulador.</div>
          </div>
        </div>
      )}
    </div>
  );
}
