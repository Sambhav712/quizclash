import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, UserMinus, UserPlus, Users, X } from 'lucide-react';
import { socialApi } from '../services/socialApi.js';
import { buildPublicProfilePath } from '../constants/routes.constants.js';
import { t } from '../i18n/index.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { SearchBar } from '../components/ui/SearchBar.jsx';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Feedback.jsx';
import './FriendsPage.css';

export default function FriendsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const id = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(id);
  }, [search]);

  const { data: overview, isLoading, error } = useQuery({
    queryKey: ['social-friends'],
    queryFn: socialApi.getFriends,
  });

  const { data: searchResults = [], isFetching: searching } = useQuery({
    queryKey: ['social-search', debounced],
    queryFn: () => socialApi.searchUsers(debounced),
    enabled: debounced.length >= 2,
  });

  const refreshSocial = () => {
    queryClient.invalidateQueries({ queryKey: ['social-friends'] });
    queryClient.invalidateQueries({ queryKey: ['social-search'] });
    queryClient.invalidateQueries({ queryKey: ['social-leaderboard'] });
  };

  const sendMutation = useMutation({
    mutationFn: (targetUserId) => socialApi.sendRequest(targetUserId),
    onSuccess: refreshSocial,
  });

  const acceptMutation = useMutation({
    mutationFn: (friendshipId) => socialApi.acceptRequest(friendshipId),
    onSuccess: refreshSocial,
  });

  const rejectMutation = useMutation({
    mutationFn: (friendshipId) => socialApi.rejectRequest(friendshipId),
    onSuccess: refreshSocial,
  });

  const removeMutation = useMutation({
    mutationFn: (userId) => socialApi.removeFriend(userId),
    onSuccess: refreshSocial,
  });

  const friends = overview?.friends || [];
  const incoming = overview?.incomingRequests || [];
  const outgoing = overview?.outgoingRequests || [];

  return (
    <main className="container page-shell friends-page">
      <PageHeader title={t('friends.title')} subtitle={t('friends.subtitle')} />

      <Card className="stack-md">
        <h3>{t('friends.searchTitle')}</h3>
        <SearchBar
          id="friends-search"
          value={search}
          onChange={setSearch}
          placeholder={t('friends.searchPlaceholder')}
        />

        {debounced.length >= 2 ? (
          searching ? (
            <Skeleton className="friends-page__skeleton-sm" />
          ) : searchResults.length === 0 ? (
            <p className="text-muted">{t('friends.emptySearch')}</p>
          ) : (
            <div className="friends-page__list">
              {searchResults.map((person) => (
                <div key={person.id} className="friends-page__row">
                  <div className="friends-page__person">
                    <Avatar name={person.username} color={person.color} />
                    <div className="friends-page__meta">
                      <Link to={buildPublicProfilePath(person.username)}>
                        <strong>{person.username}</strong>
                      </Link>
                      <span className="text-muted">
                        {person.bio ||
                          `${person.stats.wins} wins · ${person.stats.accuracy}% accuracy`}
                      </span>
                    </div>
                  </div>

                  {person.relation === 'friends' ? (
                    <Badge variant="success">{t('friends.alreadyFriends')}</Badge>
                  ) : person.relation === 'pending_sent' ? (
                    <Badge variant="neutral">{t('friends.pendingSent')}</Badge>
                  ) : person.relation === 'pending_received' ? (
                    <Button
                      size="sm"
                      onClick={() => acceptMutation.mutate(person.friendshipId)}
                      loading={acceptMutation.isPending}
                      iconLeft={<Check size={14} />}
                    >
                      {t('friends.accept')}
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => sendMutation.mutate(person.id)}
                      loading={sendMutation.isPending}
                      iconLeft={<UserPlus size={14} />}
                    >
                      {t('friends.addFriend')}
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )
        ) : null}
      </Card>

      {incoming.length > 0 ? (
        <Card className="stack-md">
          <h3>{t('friends.incomingTitle', { count: incoming.length })}</h3>
          <div className="friends-page__list">
            {incoming.map((req) => (
              <div key={req.friendshipId} className="friends-page__row">
                <div className="friends-page__person">
                  <Avatar name={req.user.username} color={req.user.color} />
                  <div className="friends-page__meta">
                    <strong>{req.user.username}</strong>
                    <span className="text-muted">
                      {req.user.stats.wins} wins · {req.user.stats.played} played
                    </span>
                  </div>
                </div>
                <div className="friends-page__actions">
                  <Button
                    size="sm"
                    onClick={() => acceptMutation.mutate(req.friendshipId)}
                    loading={acceptMutation.isPending}
                    iconLeft={<Check size={14} />}
                  >
                    {t('friends.accept')}
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => rejectMutation.mutate(req.friendshipId)}
                    loading={rejectMutation.isPending}
                    iconLeft={<X size={14} />}
                  >
                    {t('friends.decline')}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {outgoing.length > 0 ? (
        <Card className="stack-md">
          <h3>{t('friends.outgoingTitle', { count: outgoing.length })}</h3>
          <div className="friends-page__list">
            {outgoing.map((req) => (
              <div key={req.friendshipId} className="friends-page__row">
                <div className="friends-page__person">
                  <Avatar name={req.user.username} color={req.user.color} />
                  <div className="friends-page__meta">
                    <strong>{req.user.username}</strong>
                    <span className="text-muted">{t('friends.pendingSent')}</span>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => rejectMutation.mutate(req.friendshipId)}
                  loading={rejectMutation.isPending}
                >
                  {t('friends.cancel')}
                </Button>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {isLoading ? (
        <Skeleton className="friends-page__skeleton-lg" />
      ) : error ? (
        <ErrorState title={t('app.errorTitle')} message={error.message} />
      ) : friends.length === 0 ? (
        <EmptyState
          icon={<Users size={24} aria-hidden="true" />}
          title={t('friends.emptyFriendsTitle')}
          description={t('friends.emptyFriendsBody')}
        />
      ) : (
        <Card className="stack-md">
          <h3>{t('friends.listTitle', { count: friends.length })}</h3>
          <div className="friends-page__grid">
            {friends.map((friend) => (
              <article key={friend.id} className="friends-page__card">
                <div className="friends-page__person">
                  <Avatar name={friend.username} color={friend.color} />
                  <div className="friends-page__meta">
                    <Link to={buildPublicProfilePath(friend.username)}>
                      <strong>{friend.username}</strong>
                    </Link>
                    {friend.bio ? <span className="text-muted">{friend.bio}</span> : null}
                  </div>
                </div>
                <div className="friends-page__stats">
                  <Badge variant="primary">{friend.stats.wins} wins</Badge>
                  <Badge variant="neutral">{friend.stats.played} games</Badge>
                  <Badge variant="success">{friend.stats.accuracy}%</Badge>
                </div>
                <div className="friends-page__card-footer">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeMutation.mutate(friend.id)}
                    loading={removeMutation.isPending}
                    iconLeft={<UserMinus size={14} />}
                  >
                    {t('friends.remove')}
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </Card>
      )}
    </main>
  );
}

