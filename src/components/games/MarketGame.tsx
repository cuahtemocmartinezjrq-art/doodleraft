/* Flagship Game 2: Little River Market
 * Willow the Duckling's interactive grocery store & checkout cash register.
 * Supports shopping list selection, budget tracking, coin/bill counting, and change calculation. */

import { useMemo, useRef, useState } from 'react';
import { ShoppingBasket, Check, RotateCcw, Coins } from 'lucide-react';
import { WillowDuck } from '@/components/Mascots';
import { playChime } from '@/lib/sound';
import type { PlayableGameProps } from '@/components/games/types';

interface StoreItem {
  id: string;
  label: string;
  labelEs: string;
  emoji: string;
  priceCents: number;
}

const CATALOG: StoreItem[] = [
  { id: 'apple', label: 'Apple', labelEs: 'Manzana', emoji: '🍎', priceCents: 100 },
  { id: 'banana', label: 'Banana', labelEs: 'Plátano', emoji: '🍌', priceCents: 50 },
  { id: 'bread', label: 'Bread', labelEs: 'Pan', emoji: '🍞', priceCents: 250 },
  { id: 'milk', label: 'Milk', labelEs: 'Leche', emoji: '🥛', priceCents: 300 },
  { id: 'carrot', label: 'Carrots', labelEs: 'Zanahoria', emoji: '🥕', priceCents: 125 },
  { id: 'cheese', label: 'Cheese', labelEs: 'Queso', emoji: '🧀', priceCents: 200 },
  { id: 'berries', label: 'Berries', labelEs: 'Fresas', emoji: '🍓', priceCents: 325 },
  { id: 'juice', label: 'Juice', labelEs: 'Jugo', emoji: '🧃', priceCents: 175 },
];

const MONEY_DENOMS = [
  { label: '$5', cents: 500, cls: 'bg-mint-200 border-forest-700 text-forest-900 px-4' },
  { label: '$1', cents: 100, cls: 'bg-mint-100 border-forest-600 text-forest-900 px-4' },
  { label: '25¢', cents: 25, cls: 'bg-cream-200 border-forest-400 text-forest-800 rounded-full w-12 h-12' },
  { label: '10¢', cents: 10, cls: 'bg-cream-200 border-forest-400 text-forest-800 rounded-full w-11 h-11' },
  { label: '5¢', cents: 5, cls: 'bg-cream-100 border-forest-300 text-forest-700 rounded-full w-11 h-11' },
];

function fmt(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

const LISTS: { ids: string[]; budgetCents: number }[] = [
  { ids: ['apple', 'banana'], budgetCents: 300 },
  { ids: ['bread', 'cheese', 'apple'], budgetCents: 700 },
  { ids: ['milk', 'berries', 'carrot'], budgetCents: 1000 },
];

export default function MarketGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const scenarioIdx = config.difficulty === 'easy' ? 0 : config.difficulty === 'challenge' ? 2 : 1;
  const scenario = LISTS[scenarioIdx];
  const [step, setStep] = useState<'shop' | 'pay' | 'done'>('shop');
  const [basket, setBasket] = useState<string[]>([]);
  const [paidCents, setPaidCents] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const startRef = useRef(Date.now());

  const listItems = useMemo(
    () => scenario.ids.map((id) => CATALOG.find((c) => c.id === id)!),
    [scenario.ids]
  );

  const basketTotal = basket.reduce(
    (sum, id) => sum + (CATALOG.find((c) => c.id === id)?.priceCents ?? 0),
    0
  );

  const overBudget = basketTotal > scenario.budgetCents;
  const hasAllList = scenario.ids.every((id) => basket.includes(id));

  const toggleItem = (item: StoreItem) => {
    playChime('tap', config.soundEnabled);
    if (basket.includes(item.id)) {
      setBasket(basket.filter((id) => id !== item.id));
      return;
    }
    const next = [...basket, item.id];
    setBasket(next);
    const onList = scenario.ids.includes(item.id);
    if (onList) {
      playChime('success', config.soundEnabled);
      onTrial('independent', Date.now() - startRef.current);
      setFeedback(es ? `¡${item.labelEs} está en tu lista!` : `${item.label} is on your list!`);
    } else {
      setFeedback(
        es
          ? `¡Cuidado! ${item.labelEs} no está en la lista.`
          : `Check your list — ${item.label} wasn’t needed today.`
      );
      onTrial('incorrect', Date.now() - startRef.current);
    }
    startRef.current = Date.now();
  };

  const addMoney = (cents: number) => {
    playChime('tap', config.soundEnabled);
    setPaidCents((p) => p + cents);
    setFeedback(null);
  };

  const checkoutPay = () => {
    if (paidCents === basketTotal) {
      playChime('celebrate', config.soundEnabled);
      onTrial('independent', Date.now() - startRef.current, 'Exact payment');
      setStep('done');
    } else if (paidCents > basketTotal && config.difficulty === 'challenge') {
      playChime('success', config.soundEnabled);
      onTrial('independent', Date.now() - startRef.current, `Paid with change (${fmt(paidCents - basketTotal)})`);
      setStep('done');
    } else if (paidCents > basketTotal) {
      playChime('tryAgain', config.soundEnabled);
      setFeedback(
        es
          ? `Pagaste ${fmt(paidCents - basketTotal)} de más. ¡Intenta el monto exacto o pulsa reiniciar!`
          : `You handed ${fmt(paidCents - basketTotal)} extra — try matching the exact total ${fmt(basketTotal)}.`
      );
      onTrial('prompted', Date.now() - startRef.current, 'Overpayment adjustment');
    } else {
      playChime('tryAgain', config.soundEnabled);
      setFeedback(
        es
          ? `Te faltan ${fmt(basketTotal - paidCents)}. ¡Agrega más monedas o billetes!`
          : `You need ${fmt(basketTotal - paidCents)} more. Add another coin or bill!`
      );
      onTrial('incorrect', Date.now() - startRef.current);
    }
  };

  const changeDue = Math.max(0, paidCents - basketTotal);

  return (
    <div className="rounded-3xl bg-gradient-to-b from-honey-100 via-cream-50 to-mint-50 p-5 sm:p-8 border-2 border-honey-300 shadow-card">
      <div className="flex items-center justify-between gap-4 flex-wrap mb-5">
        <div className="flex items-center gap-3">
          <WillowDuck size={60} mood={step === 'done' ? 'cheering' : 'happy'} />
          <div>
            <h3 className="font-display font-extrabold text-xl text-forest-800">
              {es ? 'Mercado del Río' : 'Little River Market'}
            </h3>
            <p className="text-xs font-semibold text-forest-500">
              {es ? `Presupuesto: ${fmt(scenario.budgetCents)}` : `Budget: ${fmt(scenario.budgetCents)}`} ·{' '}
              {es ? `Nivel: ${config.difficulty}` : `Level: ${config.difficulty}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`badge ${overBudget ? 'bg-coral-200 text-coral-700' : 'bg-mint-200 text-forest-800'} text-xs py-1 px-3`}>
            <ShoppingBasket className="w-3.5 h-3.5" /> {fmt(basketTotal)} / {fmt(scenario.budgetCents)}
          </span>
        </div>
      </div>

      {step === 'shop' && (
        <div className="grid lg:grid-cols-3 gap-5">
          {/* Shopping list */}
          <div className="bg-white rounded-2xl p-4 border border-cream-300 shadow-soft space-y-3">
            <div className="label !mb-0">{es ? 'Lista de compras' : 'Shopping List'}</div>
            <ul className="space-y-2">
              {listItems.map((it) => {
                const got = basket.includes(it.id);
                return (
                  <li
                    key={it.id}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl border text-sm font-bold ${
                      got ? 'bg-mint-100 border-mint-300 text-forest-800 line-through opacity-80' : 'bg-cream-50 border-cream-200 text-forest-700'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {got ? <Check className="w-4 h-4 text-mint-600" /> : <span>{it.emoji}</span>}
                      {es ? it.labelEs : it.label}
                    </span>
                    <span className="tabular-nums text-xs">{fmt(it.priceCents)}</span>
                  </li>
                );
              })}
            </ul>
            {feedback && (
              <div className="rounded-xl bg-honey-100 px-3 py-2 text-xs font-bold text-forest-800">
                {feedback}
              </div>
            )}
            <button
              onClick={() => {
                setStep('pay');
                setFeedback(null);
              }}
              disabled={!hasAllList || overBudget}
              className="btn-primary w-full"
            >
              {es ? 'Ir a pagar →' : 'Go to Checkout →'}
            </button>
            {overBudget && (
              <p className="text-xs font-bold text-coral-700">
                {es ? '¡Te pasaste del presupuesto! Quita un artículo.' : 'Over budget! Tap an extra item to return it.'}
              </p>
            )}
          </div>

          {/* Store shelves */}
          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CATALOG.map((item) => {
              const inBasket = basket.includes(item.id);
              const isHint = config.showHints && scenario.ids.includes(item.id) && !inBasket;
              return (
                <button
                  key={item.id}
                  onClick={() => toggleItem(item)}
                  className={`rounded-2xl p-4 border-2 flex flex-col items-center justify-center gap-1.5 transition-all ${
                    inBasket
                      ? 'bg-mint-100 border-mint-500 scale-[0.98]'
                      : isHint
                        ? 'bg-white border-honey-400 shadow-soft'
                        : 'bg-white border-cream-300 hover:border-forest-500 shadow-soft'
                  }`}
                >
                  <span className="text-4xl">{item.emoji}</span>
                  <span className="text-xs font-extrabold text-forest-800">{es ? item.labelEs : item.label}</span>
                  <span className="badge bg-cream-100 text-forest-700 tabular-nums">{fmt(item.priceCents)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {step === 'pay' && (
        <div className="bg-white rounded-3xl p-6 border-2 border-mint-200 shadow-soft space-y-5 max-w-xl mx-auto">
          <div className="text-center">
            <div className="label">{es ? 'Caja registradora' : 'Cash Register'}</div>
            <div className="font-display font-black text-4xl text-forest-800 tabular-nums">
              {fmt(basketTotal)}
            </div>
            <p className="text-sm font-semibold text-forest-500 mt-1">
              {es ? 'Tu pago:' : 'You handed:'} <b className="text-forest-800 tabular-nums">{fmt(paidCents)}</b>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {MONEY_DENOMS.map((m) => (
              <button
                key={m.label}
                onClick={() => addMoney(m.cents)}
                className={`border-2 font-display font-extrabold text-sm h-12 rounded-xl transition hover:-translate-y-0.5 active:scale-95 shadow-soft flex items-center justify-center ${m.cls}`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {feedback && (
            <div className="rounded-xl bg-honey-100 px-4 py-2.5 text-sm font-bold text-forest-800 text-center">
              {feedback}
            </div>
          )}

          <div className="flex gap-2 justify-center flex-wrap">
            <button onClick={() => setPaidCents(0)} className="btn-secondary text-sm">
              <RotateCcw className="w-4 h-4" /> {es ? 'Limpiar' : 'Clear'}
            </button>
            <button onClick={checkoutPay} className="btn-primary text-sm px-6">
              <Coins className="w-4 h-4" /> {es ? 'Pagar ahora' : 'Pay Now'}
            </button>
          </div>
        </div>
      )}

      {step === 'done' && (
        <div className="bg-white rounded-3xl p-8 border-2 border-mint-300 shadow-soft text-center max-w-md mx-auto space-y-4">
          <div className="text-5xl">🧾✨</div>
          <h4 className="font-display font-black text-2xl text-forest-800">
            {es ? '¡Compra completada!' : 'Great shopping!'}
          </h4>
          <p className="text-sm font-semibold text-forest-600">
            {es
              ? `Total: ${fmt(basketTotal)} · Pagaste: ${fmt(paidCents)} · Cambio: ${fmt(changeDue)}`
              : `Total: ${fmt(basketTotal)} · Paid: ${fmt(paidCents)} · Change: ${fmt(changeDue)}`}
          </p>
          <button
            onClick={() => onComplete(`Market checkout complete: ${fmt(basketTotal)} within ${fmt(scenario.budgetCents)} budget (change ${fmt(changeDue)})`)}
            className="btn-mint w-full text-base py-3"
          >
            {es ? 'Guardar resultado →' : 'Collect River Sticker →'}
          </button>
        </div>
      )}
    </div>
  );
}
