import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Crown,
  Expand,
  Gamepad2,
  Info,
  Pause,
  Play,
  Radio,
  RotateCcw,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import clsx from 'clsx';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useToast } from '../contexts/ToastContext';
import { formatDate, formatDuration, formatNumber } from '../lib/format';
import { Avatar, Badge, Button, Card, Modal, SectionHeading, Spinner } from '../components/ui';
import GameCard from '../components/layout/GameCard';

function gameHeaders(session) {
  return { headers: { Authorization: `Bearer ${session.token}` } };
}

export default function PlayPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket } = useSocket();
  const { error: showError } = useToast();
  const [session, setSession] = useState(null);
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [finishError, setFinishError] = useState('');
  const [score, setScore] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [result, setResult] = useState(null);
  const [frameReady, setFrameReady] = useState(false);

  const sessionRef = useRef(null);
  const scoreRef = useRef(0);
  const finishedRef = useRef(false);
  const lastScoreErrorAtRef = useRef(0);
  const iframeRef = useRef(null);
  const stageRef = useRef(null);

  const fetchDetails = useCallback(() => {
    api
      .get(`/games/${slug}`)
      .then(({ data }) => setDetails(data.data))
      .catch(() => {});
  }, [slug]);

  const start = useCallback(async () => {
    setLoading(true);
    setError('');
    setFinishError('');
    setResult(null);
    setScore(0);
    setElapsed(0);
    scoreRef.current = 0;
    finishedRef.current = false;
    setFrameReady(false);
    setPaused(false);
    try {
      const { data } = await api.post(`/play/${slug}/start`);
      sessionRef.current = data.data;
      setSession(data.data);
      document.title = `${data.data.game.name} — MEODA-17 Arena`;
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to start this game right now.'));
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    start();
    fetchDetails();
  }, [start, fetchDetails]);

  useEffect(() => {
    if (!frameReady || paused || result || error) return undefined;
    const timer = window.setInterval(() => setElapsed((t) => t + 1), 1000);
    return () => window.clearInterval(timer);
  }, [frameReady, paused, result, error]);

  useEffect(() => {
    if (session?.game?.id && socket) {
      socket.emit('game:join', session.game.id);
      const onLeaderboard = () => fetchDetails();
      socket.on('leaderboard:update', onLeaderboard);
      return () => {
        socket.emit('game:leave', session.game.id);
        socket.off('leaderboard:update', onLeaderboard);
      };
    }
    return undefined;
  }, [session?.game?.id, socket, fetchDetails]);

  const finish = useCallback(
    async (payload = {}) => {
      const current = sessionRef.current;
      if (!current || finishedRef.current) return;
      finishedRef.current = true;
      setFinishError('');

      const finalScore = payload.score !== undefined ? Number(payload.score) || 0 : scoreRef.current;
      try {
        const { data } = await api.post(
          '/play/finish',
          {
            score: finalScore,
            durationSeconds: payload.durationSeconds,
            result: payload.result,
            meta: payload.meta,
          },
          gameHeaders(current)
        );
        setScore(data.data.finalScore);
        setResult(data.data);
        fetchDetails();
      } catch (err) {
        finishedRef.current = false;
        const message = getErrorMessage(err, 'Your final score could not be saved.');
        setFinishError(message);
        showError(message);
      }
    },
    [showError, fetchDetails]
  );

  useEffect(() => {
    const onMessage = (event) => {
      const frame = iframeRef.current;
      if (!frame || event.source !== frame.contentWindow) return;
      if (event.origin !== 'null' && event.origin !== window.location.origin) return;

      const { type, payload } = event.data || {};
      if (typeof type !== 'string' || !type.startsWith('meoda:')) return;

      const current = sessionRef.current;
      if (!current) return;

      if (type === 'meoda:ready') {
        setFrameReady(true);
        frame.contentWindow.postMessage(
          {
            type: 'meoda:init',
            payload: {
              sessionId: current.sessionId,
              game: current.game,
              player: current.player,
              theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
            },
          },
          '*'
        );
        return;
      }

      if (type === 'meoda:score') {
        const value = Math.max(0, Number(payload?.score) || 0);
        setScore(value);
        scoreRef.current = value;
        api
          .post(
            '/play/score',
            {
              score: value,
              durationSeconds: payload?.durationSeconds,
              result: payload?.result,
              meta: payload?.meta,
            },
            gameHeaders(current)
          )
          .catch((err) => {
            if (Date.now() - lastScoreErrorAtRef.current > 10000) {
              lastScoreErrorAtRef.current = Date.now();
              showError(getErrorMessage(err, 'A score update could not be saved.'));
            }
          });
        return;
      }

      if (type === 'meoda:finish') {
        finish(payload || {});
        return;
      }

      if (type === 'meoda:pause') {
        setPaused(true);
        api.post('/play/pause', {}, gameHeaders(current)).catch((err) => {
          showError(getErrorMessage(err, 'Unable to save the paused state.'));
        });
        return;
      }

      if (type === 'meoda:resume') {
        setPaused(false);
        api.post('/play/resume', {}, gameHeaders(current)).catch((err) => {
          showError(getErrorMessage(err, 'Unable to save the resumed state.'));
        });
        return;
      }

      if (type === 'meoda:error') {
        api
          .post('/play/error', { message: payload?.message, stack: payload?.stack }, gameHeaders(current))
          .catch((err) => {
            showError(getErrorMessage(err, 'Unable to report a game error.'));
          });
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [finish, showError]);

  useEffect(() => () => {
    // Best-effort: make sure an interrupted run still counts.
    if (sessionRef.current && !finishedRef.current) {
      finish({ score: scoreRef.current });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const togglePause = () => {
    const current = sessionRef.current;
    const frame = iframeRef.current?.contentWindow;
    if (!current || !frame) return;
    const next = !paused;
    frame.postMessage({ type: 'meoda:command', payload: { action: next ? 'pause' : 'resume' } }, '*');
    setPaused(next);
    api.post(next ? '/play/pause' : '/play/resume', {}, gameHeaders(current)).catch((err) => {
      showError(getErrorMessage(err, 'Unable to save the session state.'));
    });
  };

  const requestFullscreen = () => {
    const node = stageRef.current;
    if (!node) return;
    if (document.fullscreenElement) document.exitFullscreen?.();
    else node.requestFullscreen?.().catch(() => {});
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-neon-cyan/30 bg-brand-500/10 shadow-glow-cyan">
          <Spinner size={30} />
        </div>
        <p className="font-hud text-xs font-bold uppercase tracking-[0.22em] text-neon-cyan">
          Initializing Arena Session…
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-page flex min-h-[60vh] items-center justify-center py-10">
        <Card className="max-w-md p-8 text-center">
          <Gamepad2 size={36} className="mx-auto text-rose-500" />
          <h1 className="mt-4 font-display text-2xl font-bold uppercase text-slate-900 dark:text-white">
            Session Launch Failed
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{error}</p>
          <div className="mt-6 flex justify-center gap-2">
            <Button onClick={start}>
              <RotateCcw size={15} /> Retry
            </Button>
            <Link to={`/games/${slug}`}>
              <Button variant="outline">Back to Game</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const game = session?.game;
  const fullGame = details?.game;
  const board = details?.leaderboard || [];
  const related = details?.related || [];
  const portrait = game?.orientation === 'portrait';

  return (
    <div className="container-page py-6">
      {/* TOP ARENA HUD BAR */}
      <Card className="mb-4 flex flex-wrap items-center justify-between gap-3 p-3.5 sm:px-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(`/games/${slug}`)}
            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:text-slate-300 dark:hover:border-neon-cyan/50 dark:hover:text-neon-cyan"
            aria-label="Exit game"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl font-bold uppercase text-slate-900 dark:text-white">
                {game?.name}
              </h1>
              <span
                className={clsx(
                  'inline-flex items-center gap-1 rounded px-2 py-0.5 font-hud text-[9px] font-bold uppercase tracking-wider',
                  paused
                    ? 'bg-amber-500/15 text-amber-400'
                    : 'bg-emerald-500/15 text-emerald-400'
                )}
              >
                <Radio size={10} className={!paused ? 'animate-pulse' : undefined} />
                {paused ? 'Paused' : 'Live'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              SDK Connected · Server-Validated Telemetry
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-white/10 dark:bg-ink-950">
            <Clock size={14} className="text-slate-400" />
            <span className="font-hud text-xs font-bold text-slate-700 dark:text-slate-200">
              {formatDuration(elapsed)}
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-brand-500/30 bg-brand-500/10 px-3.5 py-1.5 dark:border-neon-cyan/30 dark:bg-neon-cyan/10">
            <span className="font-hud text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
              Score
            </span>
            <span className="font-hud text-base font-extrabold text-brand-600 dark:text-neon-cyan">
              {formatNumber(score)}
            </span>
          </div>

          <Button variant="outline" size="icon" onClick={togglePause} aria-label={paused ? 'Resume game' : 'Pause game'}>
            {paused ? <Play size={17} /> : <Pause size={17} />}
          </Button>
          <Button variant="outline" size="icon" onClick={start} aria-label="Restart session">
            <RotateCcw size={16} />
          </Button>
          <Button variant="outline" size="icon" onClick={requestFullscreen} aria-label="Fullscreen">
            <Expand size={17} />
          </Button>
        </div>
      </Card>

      {finishError && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200"
        >
          <span>{finishError}</span>
          <Button size="sm" variant="outline" onClick={() => finish({ score: scoreRef.current })}>
            Retry saving score
          </Button>
        </div>
      )}

      {/* DEDICATED GAME VIEWPORT */}
      <div className="relative rounded-2xl border border-brand-500/25 bg-ink-950 p-1.5 shadow-glow dark:border-white/10">
        <div
          ref={stageRef}
          className={clsx(
            'relative overflow-hidden rounded-xl bg-ink-950',
            portrait ? 'mx-auto aspect-[9/16] max-h-[78vh] w-full max-w-md' : 'aspect-video w-full'
          )}
        >
          {!frameReady && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-ink-950 text-slate-300">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-neon-cyan/30 bg-brand-500/10">
                <Spinner size={26} />
              </div>
              <p className="font-hud text-xs uppercase tracking-[0.2em] text-neon-cyan">Loading Game Engine…</p>
            </div>
          )}

          {paused && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-ink-950/85 backdrop-blur-md">
              <div className="rounded-xl border border-white/15 bg-ink-900/90 px-8 py-6 text-center shadow-2xl">
                <Pause size={32} className="mx-auto text-neon-cyan" />
                <p className="mt-2 font-display text-xl font-bold uppercase text-white">Game Paused</p>
                <Button size="sm" className="mt-4" onClick={togglePause}>
                  <Play size={14} className="fill-current" /> Resume Match
                </Button>
              </div>
            </div>
          )}

          <iframe
            key={session?.sessionId}
            ref={iframeRef}
            src={session?.iframeUrl}
            title={`${game?.name} game`}
            className="h-full w-full border-0"
            sandbox="allow-scripts allow-pointer-lock"
            allow="fullscreen; autoplay"
            allowFullScreen
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck size={14} className="text-emerald-400" /> Scores are validated on the server. Exiting mid-run
          automatically saves your current score.
        </span>
        {details?.personalBest != null && (
          <span className="font-hud text-[11px] uppercase tracking-wider text-neon-cyan">
            Personal Best: {formatNumber(details.personalBest)}
          </span>
        )}
      </div>

      {/* GAME INFO & LIVE LEADERBOARD PANEL */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <Card className="p-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-white/[0.06]">
            <Info size={17} className="text-neon-cyan" />
            <h2 className="font-display text-lg font-bold uppercase text-slate-900 dark:text-white">
              Game Information & Controls
            </h2>
          </div>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {fullGame?.description || fullGame?.shortDescription || 'Play, score high, and climb the MEODA-17 leaderboard.'}
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-100 p-3 dark:border-white/[0.06] dark:bg-ink-950/60">
              <p className="font-hud text-[10px] uppercase text-slate-400">Players</p>
              <p className="mt-1 flex items-center gap-1.5 font-display text-sm font-bold text-slate-800 dark:text-white">
                <Users size={14} className="text-neon-cyan" />
                {(game?.supportedPlayers?.max || 1) > 1
                  ? `${game.supportedPlayers.min}-${game.supportedPlayers.max} Players`
                  : 'Single Player'}
              </p>
            </div>
            <div className="rounded-lg border border-slate-100 p-3 dark:border-white/[0.06] dark:bg-ink-950/60">
              <p className="font-hud text-[10px] uppercase text-slate-400">Max Score Cap</p>
              <p className="mt-1 font-hud text-sm font-bold text-slate-800 dark:text-white">
                {formatNumber(game?.maxScore || 0)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-100 p-3 dark:border-white/[0.06] dark:bg-ink-950/60">
              <p className="font-hud text-[10px] uppercase text-slate-400">Studio</p>
              <p className="mt-1 truncate font-display text-sm font-bold text-slate-800 dark:text-white">
                {fullGame?.developer || 'MEODA-17 Studios'}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/[0.06]">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase text-slate-900 dark:text-white">
              <Trophy size={17} className="text-amber-400" /> Live Leaderboard
            </h2>
            <Link to={`/games/${slug}`} className="font-hud text-[10px] uppercase tracking-wider text-neon-cyan hover:underline">
              Full Board
            </Link>
          </div>
          {board.length ? (
            <ul className="space-y-2">
              {board.slice(0, 5).map((entry, idx) => (
                <li
                  key={entry.userId || idx}
                  className={clsx(
                    'flex items-center gap-3 rounded-lg px-2.5 py-2',
                    String(entry.userId) === String(user?.id) && 'bg-brand-500/10'
                  )}
                >
                  <span className="w-6 font-hud text-xs font-bold text-amber-400">
                    {idx === 0 ? <Crown size={14} /> : `#${idx + 1}`}
                  </span>
                  <Avatar user={entry} size={28} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold text-slate-800 dark:text-white">
                      {entry.username}
                    </p>
                    <p className="text-[10px] text-slate-400">{formatDate(entry.achievedAt, false)}</p>
                  </div>
                  <span className="font-hud text-sm font-bold text-brand-600 dark:text-neon-cyan">
                    {formatNumber(entry.score)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-xs text-slate-400">No scores recorded yet. Set the benchmark!</p>
          )}
        </Card>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <SectionHeading eyebrow="Next Match" title="Related Games" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <GameCard key={item._id || item.slug} game={item} />
            ))}
          </div>
        </section>
      )}

      <Modal
        open={Boolean(result)}
        onClose={() => navigate(`/games/${slug}`)}
        title="Match Complete"
        description={game?.name}
        size="sm"
        closeOnBackdrop={false}
        footer={
          <>
            <Button variant="ghost" onClick={() => navigate(`/games/${slug}`)}>
              Game Dossier
            </Button>
            <Button variant="cyan" onClick={start} loading={loading}>
              <RotateCcw size={16} /> Play Again
            </Button>
          </>
        }
      >
        <div className="rounded-xl border border-brand-500/30 bg-gradient-to-br from-brand-500/15 via-ink-900 to-neon-cyan/10 p-6 text-center">
          <Trophy size={32} className="mx-auto text-amber-400" />
          <p className="mt-3 font-hud text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
            Final Verified Score
          </p>
          <p className="mt-1 font-hud text-4xl font-extrabold text-white">
            {formatNumber(result?.finalScore ?? score)}
          </p>
          {result?.result && result.result !== 'none' && (
            <Badge tone={result.result === 'win' ? 'success' : 'neutral'} className="mt-3">
              Result: {result.result}
            </Badge>
          )}
        </div>
      </Modal>
    </div>
  );
}
