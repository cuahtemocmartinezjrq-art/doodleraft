/* Social & Group Activities Section
 * Supports configurable group sizes (2 kids, 3-4 kids, 5-8 kids) with an interactive
 * turn-taking spinner, animated storybook hosts (Benny & Luna), group prompts,
 * and one-tap "Add to Session Plan" integration. */

import { useState } from 'react';
import { Users, Shuffle, Sparkles, Plus, Check, Volume2, RotateCw } from 'lucide-react';
import AnimatedCharacter from '@/components/AnimatedCharacter';
import { SpeechBubble } from '@/components/games/CelebrationFX';
import { playChime, speakPrompt } from '@/lib/sound';
import { useStudio } from '@/lib/store';
import { useSettings } from '@/lib/settings';
import type { CharacterId } from '@/lib/characters';

type GroupSizeId = '2' | '3-4' | '5-8';

interface GroupActivity {
  id: string;
  title: string;
  discipline: 'SLP' | 'OT' | 'ABA';
  character: CharacterId;
  sizes: GroupSizeId[];
  minutes: number;
  goal: string;
  prompts: Record<GroupSizeId, string[]>;
  materials: string[];
}

const GROUP_ACTIVITIES: GroupActivity[] = [
  {
    id: 'grp-raft-turns',
    title: 'River Raft Turn-Takers',
    discipline: 'SLP',
    character: 'ollie',
    sizes: ['2', '3-4', '5-8'],
    minutes: 8,
    goal: 'Turn-Taking & Peer Requesting',
    materials: ['Turn spinner on screen', '1 shared toy or ball'],
    prompts: {
      '2': [
        'Partner A asks: "Can I have a turn next?" Partner B passes the paddle!',
        'Take turns picking 1 river animal to cheer for together.',
      ],
      '3-4': [
        'Spin to pick who paddles first, then pass clockwise around the table.',
        'Each friend names one item they would pack on a river raft.',
      ],
      '5-8': [
        'Circle pass: say a friend’s name before rolling the ball across the river circle!',
        'Group wave: everyone paddles together when the spinner lands on your name.',
      ],
    },
  },
  {
    id: 'grp-emotion-circle',
    title: 'Emotion Charades & Check-In',
    discipline: 'OT',
    character: 'benny',
    sizes: ['2', '3-4', '5-8'],
    minutes: 10,
    goal: 'Emotional Regulation & Perspective Taking',
    materials: ['No supplies needed'],
    prompts: {
      '2': [
        'One friend shows a feeling with their face or hands; partner guesses and shares what helps!',
        'Practice 3 slow river breaths together with Benny the Bear.',
      ],
      '3-4': [
        'Each child picks a feeling zone (Calm, Wiggly, Tired, Big Feelings) and shows a movement.',
        'Group calm-down: stretch arms up like tall forest trees for 5 seconds.',
      ],
      '5-8': [
        'Circle Check-In: thumbs up, sideways, or down — all feelings are welcome here!',
        'Freeze Dance Feelings: freeze in a "proud" or "curious" statue when the chime plays.',
      ],
    },
  },
  {
    id: 'grp-scavenger-team',
    title: 'Teamwork Scavenger Hunt',
    discipline: 'OT',
    character: 'pip',
    sizes: ['2', '3-4', '5-8'],
    minutes: 10,
    goal: 'Visual Scanning, Collaboration & Motor Planning',
    materials: ['Classroom or therapy room objects'],
    prompts: {
      '2': [
        'Work as a pair to find 2 soft things and 2 green things in the room.',
        'High-five or wave when your team brings both items back!',
      ],
      '3-4': [
        'Assign roles: Spotter, Helper, and Counter! Find 4 round items together.',
        'Build a mini bridge using 3 blocks each — take turns placing one piece.',
      ],
      '5-8': [
        'Split into 2 mini-crews: Crew A finds 3 blue items, Crew B finds 3 wooden items!',
        'Relay cheer: cheer for each teammate as they place their find in the basket.',
      ],
    },
  },
  {
    id: 'grp-choice-island',
    title: 'Compliment & Choice Island',
    discipline: 'ABA',
    character: 'luna',
    sizes: ['2', '3-4', '5-8'],
    minutes: 7,
    goal: 'Self-Advocacy, Choice-Making & Peer Connection',
    materials: ['Visual choice cards or screen prompts'],
    prompts: {
      '2': [
        'Share one thing you liked doing today, and ask your partner what they liked!',
        'Practice saying "No thank you, I want ___ instead" in a friendly voice.',
      ],
      '3-4': [
        'Group Vote: vote by raising hands or pointing — Music Break or Story Time?',
        'Give one kind observation to the friend on your left.',
      ],
      '5-8': [
        'Pass the Talking Pebble: share your favorite animal or snack when holding the pebble.',
        'Group Celebration: pick a class cheer (silent sparkles, river wave, or clap)!',
      ],
    },
  },
];

const DEFAULT_PLAYERS = ['Maya', 'Leo', 'Sofia', 'Noah', 'Chloe', 'Eli', 'Mia', 'Sam'];

export default function SocialGroups() {
  const { addActivityToPlan } = useStudio();
  const { settings } = useSettings();
  const [groupSize, setGroupSize] = useState<GroupSizeId>('3-4');
  const [playerCount, setPlayerCount] = useState(4);
  const [players, setPlayers] = useState<string[]>(DEFAULT_PLAYERS.slice(0, 4));
  const [activeIdx, setActiveIdx] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [activePrompt, setActivePrompt] = useState('Tap "Pick Next Turn" to choose who goes first!');

  const handleSizeChange = (size: GroupSizeId) => {
    setGroupSize(size);
    const count = size === '2' ? 2 : size === '3-4' ? 4 : 6;
    setPlayerCount(count);
    setPlayers(DEFAULT_PLAYERS.slice(0, count));
    setActiveIdx(0);
  };

  const spinNext = () => {
    if (spinning) return;
    setSpinning(true);
    playChime('pop', settings.a11y.soundEnabled);
    window.setTimeout(() => {
      const next = (activeIdx + 1 + Math.floor(Math.random() * Math.max(1, players.length - 1))) % players.length;
      setActiveIdx(next);
      const line = `It’s ${players[next]}’s turn! Everyone cheer for ${players[next]}!`;
      setActivePrompt(line);
      playChime('success', settings.a11y.soundEnabled);
      speakPrompt(line, 'en', settings.a11y.soundEnabled);
      setSpinning(false);
    }, settings.a11y.reduceMotion ? 100 : 480);
  };

  const addGroupToPlan = (act: GroupActivity) => {
    addActivityToPlan({
      id: `grp-${Date.now().toString(36)}`,
      type: 'physical',
      title: `${act.title} (${groupSize} kids)`,
      titleEs: act.title,
      discipline: act.discipline,
      goalLabel: act.goal,
      minutes: act.minutes,
      materials: act.materials,
      instructions: act.prompts[groupSize],
      cueingOptions: ['Visual turn card', 'Verbal model', 'Peer prompt'],
      simplifyTip: 'Offer visual choice cards or nonverbal gesture options.',
      challengeTip: 'Encourage spontaneous peer questions and turn transitions.',
      measurableCriteria: `Participates in ${act.title} for ${groupSize} kids with clinician-recorded cues.`,
    });
    setAddedId(act.id);
    window.setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header Banner */}
      <section className="rounded-[2rem] bg-gradient-to-r from-sage via-mint-100 to-sky-100 border-2 border-white shadow-card p-5 sm:p-7 flex flex-col sm:flex-row items-center gap-5">
        <AnimatedCharacter
          id="benny"
          size="xl"
          mood={spinning ? 'thinking' : 'happy'}
          reduceMotion={settings.a11y.reduceMotion}
          onTap={() => speakPrompt(activePrompt, 'en', settings.a11y.soundEnabled)}
        />
        <div className="flex-1 text-center sm:text-left space-y-2">
          <span className="badge bg-white/90 text-forest-800">
            <Users className="w-3.5 h-3.5" /> Social & Group Therapy
          </span>
          <h1 className="font-display font-bold text-3xl text-forest-800">
            Group River Circle
          </h1>
          <p className="text-sm font-semibold text-forest-600">
            Run collaborative social skills, turn-taking, and regulation activities for pairs, small groups, or circle time.
          </p>
        </div>
      </section>

      {/* Group Size Selector & Interactive Turn Spinner */}
      <section className="card p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="label !mb-0.5">Group Size</div>
            <h2 className="font-display font-bold text-xl text-forest-800">How many kids are playing?</h2>
          </div>
          <div className="flex gap-2 flex-wrap">
            {([
              { id: '2', label: '2 Kids (Pair)' },
              { id: '3-4', label: '3–4 Kids (Small Group)' },
              { id: '5-8', label: '5–8 Kids (Circle Time)' },
            ] as { id: GroupSizeId; label: string }[]).map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleSizeChange(opt.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold transition ${
                  groupSize === opt.id ? 'bg-forest-700 text-ivory shadow-soft' : 'bg-cream-200 text-forest-700 hover:bg-sage'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Editable Player Badges */}
        <div className="flex flex-wrap items-center gap-2.5">
          {players.map((name, idx) => {
            const isTurn = idx === activeIdx;
            return (
              <div
                key={idx}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl border-2 transition-all ${
                  isTurn
                    ? 'bg-honey-200 border-honey-400 shadow-card scale-105'
                    : 'bg-cream-50 border-cream-200 text-forest-700'
                }`}
              >
                <span className={`w-6 h-6 rounded-full text-xs font-extrabold grid place-items-center ${isTurn ? 'bg-forest-700 text-ivory' : 'bg-cream-200 text-forest-700'}`}>
                  {idx + 1}
                </span>
                <input
                  value={name}
                  onChange={(e) => {
                    const copy = [...players];
                    copy[idx] = e.target.value;
                    setPlayers(copy);
                  }}
                  aria-label={`Player ${idx + 1} name`}
                  className="bg-transparent font-bold text-sm text-forest-800 w-20 focus:outline-none"
                />
              </div>
            );
          })}
          {groupSize === '5-8' && playerCount < 8 && (
            <button
              onClick={() => {
                const nextCount = playerCount + 1;
                setPlayerCount(nextCount);
                setPlayers(DEFAULT_PLAYERS.slice(0, nextCount));
              }}
              className="btn-secondary !py-1.5 !px-3 text-xs"
            >
              <Plus className="w-3.5 h-3.5" /> Add kid
            </button>
          )}
        </div>

        {/* Turn Spinner Bar */}
        <div className="rounded-3xl bg-cream-50 border border-cream-300 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SpeechBubble speaker="Benny" text={activePrompt} />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => speakPrompt(activePrompt, 'en', true)}
              className="btn-secondary !py-2.5 !px-3 rounded-full"
              aria-label="Hear prompt"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <button onClick={spinNext} className="btn-honey px-6 py-2.5 text-sm">
              <RotateCw className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
              <Shuffle className="w-4 h-4" /> Pick Next Turn
            </button>
          </div>
        </div>
      </section>

      {/* Group Activity Cards */}
      <section className="grid md:grid-cols-2 gap-4">
        {GROUP_ACTIVITIES.map((act) => {
          const added = addedId === act.id;
          return (
            <div key={act.id} className="card-lift p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start gap-4">
                <AnimatedCharacter
                  id={act.character}
                  size="md"
                  mood="happy"
                  reduceMotion={settings.a11y.reduceMotion}
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="badge bg-mint-100 text-forest-800 !py-0.5 !px-2 text-[10px]">{act.discipline}</span>
                    <span className="badge bg-cream-100 text-forest-600 !py-0.5 !px-2 text-[10px]">{act.minutes} min · {groupSize} kids</span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-forest-800">{act.title}</h3>
                  <p className="text-xs font-semibold text-forest-500">{act.goal}</p>
                </div>
              </div>

              <div className="rounded-2xl bg-cream-50 border border-cream-200 p-3.5 space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-forest-500 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-honey-500" /> Group Prompts ({groupSize} kids)
                </div>
                <ul className="space-y-1.5 text-xs font-semibold text-forest-700 list-disc pl-4">
                  {act.prompts[groupSize].map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    const line = act.prompts[groupSize][0];
                    setActivePrompt(line);
                    speakPrompt(line, 'en', settings.a11y.soundEnabled);
                  }}
                  className="btn-secondary !py-2 !px-3.5 text-xs"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Read Prompt
                </button>
                <button
                  onClick={() => addGroupToPlan(act)}
                  className="btn-primary !py-2 !px-4 text-xs"
                >
                  {added ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  {added ? 'Added to Plan' : 'Add to Session'}
                </button>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
