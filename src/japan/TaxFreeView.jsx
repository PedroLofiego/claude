import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Check, CreditCard, ExternalLink, Plane, Plus, Receipt, ShieldCheck, Smartphone, Store, Trash2 } from "lucide-react";
import { JPY_PER_BRL } from "./tripData.js";

/*
 * TAX-FREE (sistema de reembolso, desde 01/11/2026).
 * O acompanhamento fica salvo só neste aparelho (localStorage): nada vai para o site público.
 */
const KEY = "voaja:japan:taxfree:v1";
const yen = (v) => `¥${Math.round(v).toLocaleString("pt-BR")}`;
const brl = (v) => `R$ ${Math.round(v / JPY_PER_BRL).toLocaleString("pt-BR")}`;

// Taxa = parte do imposto que a loja/operadora fica. Fonte: vídeo Kensho Quest (21/11/2026) e The Japan Pro.
export const TAXFREE_STORES = [
  { id: "donki", name: "Don Quijote", op: "J-TaxRefund", fee: 0, note: "0% por escrito" },
  { id: "bic", name: "Bic Camera", op: "J-TaxRefund", fee: 0, note: "0% relatado, sem confirmação no site" },
  { id: "yodobashi", name: "Yodobashi", op: "Global Blue", fee: 23, note: "23% no teste do vídeo" },
  { id: "matsukiyo", name: "Matsumoto Kiyoshi", op: "?", fee: 3, note: "~3% relatado" },
  { id: "uniqlo", name: "Uniqlo", op: "?", fee: 10, note: "~10% informado pela loja" },
  { id: "abc", name: "ABC Mart", op: "?", fee: 15, note: "~15% relatado" },
  { id: "pievat", name: "Mont-bell / outlets", op: "PIE VAT", fee: 30, note: "~30% + taxa de saque" },
  { id: "outra", name: "Outra loja", op: "?", fee: 10, note: "perguntem a taxa no caixa" },
];

const STATUS = [
  { id: 0, label: "Comprado", short: "Comprou" },
  { id: 1, label: "Reembolso cadastrado (app/site)", short: "Cadastrou" },
  { id: 2, label: "Alfândega OK em Narita", short: "Alfândega" },
  { id: 3, label: "Dinheiro recebido", short: "Recebido" },
];

const STEPS = [
  { icon: Store, color: "#fb7185", title: "1. Na loja", when: "Na hora da compra",
    lines: ["Paguem o preço cheio, com os 10%.", "Mostrem o passaporte e digam “tax-free”.", "Mínimo: ¥5.000 sem imposto, na mesma loja, no mesmo dia, por pessoa."] },
  { icon: Smartphone, color: "#fbbf24", title: "2. Cadastrar o reembolso", when: "No caixa ou no hotel",
    lines: ["Escaneiem o QR da loja e criem a conta da empresa (ex.: J-TaxRefund).", "Uma vez por empresa, com foto do passaporte.", "Escolham CARTÃO de crédito para receber."] },
  { icon: Plane, color: "#38bdf8", title: "3. Alfândega na saída", when: "Ter 22/12, Narita T1",
    lines: ["Antes do check-in da KLM: quiosque da alfândega no saguão de embarque.", "Passaporte no leitor. Verde = pronto. Vermelho = mostrar as compras ao fiscal.", "As compras precisam estar COM vocês."] },
  { icon: CreditCard, color: "#34d399", title: "4. Dinheiro de volta", when: "Dias até ~2 meses",
    lines: ["A loja/empresa paga, não a alfândega.", "Cai no meio cadastrado, menos a taxa da loja.", "Em dinheiro no aeroporto custa +10–11%: evitem."] },
];

function load() {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}

export function calcRefund(paid, rate, fee) {
  const tax = (paid * rate) / (100 + rate);
  return { tax, pre: paid - tax, net: tax * (1 - fee / 100), lost: (tax * fee) / 100 };
}

function FlowArt() {
  // Ilustração: loja → celular → alfândega → cartão
  const items = [["🏬", "Paga cheio", "#fb7185"], ["📱", "Cadastra", "#fbbf24"], ["🛂", "Alfândega", "#38bdf8"], ["💳", "Recebe", "#34d399"]];
  return (
    <div className="flex items-start justify-between gap-1" role="img" aria-label="Fluxo do reembolso: paga cheio, cadastra, alfândega, recebe">
      {items.map(([ic, label, c], i) => (
        <div key={label} className="flex flex-1 items-start">
          <div className="flex flex-1 flex-col items-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-3xl sm:h-16 sm:w-16" style={{ boxShadow: `0 0 0 3px ${c}` }}>{ic}</div>
            <div className="mt-1.5 text-center text-xs font-bold text-white sm:text-sm">{label}</div>
          </div>
          {i < items.length - 1 && <div className="mt-6 text-lg font-bold text-slate-500 sm:mt-7">→</div>}
        </div>
      ))}
    </div>
  );
}

function Compare() {
  const [a, setA] = useState(50000);
  const [b, setB] = useState(50000);
  const yo = calcRefund(a, 10, 23);
  const bi = calcRefund(b, 10, 0);
  const costA = a - yo.net;
  const costB = b - bi.net;
  const diff = costA - costB;
  return (
    <div className="rounded-xl bg-white/[0.04] p-3 text-sm">
      <p className="text-slate-300">Mesmo produto: digitem o preço com imposto de cada loja. O que conta é o custo final, já com o reembolso.</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <label className="text-xs text-slate-400">Yodobashi (taxa 23%)
          <input type="number" inputMode="numeric" value={a} onChange={(e) => setA(+e.target.value || 0)}
            className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-base text-white" />
        </label>
        <label className="text-xs text-slate-400">Bic Camera (taxa 0%)
          <input type="number" inputMode="numeric" value={b} onChange={(e) => setB(+e.target.value || 0)}
            className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-base text-white" />
        </label>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2 tabular-nums">
        <div className="rounded-lg bg-slate-900/60 p-2"><div className="text-xs text-slate-400">Custo final</div><div className="font-bold text-white">{yen(costA)}</div><div className="text-xs text-slate-400">volta {yen(yo.net)}</div></div>
        <div className="rounded-lg bg-slate-900/60 p-2"><div className="text-xs text-slate-400">Custo final</div><div className="font-bold text-white">{yen(costB)}</div><div className="text-xs text-slate-400">volta {yen(bi.net)}</div></div>
      </div>
      <p className={`mt-2 font-semibold ${Math.abs(diff) < 500 ? "text-slate-300" : diff > 0 ? "text-emerald-300" : "text-sky-300"}`}>
        {Math.abs(diff) < 500 ? "Diferença pequena (menos de ¥500): fiquem onde estiverem." : diff > 0 ? `A Bic sai ${yen(diff)} mais barata no fim (${brl(diff)}).` : `A Yodobashi sai ${yen(-diff)} mais barata no fim (${brl(-diff)}).`}
      </p>
      <p className="mt-1 text-xs text-slate-500">Com o mesmo preço, a taxa de 23% custa ~2,1% do valor pago. A Bic tem 0% relatado, ainda não confirmado.</p>
    </div>
  );
}

function Tracker() {
  const [items, setItems] = useState(load);
  const [form, setForm] = useState({ store: "donki", who: "Pedro", paid: "", rate: 10, what: "", fee: "" });
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* sem armazenamento */ } }, [items]);

  const st = TAXFREE_STORES.find((s) => s.id === form.store);
  const fee = form.fee === "" ? st.fee : +form.fee;
  const paid = +form.paid || 0;
  const prev = calcRefund(paid, +form.rate, fee);
  const tooLow = paid > 0 && prev.pre < 5000;

  const add = () => {
    if (!paid) return;
    setItems((l) => [...l, { id: Date.now(), date: new Date().toLocaleDateString("pt-BR"), store: st.name, op: st.op, who: form.who, paid, rate: +form.rate, fee, what: form.what.trim(), status: 0 }]);
    setForm((f) => ({ ...f, paid: "", what: "", fee: "" }));
  };
  const step = (id, s) => setItems((l) => l.map((x) => (x.id === id ? { ...x, status: s } : x)));
  const del = (id) => { if (window.confirm("Apagar esta compra do acompanhamento?")) setItems((l) => l.filter((x) => x.id !== id)); };

  const tot = items.reduce((acc, x) => {
    const r = calcRefund(x.paid, x.rate, x.fee);
    acc.tax += r.tax; acc.net += r.net; if (x.status === 3) acc.got += r.net; return acc;
  }, { tax: 0, net: 0, got: 0 });

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
        <div className="rounded-xl bg-white/5 p-2"><div className="text-xs text-slate-400">Imposto pago</div><div className="font-bold text-white">{yen(tot.tax)}</div></div>
        <div className="rounded-xl bg-amber-500/10 p-2"><div className="text-xs text-amber-100/80">A receber</div><div className="font-bold text-amber-200">{yen(tot.net - tot.got)}</div></div>
        <div className="rounded-xl bg-emerald-500/10 p-2"><div className="text-xs text-emerald-100/80">Recebido</div><div className="font-bold text-emerald-200">{yen(tot.got)}</div></div>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm">
        <div className="mb-2 flex items-center gap-2 font-semibold text-white"><Plus size={16} /> Registrar compra tax-free</div>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs text-slate-400">Loja
            <select value={form.store} onChange={(e) => setForm({ ...form, store: e.target.value, fee: "" })} className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-sm text-white">
              {TAXFREE_STORES.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.fee}%)</option>)}
            </select>
          </label>
          <label className="text-xs text-slate-400">Quem comprou
            <select value={form.who} onChange={(e) => setForm({ ...form, who: e.target.value })} className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-sm text-white">
              <option>Pedro</option><option>Gio</option>
            </select>
          </label>
          <label className="text-xs text-slate-400">Valor pago, com imposto (¥)
            <input type="number" inputMode="numeric" value={form.paid} onChange={(e) => setForm({ ...form, paid: e.target.value })} placeholder="ex.: 33000"
              className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-base text-white" />
          </label>
          <label className="text-xs text-slate-400">Imposto
            <select value={form.rate} onChange={(e) => setForm({ ...form, rate: +e.target.value })} className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-sm text-white">
              <option value={10}>10% (geral)</option><option value={8}>8% (comida/bebida)</option>
            </select>
          </label>
          <label className="text-xs text-slate-400">Taxa da loja (%)
            <input type="number" inputMode="decimal" value={form.fee} onChange={(e) => setForm({ ...form, fee: e.target.value })} placeholder={`${st.fee}`}
              className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-base text-white" />
          </label>
          <label className="text-xs text-slate-400">O que foi (opcional)
            <input value={form.what} onChange={(e) => setForm({ ...form, what: e.target.value })} placeholder="fone, KitKat…"
              className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-sm text-white" />
          </label>
        </div>
        {paid > 0 && (
          <p className={`mt-2 text-xs ${tooLow ? "font-semibold text-rose-300" : "text-slate-300"}`}>
            {tooLow ? `Abaixo de ¥5.000 sem imposto (${yen(prev.pre)}): não tem tax-free.` : `Imposto ${yen(prev.tax)} · taxa ${fee}% (${yen(prev.lost)}) · deve voltar ${yen(prev.net)} (${brl(prev.net)}).`}
            {" "}{st.note}.
          </p>
        )}
        <button type="button" onClick={add} disabled={!paid || tooLow}
          className="mt-2 w-full rounded-lg bg-rose-500 px-3 py-2 text-sm font-bold text-white disabled:opacity-40">Adicionar</button>
        <p className="mt-1.5 text-xs text-slate-500">Fica salvo só neste celular, não vai para o site. Cada um anota no próprio aparelho.</p>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-slate-400">Nenhuma compra registrada ainda.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((x) => {
            const r = calcRefund(x.paid, x.rate, x.fee);
            return (
              <li key={x.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-white">{x.store} · {x.who}</div>
                    <div className="text-xs text-slate-400">{x.date}{x.what && ` · ${x.what}`} · {x.op !== "?" ? x.op : "operadora: ver no recibo"}</div>
                  </div>
                  <button type="button" onClick={() => del(x.id)} className="rounded-md p-1 text-slate-500 hover:text-rose-300" aria-label="Apagar"><Trash2 size={16} /></button>
                </div>
                <div className="mt-1 text-xs tabular-nums text-slate-300">Pago {yen(x.paid)} · volta {yen(r.net)} ({brl(r.net)}) · taxa {x.fee}%</div>
                <div className="mt-2 grid grid-cols-4 gap-1">
                  {STATUS.map((s) => {
                    const on = x.status >= s.id;
                    return (
                      <button key={s.id} type="button" onClick={() => step(x.id, s.id)} title={s.label}
                        className={`flex flex-col items-center rounded-lg px-1 py-1.5 text-[11px] font-semibold ${on ? "bg-emerald-500/20 text-emerald-200" : "bg-white/5 text-slate-400"}`}>
                        {on ? <Check size={14} /> : <span className="h-3.5 w-3.5 rounded-full border border-slate-500" />}
                        {s.short}
                      </button>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function TaxFreeView({ Box }) {
  const Card = Box;
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <Card title="Como funciona o reembolso (desde 01/11/2026)" icon={Receipt}
        sub="Não existe mais preço sem imposto no caixa: paga-se cheio e a loja devolve depois que a alfândega confirma a saída."
        className="lg:col-span-2">
        <FlowArt />
        <ol className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.title} className="rounded-xl border border-white/10 bg-white/[0.03] p-3" style={{ borderTopColor: s.color, borderTopWidth: 3 }}>
              <div className="flex items-center gap-2 font-bold text-white"><s.icon size={18} style={{ color: s.color }} /> {s.title}</div>
              <div className="text-xs font-semibold" style={{ color: s.color }}>{s.when}</div>
              <ul className="mt-1.5 space-y-1 text-sm text-slate-300">
                {s.lines.map((l) => <li key={l}>• {l}</li>)}
              </ul>
            </li>
          ))}
        </ol>
      </Card>

      <Card title="3 regras que anulam o reembolso" icon={AlertTriangle}>
        <ol className="space-y-2 text-sm text-slate-200">
          <li><b className="text-rose-300">1. Um recibo é tudo ou nada.</b> Se um item faltar ou for usado, o recibo inteiro perde. Comida, bebida, cosmético e remédio para usar no Japão: recibo separado.</li>
          <li><b className="text-rose-300">2. Comida, bebida, cosmético e remédio não podem ser usados.</b> Roupa, sapato e eletrônico podem; guardem etiquetas, recibos e caixas.</li>
          <li><b className="text-rose-300">3. Nada de despachar antes do quiosque.</b> Mala despachada não volta para a alfândega. Isso vale também para a mala que chegar por takkyubin em Narita.</li>
        </ol>
        <p className="mt-2 text-xs text-slate-400">Se usaram algo sem querer: não usem o quiosque, procurem o fiscal. Não há multa, só perdem aquele recibo.</p>
      </Card>

      <Card title="Taxa de cada loja" icon={Store} sub="Quanto do imposto a loja fica. Perguntem no caixa: “What is the refund fee?”">
        <ul className="space-y-1.5 text-sm">
          {TAXFREE_STORES.filter((s) => s.id !== "outra").map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] px-3 py-1.5">
              <span className="text-white">{s.name} <span className="text-xs text-slate-400">· {s.op !== "?" ? s.op : s.note}</span></span>
              <span className={`font-bold tabular-nums ${s.fee === 0 ? "text-emerald-300" : s.fee >= 20 ? "text-rose-300" : "text-amber-200"}`}>{s.fee}%</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-slate-400">Receber em dinheiro no aeroporto: +10–11%. Escolham cartão.</p>
      </Card>

      <Card title="Yodobashi ou Bic? Só troca se o preço mudar" icon={ShieldCheck}>
        <Compare />
      </Card>

      <Card title="Ter 22/12 em Narita: a ordem certa" icon={Plane}>
        <ol className="space-y-2 text-sm text-slate-200">
          <li><b>10:00</b> Check-out da cápsula (T2) e ônibus grátis até o <b>Terminal 1</b>.</li>
          <li><b>Se a mala grande foi por takkyubin:</b> retirar no balcão da Yamato (T1, 1º andar).</li>
          <li><b>Quiosque da alfândega</b> no saguão de embarque, antes do check-in: passaporte no leitor, com todas as compras tax-free à mão.</li>
          <li><b>Verde:</b> pronto. <b>Vermelho:</b> mostrar as compras ao fiscal.</li>
          <li>Só então o <b>check-in da KLM</b> e o despacho das malas. Voo às 13:35.</li>
        </ol>
        <p className="mt-2 text-xs text-slate-400">Não achamos o local exato do quiosque no T1: sigam as placas “Tax-free / Customs” ou perguntem no balcão de informações. Prazo legal: até 90 dias depois da compra.</p>
      </Card>

      <Card title="Cartão Wise recebe?" icon={CreditCard}>
        <p className="text-sm text-slate-300">Não confirmado. O reembolso vai para o cartão que vocês cadastrarem (pode ser outro, depende da empresa). O próprio Wise diz que pode funcionar se a empresa pagar em cartões compatíveis, mas não cita a J-TaxRefund.</p>
        <p className="mt-2 text-sm font-semibold text-emerald-200">Sugestão: paguem com o Wise e cadastrem um cartão de crédito comum para receber. Se o cartão for em reais, o banco converte.</p>
        <p className="mt-1 text-xs text-slate-400">Prazo: de alguns dias a ~2 meses. Não encerrem o cartão cadastrado antes de receber.</p>
      </Card>

      <Card title="Acompanhamento das compras" icon={Receipt} sub="Registrem cada recibo tax-free e marquem o andamento até o dinheiro cair." className="lg:col-span-2">
        <Tracker />
      </Card>

      <Card title="Fontes" className="lg:col-span-2">
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {[
            ["Agência de Turismo do Japão", "https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00028.html"],
            ["taxfree.jp (perguntas)", "https://taxfree.jp/en/faq/"],
            ["Vídeo Kensho Quest (taxas)", "https://www.youtube.com/watch?v=HFtEUEXtnrA"],
            ["The Japan Pro", "https://www.thejapanpro.com/blog/japan-tax-refund/"],
            ["Wise", "https://wise.com/sg/blog/japan-tax-refund"],
          ].map(([l, u]) => (
            <li key={u}><a href={u} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:text-sky-200"><ExternalLink size={12} /> {l}</a></li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
