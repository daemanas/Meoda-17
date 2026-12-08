import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Expand, Pause, Play, RotateCcw, Trophy } from 'lucide-react';
import clsx from 'clsx';
import api, { getErrorMessage } from '../lib/api';
import { useSocket } from '../contexts/SocketContext';
import { useToast } from '../contexts/ToastContext';
import { formatNumber } from '../lib/format';
import { Button, Card, Modal, Spinner } from '../components/ui';

function gameHeaders(session) {
  return { headers: { Authorization: `Bearer ${session.token}` } };
}

export default function PlayPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { socket } = useSocket();
  const { error: showError } = useToast();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [finishError, setFinishError] = useState('');
  const [score, setScore] = useState(0);
  const [paused, setPaused] = useState(false);
  const [result, setResult] = useState(null);
  const [frameReady, setFrameReady] = useState(false);

  const sessionRef = useRef(null);
  const scoreRef = useRef(0);
  const finishedRef = useRef(false);
  const lastScoreErrorAtRef = useRef(0);
  const iframeRef = useRef(null);
  const stageRef = useRef(null);

  const start = useCallback(async () => {
    setLoading(true);
    setError('');
    setFinishError('');
    setResult(null);
    setScore(0);
    scoreRef.current = 0;
    finishedRef.current = false;
    setFrameReady(false);
    setPaused(false);
    try {
      const { data } = await api.post(`/play/${slug}/start`);
      sessionRef.current = data.data;
      setSession(data.data);
      document.title = `${data.data.game.name} — MEODA-17`;
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to start this game right now.'));
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    start();
  }, [start]);

  useEffect(() => {
    if (session?.game?.id && socket) {
      socket.emit('game:join', session.game.id);
      return () => socket.emit('game:leave', session.game.id);
    }
    return undefined;
  }, [session?.game?.id, socket]);

  const finish = useCallback(async (payload = {}) => {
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
    } catch (err) {
      finishedRef.current = false;
      const message = getErrorMessage(err, 'Your final score could not be saved.');
      setFinishError(message);
      showError(message);
    }
  }, [showError]);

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
        <Spinner size={32} />
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Preparing your game session…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-page flex min-h-[60vh] items-center justify-center py-10">
        <Card className="max-w-md p-8 text-center">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Can&apos;t start the game</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{error}</p>
          <div className="mt-6 flex justify-center gap-2">
            <Button onClick={start}>Try again</Button>
            <Link to={`/games/${slug}`}>
              <Button variant="outline">Back to game</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const game = session?.game;
  const portrait = game?.orientation === 'portrait';

  return (
    <div className="container-page py-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(`/games/${slug}`)}
            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:text-slate-300"
            aria-label="Exit game"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="font-display text-lg font-bold text-slate-900 dark:text-white">{game?.name}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Session in progress · score saved automatically</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 dark:border-white/10 dark:text-white">
            Score: <span className="text-brand-600 dark:text-brand-300">{formatNumber(score)}</span>
          </span>
          <Button variant="outline" size="icon" onClick={togglePause} aria-label={paused ? 'Resume game' : 'Pause game'}>
            {paused ? <Play size={17} /> : <Pause size={17} />}
          </Button>
          <Button variant="outline" size="icon" onClick={requestFullscreen} aria-label="Fullscreen">
            <Expand size={17} />
          </Button>
        </div>
      </div>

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

      <div
        ref={stageRef}
        className={clsx(
          'relative overflow-hidden rounded-2xl border border-slate-200 bg-ink-950 shadow-2xl dark:border-white/10',
          portrait ? 'mx-auto aspect-[9/16] max-h-[78vh] w-full max-w-md' : 'aspect-video w-full'
        )}
      >
        {!frameReady && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-ink-950 text-slate-300">
            <Spinner size={28} />
            <p className="text-sm">Loading game…</p>
          </div>
        )}
        {paused && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-ink-950/80 backdrop-blur-sm">
            <Pause size={34} className="text-white" />
            <p className="text-sm text-slate-300">Paused</p>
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

      <p className="mt-3 text-center text-[11px] text-slate-400">
        Scores are validated on the server. Leaving mid-game still saves your current score.
      </p>

      <Modal
        open={Boolean(result)}
        onClose={() => navigate(`/games/${slug}`)}
        title="Game over"
        description={game?.name}
        size="sm"
        closeOnBackdrop={false}
        footer={
          <>
            <Button variant="ghost" onClick={() => navigate(`/games/${slug}`)}>
              Back to game
            </Button>
            <Button
              onClick={start}
              loading={loading}
            >
              <RotateCcw size={16} /> Play again
            </Button>
          </>
        }
      >
        <div className="rounded-xl bg-gradient-to-br from-brand-500/15 to-neon-pink/10 p-6 text-center">
          <Trophy size={28} className="mx-auto text-amber-500" />
          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Final score
          </p>
          <p className="font-display text-4xl font-bold text-slate-900 dark:text-white">
            {formatNumber(result?.finalScore ?? score)}
          </p>
          {result?.result && result.result !== 'none' && (
            <p className="mt-2 text-sm capitalize text-slate-500 dark:text-slate-400">Result: {result.result}</p>
          )}
        </div>
      </Modal>
    </div>
  );
}
