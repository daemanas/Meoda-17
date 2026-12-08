import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Gamepad2, RefreshCw, Users, Play } from 'lucide-react';
import clsx from 'clsx';
import api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Avatar, Button, Card, EmptyState, Select, Skeleton } from '../components/ui';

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
    <div className="container-page py-10">
      <div className="mb-8">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-500">Custom room</p>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Play together</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
          Set up a room for a local pass-and-play session. Pick a multiplayer game, invite friends and share your room
          code. Everyone plays on one device — no payments involved.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <Card className="p-6">
          <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
            <Gamepad2 size={17} /> 1. Choose a game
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
                <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm dark:bg-white/5">
                  <p className="font-medium text-slate-800 dark:text-slate-100">{selectedGame.name}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{selectedGame.shortDescription}</p>
                  <p className="mt-2 text-xs text-slate-400">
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

          <h2 className="mt-8 flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
            <Users size={17} /> 2. Invite your friends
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
                            ? 'border-brand-500 bg-brand-500/5'
                            : 'border-slate-200 hover:border-brand-300 dark:border-white/10'
                        )}
                      >
                        <Avatar user={friend} size={30} />
                        <span className="min-w-0 flex-1 truncate text-slate-700 dark:text-slate-200">
                          {friend.username}
                        </span>
                        <span
                          className={clsx(
                            'h-4 w-4 rounded-full border-2',
                            selected ? 'border-brand-500 bg-brand-500' : 'border-slate-300 dark:border-white/20'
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
          <h2 className="font-semibold text-slate-900 dark:text-white">3. Share your room</h2>
          <div className="mt-4 rounded-2xl bg-gradient-to-br from-brand-600 via-brand-500 to-neon-pink p-6 text-center text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Room code</p>
            <p className="mt-2 font-display text-4xl font-bold tracking-[0.3em]">{code}</p>
            <button
              type="button"
              onClick={() => setCode(makeCode())}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-white/80 hover:text-white"
            >
              <RefreshCw size={12} /> Generate new code
            </button>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 p-3 dark:border-white/10">
            <p className="break-all text-xs text-slate-500 dark:text-slate-400">{inviteUrl}</p>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => copy(inviteUrl, 'Room link copied.')}>
              <Copy size={14} /> Copy link
            </Button>
            <Button variant="outline" size="sm" onClick={() => copy(inviteText, 'Invite text copied.')}>
              <Copy size={14} /> Copy invite
            </Button>
          </div>

          {invited.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Selected players ({invited.length + 1})
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="badge bg-brand-500/10 text-brand-600 dark:text-brand-300">
                  {user?.username} (host)
                </span>
                {friends
                  .filter((friend) => invited.includes(friend._id))
                  .map((friend) => (
                    <span key={friend._id} className="badge bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300">
                      {friend.username}
                    </span>
                  ))}
              </div>
            </div>
          )}

          <div className="mt-auto pt-6">
            <Button className="w-full" size="lg" onClick={launch} disabled={!selectedGame}>
              <Play size={17} /> Start room on this device
            </Button>
            <p className="helper mt-2 text-center">
              Multiplayer runs locally on one screen. Each player takes turns.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
