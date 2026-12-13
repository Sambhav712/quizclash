import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Award, Check, CheckCircle2, Flame, ShieldCheck, Target, Trophy, UserPlus } from 'lucide-react';
import { socialApi } from '../services/socialApi.js';
import { ROUTES } from '../constants/routes.constants.js';
import { t } from '../i18n/index.js';
import { Avatar } from '../components/ui/Avatar.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { BadgeCard } from '../components/ui/BadgeCard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card, StatCard } from '../components/ui/Card.jsx';
import { ProgressBar } from '../components/ui/Progress.jsx';
import { ErrorState, Skeleton } from '../components/ui/Feedback.jsx';
import './PublicProfilePage.css';

const BADGE_ICONS = {
  first_win: Trophy,
  warm_up: Flame,
  grinder: ShieldCheck,
  sharp_shooter: Target,
  century: CheckCircle2,
  champion: Award,
};

export default function PublicProfilePage() {
  const { username } = useParams();
  const queryClient = useQueryClient();

  const { data: profile, isLoading, error, refetch } = useQuery({
    queryKey: ['public-profile', username],
    queryFn: () => socialApi.getPublicProfile(username),
    enabled: Boolean(username),
  });

  const refreshAll = () => {
    queryClient.invalidateQueries({ queryKey: ['public-profile', username] });
    queryClient.invalidateQueries({ queryKey: ['social-friends'] });
    queryClient.invalidateQueries({ queryKey: ['social-leaderboard'] });
  };

  const sendMutation = useMutation({
    mutationFn: (targetUserId) => socialApi.sendRequest(targetUserId),
    onSuccess: refreshAll,
  });

  const acceptMutation = useMutation({
    mutationFn: (friendshipId) => socialApi.acceptRequest(friendshipId),
    onSuccess: refreshAll,
  });

  if (isLoading) {
    return (
      <main className="container page-shell">
        <Skeleton className="public-profile__skeleton" />
      </main>
    );
  }

  if (error) {
    return (
      <main className="container page-shell">
        <ErrorState
          title={t('app.errorTitle')}
          message={error.message}
          action={
            <Button variant="secondary" onClick={() => refetch()}>
              {t('app.retry')}
            </Button>
          }
        />
      </main>
    );
  }

  if (!profile) return null;

  return (
    <main className="container page-shell public-profile">
      <Card className="public-profile__header">
        <div className="public-profile__identity">
          <Avatar name={profile.username} color={profile.color} size="lg" />
          <div className="stack-sm">
            <div className="public-profile__name-row">
              <h2>{profile.username}</h2>
              <Badge variant="primary">Lv. {profile.level}</Badge>
              <Badge variant="secondary">
                {profile.unlockedCount}/{profile.badges.length} Badges
              </Badge>
            </div>
            {profile.bio ? <p className="text-muted">{profile.bio}</p> : null}
          </div>
        </div>

        <div className="public-profile__actions">
          {profile.relation === 'self' ? (
            <Link to={ROUTES.PROFILE} className="btn btn--secondary">
              Edit Profile
            </Link>
          ) : profile.relation === 'friends' ? (
            <Badge variant="success">{t('friends.alreadyFriends')}</Badge>
          ) : profile.relation === 'pending_sent' ? (
            <Badge variant="neutral">{t('friends.pendingSent')}</Badge>
          ) : profile.relation === 'pending_received' ? (
            <Button
              size="sm"
              loading={acceptMutation.isPending}
              onClick={() => acceptMutation.mutate(profile.friendshipId)}
              iconLeft={<Check size={14} />}
            >
              {t('friends.accept')}
            </Button>
          ) : (
            <Button
              size="sm"
              loading={sendMutation.isPending}
              onClick={() => sendMutation.mutate(profile.id)}
              iconLeft={<UserPlus size={14} />}
            >
              {t('friends.addFriend')}
            </Button>
          )}
        </div>
      </Card>

      <Card className="stack-sm">
        <div className="public-profile__xp-meta">
          <span>XP {profile.xp}</span>
          <span>{profile.levelProgress}% to next level</span>
        </div>
        <ProgressBar value={profile.levelProgress} label={`Level ${profile.level}`} />
      </Card>

      <section className="public-profile__stats">
        <StatCard
          label={t('dashboard.statPlayed')}
          value={profile.stats.played}
          icon={<Flame size={16} />}
        />
        <StatCard
          label={t('dashboard.statWins')}
          value={profile.stats.wins}
          icon={<Trophy size={16} />}
        />
        <StatCard
          label={t('dashboard.statAccuracy')}
          value={profile.stats.accuracy}
          suffix="%"
          accent="success"
          icon={<CheckCircle2 size={16} />}
        />
        <StatCard
          label={t('dashboard.statCorrect')}
          value={profile.stats.correct}
          accent="secondary"
          icon={<Award size={16} />}
        />
      </section>

      <Card className="stack-md">
        <h4>{t('profile.badgesTitle')}</h4>
        <div className="public-profile__badges">
          {profile.badges.map((badge) => {
            const Icon = BADGE_ICONS[badge.key] || Award;
            return (
              <BadgeCard
                key={badge.key}
                title={badge.title}
                description={badge.description}
                unlocked={badge.unlocked}
                progress={badge.progress}
                icon={<Icon size={18} aria-hidden="true" />}
              />
            );
          })}
        </div>
      </Card>
    </main>
  );
}

