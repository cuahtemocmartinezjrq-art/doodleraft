/* Flagship Game 2: Little River Market (BabyBus-inspired iPad Checkout Edition)
 * Features striped market awning, Willow the Duckling with voice & speech bubble,
 * animated shopping basket, tactile coins & bills, coin SFX, and printed receipt! */

import { useEffect, useMemo, useRef, useState } from 'react';
import { ShoppingBasket, Check, RotateCcw, Coins, Volume2, Sparkles } from 'lucide-react';
import AnimatedCharacter, { type CharacterMood } from '@/components/AnimatedCharacter';
import { WorldScene } from '@/components/StorybookArt';
import { GameArt } from '@/components/games/GameArt';
import { SparkleBurst, SpeechBubble } from '@/components/games/CelebrationFX';
import { pickLine, playChime, speakPrompt } from '@/lib/sound';
import { ART_ASSETS } from '@/lib/artAssets';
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
  { label: '$5', cents: 500, cls: 'bg-mint-200 border-forest-700 text-forest-900 px-5 rounded-2xl' },
  { label: '$1', cents: 100, cls: 'bg-mint-100 border-forest-600 text-forest-900 px-5 rounded-2xl' },
  { label: '25¢', cents: 25, cls: 'bg-cream-200 border-forest-500 text-forest-800 rounded-full w-14 h-14' },
  { label: '10¢', cents: 10, cls: 'bg-cream-200 border-forest-400 text-forest-800 rounded-full w-12 h-12' },
  { label: '5¢', cents: 5, cls: 'bg-cream-100 border-forest-400 text-forest-700 rounded-full w-12 h-12' },
];

const LISTS: { ids: string[]; budgetCents: number }[] = [
  { ids: ['apple', 'banana'], budgetCents: 300 },
  { ids: ['bread', 'cheese', 'apple'], budgetCents: 700 },
  { ids: ['milk', 'berries', 'carrot'], budgetCents: 1000 },
];

function fmt(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export default function MarketGame({ config, onTrial, onComplete }: PlayableGameProps) {
  const es = config.language === 'es';
  const scenarioIdx = config.difficulty === 'easy' ? 0 : config.difficulty === 'challenge' ? 2 : 1;
  const scenario = LISTS[scenarioIdx];
  const [step, setStep] = useState<'shop' | 'pay' | 'done'>('shop');
  const [basket, setBasket] = useState<string[]>([]);
  const [paidCents, setPaidCents] = useState(0);
  const [burst, setBurst] = useState(false);
  const [mood, setMood] = useState<CharacterMood>('happy');
  const [speech, setSpeech] = useState(
    es ? '¡Bienvenido al Mercado! Pon los artículos de tu lista en la canasta.' : 'Welcome to Little River Market! Tap items on your list!'
  );
  const startRef = useRef(Date.now());

  const triggerMood = (nextMood: CharacterMood, ms = 1200) => {
    setMood(nextMood);
    window.setTimeout(() => setMood('happy'), ms);
  };

  useEffect(() => {
    speakPrompt(speech, config.language, config.soundEnabled);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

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
    if (basket.includes(item.id)) {
      playChime('tap', config.soundEnabled);
      setBasket(basket.filter((id) => id !== item.id));
      return;
    }
    const next = [...basket, item.id];
    setBasket(next);
    const onList = scenario.ids.includes(item.id);
    if (onList) {
      playChime('pop', config.soundEnabled);
      triggerMood('cheering', 1100);
      onTrial(config.showHints ? 'prompted' : 'independent', Date.now() - startRef.current, config.showHints ? 'Visual hint' : undefined);
      const msg = es
        ? pickLine([`¡Genial! ¡${item.labelEs} en la canasta!`, `¡Qué rico! ${item.labelEs} listo.`])
        : pickLine([`Yum! ${item.label} added to your basket!`, `Great eyes! Got the ${item.label}!`, `Quack! ${item.label} is in!`]);
      setSpeech(msg);
    } else {
      playChime('tryAgain', config.soundEnabled);
      triggerMood('thinking', 1100);
      onTrial('incorrect', Date.now() - startRef.current);
      setSpeech(
        es
          ? `¡Ups! ${item.labelEs} no está en la lista. Toca otra vez para devolverlo.`
          : `Oops! ${item.label} isn’t on the list — tap it again to put it back.`
      );
    }
    startRef.current = Date.now();
  };

  const addMoney = (cents: number) => {
    playChime('coin', config.soundEnabled);
    setPaidCents((p) => p + cents);
  };

  const checkoutPay = () => {
    if (paidCents === basketTotal || (paidCents > basketTotal && config.difficulty === 'challenge')) {
      setBurst(true);
      playChime('celebrate', config.soundEnabled);
      onTrial('independent', Date.now() - startRef.current, paidCents === basketTotal ? 'Exact payment' : `Paid with change`);
      setSpeech(es ? '¡Pago perfecto! ¡Gracias por comprar!' : 'Perfect payment! Thank you for shopping!');
      setTimeout(() => {
        setBurst(false);
        setStep('done');
      }, config.reduceMotion ? 150 : 600);
    } else if (paidCents > basketTotal) {
      playChime('tryAgain', config.soundEnabled);
      setSpeech(
        es
          ? `Diste ${fmt(paidCents - basketTotal)} de más. ¡Intenta el monto exacto ${fmt(basketTotal)}!`
          : `You handed ${fmt(paidCents - basketTotal)} extra — try matching ${fmt(basketTotal)}!`
      );
      onTrial('prompted', Date.now() - startRef.current);
    } else {
      playChime('tryAgain', config.soundEnabled);
      setSpeech(
        es
          ? `Faltan ${fmt(basketTotal - paidCents)}. ¡Agrega más monedas o billetes!`
          : `We still need ${fmt(basketTotal - paidCents)}. Tap another coin or bill!`
      );
      onTrial('incorrect', Date.now() - startRef.current);
    }
  };

  const changeDue = Math.max(0, paidCents - basketTotal);

  return (
    <div className="rounded-[2rem] bg-gradient-to-b from-honey-100 via-cream-50 to-mint-50 border-4 border-white shadow-float overflow-hidden">
      <SparkleBurst active={burst} reduceMotion={config.reduceMotion} />

      {/* Illustrated market banner + scalloped awning */}
      <div className="relative h-28 sm:h-36 overflow-hidden">
        <WorldScene theme="woodland" className="absolute inset-0" />
        <img
          src={ART_ASSETS.riverMarket}
          alt="Little River Market scene"
          className="absolute inset-0 w-full h-full object-cover object-center"
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-honey-100/95 via-honey-100/35 to-transparent" />
        <div className="absolute top-0 inset-x-0 h-5 flex shadow-sm">
          {Array.from({ length: 14 }).map((_, i) => (
            <div key={i} className={`flex-1 rounded-b-lg ${i % 2 === 0 ? 'bg-terracotta' : 'bg-ivory'}`} />
          ))}
        </div>
      </div>

      <div className="px-4 pb-6 sm:px-8 sm:pb-8 -mt-12 relative z-10 space-y-5">
        <div className="flex items-end justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 sm:gap-4">
            <AnimatedCharacter
              id="willow"
              size="lg"
              mood={step === 'done' ? 'cheering' : mood}
              reduceMotion={config.reduceMotion}
              onTap={() => {
                const line = es ? '¡Cuac! ¡Tú puedes!' : 'Quack! Let’s check our shopping list!';
                setSpeech(line);
                speakPrompt(line, config.language, config.soundEnabled);
              }}
            />
            <SpeechBubble speaker="Willow" text={speech} />
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => speakPrompt(speech, config.language, true)} aria-label="Replay voice" className="btn-secondary !py-2 !px-3 text-xs rounded-full">
              <Volume2 className="w-4 h-4" />
            </button>
            <span className={`badge ${overBudget ? 'bg-coral-200 text-coral-800' : 'bg-mint-200 text-forest-900'} text-xs sm:text-sm py-2 px-3.5 shadow-soft`}>
              <ShoppingBasket className="w-4 h-4" /> {fmt(basketTotal)} / {fmt(scenario.budgetCents)}
            </span>
          </div>
        </div>

        {step === 'shop' && (
          <div className="grid lg:grid-cols-3 gap-5">
            <div className="bg-white/95 rounded-3xl p-5 border-2 border-cream-300 shadow-soft space-y-3">
              <div className="label !mb-0">{es ? 'Lista de compras' : 'Shopping List'}</div>
              <ul className="space-y-2">
                {listItems.map((it) => {
                  const got = basket.includes(it.id);
                  return (
                    <li
                      key={it.id}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl border-2 text-sm font-bold transition ${
                        got ? 'bg-mint-100 border-mint-400 text-forest-800 line-through opacity-85' : 'bg-cream-50 border-cream-200 text-forest-700'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        {got ? <Check className="w-4 h-4 text-mint-600" /> : <GameArt id={it.id} size={26} />}
                        {es ? it.labelEs : it.label}
                      </span>
                      <span className="tabular-nums text-xs">{fmt(it.priceCents)}</span>
                    </li>
                  );
                })}
              </ul>
              <button
                onClick={() => {
                  setStep('pay');
                  setSpeech(es ? `¡Tu total es ${fmt(basketTotal)}! Toca las monedas para pagar.` : `Your total is ${fmt(basketTotal)}! Tap coins and bills to pay.`);
                }}
                disabled={!hasAllList || overBudget}
                className="btn-primary w-full py-3 text-sm"
              >
                {es ? 'Ir a pagar →' : 'Go to Checkout →'}
              </button>
            </div>

            <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {CATALOG.map((item) => {
                const inBasket = basket.includes(item.id);
                const isHint = config.showHints && scenario.ids.includes(item.id) && !inBasket;
                return (
                  <button
                    key={item.id}
                    onClick={() => toggleItem(item)}
                    className={`rounded-3xl p-4 border-2 flex flex-col items-center justify-center gap-2 transition-all active:scale-95 ${
                      inBasket
                        ? 'bg-mint-100 border-mint-500 scale-95 shadow-inner'
                        : isHint
                          ? 'bg-white border-honey-400 ring-4 ring-honey-200 shadow-card animate-dr-pop'
                          : 'bg-white border-cream-300 hover:border-forest-600 hover:-translate-y-1 shadow-card'
                    }`}
                  >
                    <div className={`transition-transform duration-200 ${inBasket ? 'scale-90' : 'group-hover:scale-105'}`}>
                      <GameArt id={item.id} size={52} />
                    </div>
                    <span className="text-sm font-extrabold text-forest-800">{es ? item.labelEs : item.label}</span>
                    <span className="badge bg-cream-100 text-forest-700 tabular-nums">{fmt(item.priceCents)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 'pay' && (
          <div className="bg-white rounded-3xl p-6 border-2 border-mint-300 shadow-card space-y-5 max-w-xl mx-auto animate-dr-pop">
            <div className="text-center">
              <div className="label">{es ? 'Caja registradora' : 'Cash Register'}</div>
              <div className="font-display font-black text-4xl text-forest-800 tabular-nums">{fmt(basketTotal)}</div>
              <p className="text-sm font-semibold text-forest-500 mt-1">
                {es ? 'Tu pago:' : 'You handed:'} <b className="text-forest-800 tabular-nums text-lg">{fmt(paidCents)}</b>
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {MONEY_DENOMS.map((m) => (
                <button
                  key={m.label}
                  onClick={() => addMoney(m.cents)}
                  className={`border-2 font-display font-extrabold text-base h-14 transition hover:-translate-y-1 active:scale-90 shadow-card flex items-center justify-center ${m.cls}`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex gap-3 justify-center flex-wrap">
              <button onClick={() => setPaidCents(0)} className="btn-secondary text-sm">
                <RotateCcw className="w-4 h-4" /> {es ? 'Limpiar' : 'Clear'}
              </button>
              <button onClick={checkoutPay} className="btn-mint text-sm px-7">
                <Coins className="w-4 h-4" /> {es ? 'Pagar ahora' : 'Pay Now'}
              </button>
            </div>
          </div>
        )}

        {step === 'done' && (
          <div className="bg-white rounded-3xl p-8 border-2 border-mint-300 shadow-card text-center max-w-md mx-auto space-y-4 animate-dr-pop">
            <div className="w-16 h-16 rounded-full bg-honey-200 text-forest-800 mx-auto flex items-center justify-center shadow-soft">
              <Sparkles className="w-8 h-8" />
            </div>
            <h4 className="font-display font-black text-2xl text-forest-800">{es ? '¡Compra completada!' : 'Great shopping!'}</h4>
            <div className="bg-cream-50 rounded-2xl p-4 border border-dashed border-cream-300 text-xs font-mono text-forest-700 space-y-1">
              <div>LITTLE RIVER MARKET RECEIPT</div>
              <div>TOTAL: {fmt(basketTotal)} · PAID: {fmt(paidCents)}</div>
              <div>CHANGE: {fmt(changeDue)}</div>
            </div>
            <button
              onClick={() => onComplete(`Market checkout complete: ${fmt(basketTotal)} within ${fmt(scenario.budgetCents)} budget`)}
              className="btn-mint w-full text-base py-3"
            >
              {es ? 'Guardar resultado →' : 'Collect River Sticker →'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
