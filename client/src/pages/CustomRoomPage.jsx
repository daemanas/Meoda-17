import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Gamepad2, RefreshCw, Users, Play } from 'lucide-react';
import clsx from 'clsx';
import api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Avatar, Button, Card, EmptyState, PageHeader, Select, Skeleton } from '../components/ui';
import { PageTransition } from '../components/ui/Motion';

function makeCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 5 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
}

export default function CustomRoomPage() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [games, setGames] = useState([]);
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [gameSlug, setGameSlug] = useState('');
  const [invited, setInvited] = useState([]);
  const [code, setCode] = useState(makeCode);

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/games', { params: { limit: 60 } }), api.get('/friends')])
      .then(([gamesRes, friendsRes]) => {
        if (!active) return;
        const multiplayer = (gamesRes.data.data || []).filter((game) => (game.supportedPlayers?.max || 1) > 1);
        setGames(multiplayer);
        setGameSlug(multiplayer[0]?.slug || '');
        setFriends(friendsRes.data.data.friends || []);
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const selectedGame = useMemo(() => games.find((game) => game.slug === gameSlug), [games, gameSlug]);

  const inviteUrl = `${window.location.origin}/custom-room?room=${code}`;
  const inviteText = `Join my MEODA-17 room ${code}${selectedGame ? ` for ${selectedGame.name}` : ''}: ${inviteUrl}`;

  const copy = async (text, message) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(message);
    } catch {
      toast.error('Could not copy — please copy manually.');
    }
  };

  const toggleFriend = (id) => {
    setInvited((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  };

  const launch = () => {
    if (!selectedGame) return;
    navigate(`/play/${selectedGame.slug}?room=${code}`);
  };

  return (
    <PageTransition className="container-page py-10">
      <PageHeader
        eyebrow="Local Party Lobby"
        title="Custom Room"
        description="Set up a local pass-and-play session. Pick a multiplayer game, invite squad members, and share your room code."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase text-slate-900 dark:text-white">
            <Gamepad2 size={18} className="text-neon-cyan" /> 1. Choose Arena Title
          </h2>
          {loading ? (
            <Skeleton className="mt-4 h-24" />
          ) : games.length ? (
            <>
              <div className="mt-4">
                <Select label="Multiplayer game" value={gameSlug} onChange={(event) => setGameSlug(event.target.value)}>
                  {games.map((game) => (
                    <option key={game.slug} value={game.slug}>
                      {game.name} ({game.supportedPlayers?.min}-{game.supportedPlayers?.max} players)
                    </option>
                  ))}
                </Select>
              </div>
              {selectedGame && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-white/[0.06] dark:bg-ink-950/60">
                  <p className="font-display text-base font-bold text-slate-800 dark:text-slate-100">
                    {selectedGame.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{selectedGame.shortDescription}</p>
                  <p className="mt-2 font-hud text-[10px] uppercase tracking-wider text-neon-cyan">
                    Supports up to {selectedGame.supportedPlayers?.max} local players
                  </p>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              icon={Gamepad2}
              title="No multiplayer games yet"
              description="Multiplayer games will appear here once published."
            />
          )}

          <h2 className="mt-8 flex items-center gap-2 font-display text-lg font-bold uppercase text-slate-900 dark:text-white">
            <Users size={18} className="text-brand-400" /> 2. Select Squad Members
          </h2>
          <div className="mt-4">
            {loading ? (
              <Skeleton className="h-16" />
            ) : friends.length ? (
              <ul className="no-scrollbar grid max-h-56 gap-2 overflow-y-auto sm:grid-cols-2">
                {friends.map((friend) => {
                  const selected = invited.includes(friend._id);
                  return (
                    <li key={friend._id}>
                      <button
                        type="button"
                        onClick={() => toggleFriend(friend._id)}
                        className={clsx(
                          'flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left text-sm transition',
                          selected
                            ? 'border-neon-cyan bg-brand-500/10'
                            : 'border-slate-200 hover:border-brand-300 dark:border-white/10'
                        )}
                      >
                        <Avatar user={friend} size={30} online={Boolean(friend.online)} />
                        <span className="min-w-0 flex-1 truncate font-display font-bold text-slate-700 dark:text-slate-200">
                          {friend.username}
                        </span>
                        <span
                          className={clsx(
                            'h-4 w-4 rounded-full border-2',
                            selected ? 'border-neon-cyan bg-neon-cyan' : 'border-slate-300 dark:border-white/20'
                          )}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-400 dark:border-white/10">
                You have no friends yet — share the room link instead.
              </p>
            )}
          </div>
        </Card>

        <Card className="flex flex-col p-6">
          <h2 className="font-display text-lg font-bold uppercase text-slate-900 dark:text-white">
            3. Share Room Code
          </h2>
          <div className="mt-4 rounded-xl border border-brand-500/35 bg-gradient-to-br from-ink-900 via-[#151233] to-ink-950 p-6 text-center text-white shadow-glow">
            <p className="font-hud text-[10px] font-bold uppercase tracking-[0.22em] text-neon-cyan">Room Code</p>
            <p className="mt-2 font-hud text-4xl font-extrabold tracking-[0.3em] text-white">{code}</p>
            <button
              type="button"
              onClick={() => setCode(makeCode())}
              className="mt-3 inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-neon-cyan"
            >
              <RefreshCw size={12} /> Regenerate Code
            </button>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-ink-950/60">
            <p className="break-all font-mono text-xs text-slate-500 dark:text-slate-400">{inviteUrl}</p>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => copy(inviteUrl, 'Room link copied.')}>
              <Copy size={14} /> Copy Link
            </Button>
            <Button variant="outline" size="sm" onClick={() => copy(inviteText, 'Invite text copied.')}>
              <Copy size={14} /> Copy Invite
            </Button>
          </div>

          {invited.length > 0 && (
            <div className="mt-4">
              <p className="font-hud text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Selected Players ({invited.length + 1})
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="badge border border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan">
                  {user?.username} (Host)
                </span>
                {friends
                  .filter((friend) => invited.includes(friend._id))
                  .map((friend) => (
                    <span key={friend._id} className="badge border border-white/10 bg-white/5 text-slate-300">
                      {friend.username}
                    </span>
                  ))}
              </div>
            </div>
          )}

          <div className="mt-auto pt-6">
            <Button variant="cyan" className="w-full" size="lg" onClick={launch} disabled={!selectedGame}>
              <Play size={17} className="fill-current" /> Launch Local Room
            </Button>
            <p className="helper mt-2 text-center">
              Multiplayer runs locally on one screen. Each player takes turns.
            </p>
          </div>
        </Card>
      </div>
    </PageTransition>
  );
}
