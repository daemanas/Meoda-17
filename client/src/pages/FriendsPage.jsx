import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Clock, Search, Swords, Trophy, UserMinus, UserPlus, Users, X } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { formatNumber, timeAgo } from '../lib/format';
import {
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  PageHeader,
  Skeleton,
} from '../components/ui';
import { PageTransition } from '../components/ui/Motion';

export default function FriendsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState({ incoming: [], outgoing: [] });
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');
  const [sending, setSending] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    const [friendsRes, requestsRes] = await Promise.all([
      api.get('/friends'),
      api.get('/friends/requests'),
    ]);
    setFriends(friendsRes.data.data.friends || []);
    setRequests(requestsRes.data.data || { incoming: [], outgoing: [] });
  };

  useEffect(() => {
    let active = true;
    load()
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const sendRequest = async (event) => {
    event.preventDefault();
    if (!username.trim()) return;
    setSending(true);
    try {
      const { data } = await api.post('/friends/requests', { username: username.trim() });
      toast.success(data.message || 'Request sent.');
      setUsername('');
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not send friend request.'));
    } finally {
      setSending(false);
    }
  };

  const respond = async (id, action) => {
    setBusyId(id);
    try {
      const { data } = await api.post(`/friends/requests/${id}/respond`, { action });
      toast.success(data.message || 'Updated.');
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update request.'));
    } finally {
      setBusyId(null);
    }
  };

  const removeFriend = async () => {
    if (!removing) return;
    setBusyId(removing._id);
    try {
      await api.delete(`/friends/${removing._id}`);
      toast.success('Friend removed.');
      setRemoving(null);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not remove friend.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <PageTransition className="container-page py-10">
      <PageHeader
        eyebrow="Social Squad"
        title="Friends & Rivals"
        description="Add players by username, monitor live online presence, and compare personal bests."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase text-slate-900 dark:text-white">
                <Users size={18} className="text-neon-cyan" /> Squad Roster ({friends.length})
              </h2>
              <Badge tone="success">{friends.filter((f) => f.online).length} Online</Badge>
            </div>
            <div className="mt-4">
              {loading ? (
                <div className="space-y-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : friends.length ? (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {friends.map((friend) => (
                    <li
                      key={friend._id}
                      className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 dark:border-white/[0.06] dark:bg-ink-950/50"
                    >
                      <Avatar user={friend} size={42} online={Boolean(friend.online)} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-display text-base font-bold text-slate-800 dark:text-slate-100">
                            {friend.username}
                          </p>
                          {friend.online && (
                            <span className="font-hud text-[9px] font-bold uppercase text-emerald-400">Online</span>
                          )}
                        </div>
                        <p className="flex items-center gap-1 text-xs text-slate-400">
                          <Trophy size={11} className="text-amber-400" /> {formatNumber(friend.stats?.gamesWon || 0)} wins ·{' '}
                          {formatNumber(friend.stats?.totalGames || 0)} games
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRemoving(friend)}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"
                        aria-label={`Remove ${friend.username}`}
                      >
                        <UserMinus size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  icon={Users}
                  title="No friends yet"
                  description="Send a request using a player's username to get started."
                  action={
                    <Link to="/custom-room">
                      <Button size="sm" variant="outline">
                        Play with friends
                      </Button>
                    </Link>
                  }
                />
              )}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase text-slate-900 dark:text-white">
              <UserPlus size={18} className="text-brand-400" /> Squad Requests
            </h2>

            {loading ? (
              <div className="mt-4 space-y-2">
                {Array.from({ length: 2 }).map((_, i) => (
                  <Skeleton key={i} className="h-14" />
                ))}
              </div>
            ) : (
              <div className="mt-4 space-y-5">
                <div>
                  <p className="mb-2 font-hud text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Incoming ({requests.incoming.length})
                  </p>
                  {requests.incoming.length ? (
                    <ul className="space-y-2">
                      {requests.incoming.map((request) => (
                        <li
                          key={request._id}
                          className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 dark:border-white/[0.06] dark:bg-ink-950/50"
                        >
                          <Avatar user={request.from} size={36} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                              {request.from?.username}
                            </p>
                            <p className="text-xs text-slate-400">{timeAgo(request.createdAt)}</p>
                          </div>
                          <div className="flex gap-1.5">
                            <Button
                              size="sm"
                              variant="success"
                              onClick={() => respond(request._id, 'accept')}
                              loading={busyId === request._id}
                            >
                              <Check size={14} /> Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => respond(request._id, 'reject')}
                              disabled={busyId === request._id}
                            >
                              <X size={14} />
                            </Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-400 dark:border-white/10">
                      No incoming requests.
                    </p>
                  )}
                </div>

                <div>
                  <p className="mb-2 font-hud text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Sent ({requests.outgoing.length})
                  </p>
                  {requests.outgoing.length ? (
                    <ul className="space-y-2">
                      {requests.outgoing.map((request) => (
                        <li
                          key={request._id}
                          className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 dark:border-white/[0.06] dark:bg-ink-950/50"
                        >
                          <Avatar user={request.to} size={36} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                              {request.to?.username}
                            </p>
                            <p className="flex items-center gap-1 text-xs text-slate-400">
                              <Clock size={11} /> Pending · {timeAgo(request.createdAt)}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-400 dark:border-white/10">
                      No sent requests.
                    </p>
                  )}
                </div>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="font-display text-lg font-bold uppercase text-slate-900 dark:text-white">Add Player</h2>
            <form onSubmit={sendRequest} className="mt-4 space-y-3">
              <Input
                icon={Search}
                placeholder="Username or user ID"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                aria-label="Friend username"
              />
              <Button type="submit" className="w-full" loading={sending} disabled={!username.trim()}>
                <UserPlus size={16} /> Send Request
              </Button>
            </form>
            <p className="helper mt-3">
              Your tag is <span className="font-semibold text-slate-700 dark:text-neon-cyan">{user?.username}</span>.
              Share it so friends can find you.
            </p>
          </Card>

          <Card className="border-brand-500/30 bg-gradient-to-br from-ink-900 via-[#151233] to-ink-950 p-6 text-white">
            <Swords size={24} className="text-neon-cyan" />
            <h2 className="mt-3 font-display text-xl font-bold uppercase">Local Custom Room</h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Set up a pass-and-play multiplayer room for your squad in seconds.
            </p>
            <Link to="/custom-room">
              <Button variant="cyan" size="sm" className="mt-4">
                Open Custom Room
              </Button>
            </Link>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(removing)}
        title={`Remove ${removing?.username || 'friend'}?`}
        description="You can send a new friend request later."
        confirmLabel="Remove friend"
        loading={busyId === removing?._id}
        onCancel={() => setRemoving(null)}
        onConfirm={removeFriend}
      />
    </PageTransition>
  );
}
