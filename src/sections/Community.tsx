'use client'

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import {
  ArrowRight,
  AudioLines,
  BadgeCheck,
  Bookmark,
  Check,
  CornerDownRight,
  Crown,
  Heart,
  MessageCircle,
  PenLine,
  Pin,
  Quote,
  Radio,
  Send,
  Share2,
  SmilePlus,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { FollowButton } from '../components/CreatorProfile'
import Portrait from '../components/Portrait'
import { creators, rooms } from '../data/catalog'
import {
  composerMoods,
  hostAccents,
  posts,
  quickComments,
  reactionPalette,
  type CommunityPost,
  type FeedFilter,
  type PostCategory,
  type PostHighlight,
  type ReactionKey,
} from '../data/community'
import { useSite } from '../context'
import type { Localized } from '../types'
import './community.css'

interface LocalComment {
  id: number
  text: string
  replyTo?: string
}

interface UserPost {
  id: string
  category: PostCategory
  tag: Localized
  text: string
  likes: number
  liked: boolean
  comments: LocalComment[]
}

function updateSpotlight(event: ReactPointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return
  const rect = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
}

function HighlightCard({ highlight }: { highlight: PostHighlight }) {
  const { t } = useSite()
  const Icon = highlight.kind === 'track' ? AudioLines : highlight.kind === 'replay' ? Radio : Quote
  return (
    <div className={`post-highlight post-highlight-${highlight.kind}`}>
      <div className="post-highlight-icon" aria-hidden="true">
        {highlight.kind === 'track' ? (
          <span className="post-eq">
            <i />
            <i />
            <i />
            <i />
          </span>
        ) : (
          <Icon size={18} />
        )}
      </div>
      <div className="post-highlight-copy">
        <small>{t(...highlight.eyebrow)}</small>
        <strong>{t(...highlight.title)}</strong>
        <span>{t(...highlight.meta)}</span>
      </div>
    </div>
  )
}

function EncorePoll({
  options,
  vote,
  onVote,
}: {
  options: NonNullable<CommunityPost['poll']>
  vote: number | null
  onVote: (choice: number | null) => void
}) {
  const { t } = useSite()
  const counts = options.map((opt, idx) => opt.votes + Number(vote === idx))
  const total = counts.reduce((sum, n) => sum + n, 0)
  const topCount = Math.max(...counts)

  return (
    <div className="encore-poll" role="group" aria-label={t('Vote for an encore', 'Vota por el bis')}>
      {options.map(({ label }, i) => {
        const chosen = vote === i
        const percent = Math.round((counts[i] * 100) / Math.max(total, 1))
        const leading = counts[i] === topCount
        return (
          <button
            key={label[0]}
            type="button"
            className={leading ? 'is-leading' : undefined}
            aria-pressed={chosen}
            onClick={() => onVote(chosen ? null : i)}
          >
            <span className="poll-fill" style={{ width: `${percent}%` }} />
            <span className="poll-label">
              {chosen ? <Check size={15} /> : leading ? <Crown size={14} className="poll-leader" /> : null}
              {t(...label)}
            </span>
            <b>{percent}%</b>
          </button>
        )
      })}
      <small aria-live="polite">
        {total} {t('votes', 'votos')} ·{' '}
        {vote === null ? t('Pick your encore', 'Elige tu bis') : t('Vote counted', 'Voto registrado')}
      </small>
    </div>
  )
}

function PostCard({
  post,
  index,
  liked,
  onToggleLike,
  onForceLike,
  vote,
  onVote,
  selectedReactions,
  onToggleReaction,
  bookmarked,
  onToggleBookmark,
  applause,
  onSendApplause,
  comments,
  onAddComment,
  onDeleteComment,
  likedReplies,
  onToggleReplyLike,
}: {
  post: CommunityPost
  index: number
  liked: boolean
  onToggleLike: () => void
  onForceLike: () => void
  vote: number | null
  onVote: (choice: number | null) => void
  selectedReactions: ReactionKey[]
  onToggleReaction: (key: ReactionKey) => void
  bookmarked: boolean
  onToggleBookmark: () => void
  applause: number
  onSendApplause: () => void
  comments: LocalComment[]
  onAddComment: (text: string, replyTo?: string) => void
  onDeleteComment: (id: number) => void
  likedReplies: string[]
  onToggleReplyLike: (replyId: string) => void
}) {
  const { t, show, following } = useSite()
  const { id, host, likes, shares, text, time, replies, poll, highlight, tag, pinned } = post
  const person = creators[host]
  const room = rooms.find(item => item.host === host)
  const isFollowed = following.includes(host)
  const [expanded, setExpanded] = useState(index === 0)
  const [trayOpen, setTrayOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [replyTarget, setReplyTarget] = useState<string | null>(null)
  const [heartBurst, setHeartBurst] = useState(0)
  const [sparkBurst, setSparkBurst] = useState(0)
  const [copied, setCopied] = useState(false)
  const copyTimer = useRef<number | null>(null)
  const threadId = useId()
  const input = useRef<HTMLInputElement>(null)

  const likeCount = likes + Number(liked)
  const commentCount = comments.length + replies.length
  const shareCount = shares + Number(copied)
  const accent = hostAccents[host] ?? hostAccents[0]

  useEffect(() => {
    return () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current)
    }
  }, [])

  function triggerHeartBurst() {
    setHeartBurst(n => n + 1)
    onForceLike()
  }

  function triggerApplause() {
    setSparkBurst(n => n + 1)
    onSendApplause()
  }

  async function handleShare() {
    const shareUrl = `${window.location.origin}${window.location.pathname}#community`
    const snippet = `${person.name} on INDIGO: "${t(...text)}" — ${shareUrl}`
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(snippet)
    } catch {
      // Clipboard may be blocked in restricted contexts; still confirm UX cleanly.
    }
    setCopied(true)
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const clean = draft.trim()
    if (!clean) return
    onAddComment(clean, replyTarget ?? undefined)
    setDraft('')
    setReplyTarget(null)
    input.current?.focus()
  }

  function quickReply(label: Localized) {
    setExpanded(true)
    onAddComment(t(...label))
    input.current?.focus()
  }

  function startReplyTo(name: string) {
    setExpanded(true)
    setReplyTarget(name)
    requestAnimationFrame(() => input.current?.focus())
  }

  const activeReactionItems = reactionPalette.filter(
    item => post.reactions[item.key] > 0 || selectedReactions.includes(item.key),
  )

  return (
    <article
      className={`post${pinned ? ' post-pinned' : ''}${isFollowed ? ' post-following' : ''}`}
      data-host={host}
      style={{ '--accent': accent, '--stagger': `${index * 65}ms` } as React.CSSProperties}
      aria-label={person.name}
      onPointerMove={updateSpotlight}
    >
      <div className="post-spotlight" aria-hidden="true" />
      <div className="post-ribbon">
        <span className="post-tag">
          {pinned && <Pin size={12} />}
          {pinned ? t('Featured · ', 'Destacado · ') : ''}
          {t(...tag)}
        </span>
        <button
          type="button"
          className={`post-bookmark${bookmarked ? ' is-saved' : ''}`}
          aria-pressed={bookmarked}
          aria-label={bookmarked ? t('Remove bookmark', 'Quitar guardado') : t('Save post', 'Guardar publicación')}
          onClick={onToggleBookmark}
        >
          <Bookmark size={16} fill={bookmarked ? 'currentColor' : 'none'} />
        </button>
      </div>

      <header>
        <button
          type="button"
          className="post-author"
          aria-haspopup="dialog"
          onClick={() => show({ type: 'profile', data: host })}
        >
          <span className={`post-avatar${room ? ' is-live' : ''}`}>
            <Portrait host={host} />
            {room && <i aria-hidden="true" />}
          </span>
          <span className="post-author-meta">
            <strong>
              {person.name}
              <BadgeCheck size={16} aria-hidden="true" />
            </strong>
            <small>
              {person.genre} · {person.city} · {t(...time)}
            </small>
          </span>
        </button>
        <FollowButton host={host} />
      </header>

      <div
        className="post-body"
        onDoubleClick={triggerHeartBurst}
        title={t('Double-click to like', 'Doble clic para dar me gusta')}
      >
        <p>{t(...text)}</p>
        {highlight && <HighlightCard highlight={highlight} />}
        {heartBurst > 0 && (
          <span key={heartBurst} className="post-heart-overlay" aria-hidden="true">
            <Heart size={56} fill="currentColor" />
          </span>
        )}
      </div>

      {poll && <EncorePoll options={poll} vote={vote} onVote={onVote} />}

      <div className="post-reaction-row">
        <div className="post-reaction-pills" role="group" aria-label={t('Reactions', 'Reacciones')}>
          {activeReactionItems.map(({ key, emoji, label }) => {
            const active = selectedReactions.includes(key)
            const total = post.reactions[key] + Number(active)
            return (
              <button
                key={key}
                type="button"
                className={`reaction-pill${active ? ' is-active' : ''}`}
                aria-pressed={active}
                aria-label={`${t(...label)} · ${total}`}
                onClick={() => onToggleReaction(key)}
              >
                <span aria-hidden="true">{emoji}</span>
                <b>{total}</b>
              </button>
            )
          })}
          <div className="reaction-add-wrap">
            <button
              type="button"
              className="reaction-add"
              aria-expanded={trayOpen}
              aria-label={t('Add reaction', 'Añadir reacción')}
              onClick={() => setTrayOpen(open => !open)}
            >
              <SmilePlus size={15} />
            </button>
            {trayOpen && (
              <div className="reaction-tray" role="menu">
                {reactionPalette.map(({ key, emoji, label }) => {
                  const active = selectedReactions.includes(key)
                  return (
                    <button
                      key={key}
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={active}
                      aria-label={t(...label)}
                      onClick={() => {
                        onToggleReaction(key)
                        setTrayOpen(false)
                      }}
                    >
                      {emoji}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
        {applause > 0 && (
          <span className="post-cheer-badge" aria-live="polite">
            <Sparkles size={13} />+{applause} {t('cheers', 'aplausos')}
          </span>
        )}
      </div>

      <div className="post-actions">
        <button
          type="button"
          className="post-like"
          aria-label={`${t('Like post', 'Me gusta')} · ${likeCount}`}
          aria-pressed={liked}
          onClick={onToggleLike}
        >
          <Heart size={19} fill={liked ? 'currentColor' : 'none'} />
          <span>{likeCount}</span>
        </button>

        <button
          type="button"
          aria-label={`${t('Comments', 'Comentarios')} · ${commentCount}`}
          aria-expanded={expanded}
          aria-controls={threadId}
          onClick={() => setExpanded(open => !open)}
        >
          <MessageCircle size={18} />
          <span>{commentCount}</span>
        </button>

        <button
          type="button"
          className="post-cheer"
          aria-label={`${t('Send cheer to', 'Enviar aplauso a')} ${person.name}`}
          onClick={triggerApplause}
        >
          <Sparkles size={17} />
          <span>{t('Cheer', 'Aplaudir')}</span>
          {sparkBurst > 0 && (
            <em key={sparkBurst} className="cheer-float" aria-hidden="true">
              +1
            </em>
          )}
        </button>

        <button
          type="button"
          className={`post-share${copied ? ' is-copied' : ''}`}
          aria-label={copied ? t('Link copied', 'Enlace copiado') : t('Share post', 'Compartir publicación')}
          onClick={handleShare}
        >
          {copied ? <Check size={17} /> : <Share2 size={17} />}
          <span>{copied ? t('Copied', 'Copiado') : shareCount}</span>
        </button>

        {room && (
          <button
            type="button"
            className="post-room"
            aria-haspopup="dialog"
            onClick={() => show({ type: 'room', data: room })}
          >
            <AudioLines size={17} />
            <span>{t('View room', 'Ver sala')}</span>
          </button>
        )}
      </div>

      <div id={threadId} className={`post-thread-shell${expanded ? ' is-open' : ''}`} aria-hidden={!expanded}>
        <div className="post-thread" inert={!expanded}>
          <div className="quick-chips" aria-label={t('Quick replies', 'Respuestas rápidas')}>
            {quickComments.map(label => (
              <button key={label[0]} type="button" onClick={() => quickReply(label)}>
                {t(...label)}
              </button>
            ))}
          </div>

          {replyTarget && (
            <div className="replying-banner">
              <CornerDownRight size={14} />
              <span>
                {t('Replying to', 'Respondiendo a')} <strong>@{replyTarget}</strong>
              </span>
              <button
                type="button"
                aria-label={t('Cancel reply', 'Cancelar respuesta')}
                onClick={() => setReplyTarget(null)}
              >
                <X size={14} />
              </button>
            </div>
          )}

          <form onSubmit={submit}>
            <span className="composer-avatar" aria-hidden="true">
              {t('Y', 'T')}
            </span>
            <input
              ref={input}
              value={draft}
              maxLength={280}
              onChange={event => setDraft(event.target.value)}
              aria-label={t('Add a comment', 'Añadir comentario')}
              placeholder={
                replyTarget
                  ? t(`Reply to @${replyTarget}…`, `Responde a @${replyTarget}…`)
                  : t('Add a comment…', 'Escribe un comentario…')
              }
            />
            {draft.length > 180 && (
              <span className="char-count" aria-live="polite">
                {280 - draft.length}
              </span>
            )}
            <button type="submit" disabled={!draft.trim()} aria-label={t('Post comment', 'Publicar comentario')}>
              <Send size={17} />
            </button>
          </form>

          <small className="local-note">
            {t('Only visible to you until you reload.', 'Solo tú lo ves hasta que recargues la página.')}
          </small>

          {comments.length > 0 && (
            <ul className="thread-list thread-local" aria-live="polite">
              {comments.map(comment => (
                <li key={comment.id} className="comment-local">
                  <div>
                    <strong>
                      <span className="you-pill">{t('You', 'Tú')}</span>
                      <small>{t('Just now', 'Ahora mismo')}</small>
                    </strong>
                    <p dir="auto">
                      {comment.replyTo && <span className="mention">@{comment.replyTo} </span>}
                      {comment.text}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={t('Delete comment', 'Eliminar comentario')}
                    onClick={() => {
                      onDeleteComment(comment.id)
                      input.current?.focus()
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <ul className="thread-list">
            {replies.map(reply => {
              const replyAuthor = creators[reply.host]
              const isHost = reply.host === host
              const rLiked = likedReplies.includes(reply.id)
              const rCount = reply.likes + Number(rLiked)
              return (
                <li key={reply.id} className="comment-creator">
                  <div className="comment-head">
                    <button
                      type="button"
                      className="comment-author"
                      aria-haspopup="dialog"
                      onClick={() => show({ type: 'profile', data: reply.host })}
                    >
                      <Portrait host={reply.host} />
                      <span>
                        {replyAuthor.name}
                        <BadgeCheck size={14} aria-hidden="true" />
                      </span>
                    </button>
                    {isHost && <span className="creator-pill">{t('Author', 'Autor')}</span>}
                    <small>{t(...reply.time)}</small>
                  </div>
                  <p>{t(...reply.text)}</p>
                  <div className="comment-tools">
                    <button
                      type="button"
                      className={`comment-like${rLiked ? ' is-liked' : ''}`}
                      aria-pressed={rLiked}
                      aria-label={`${t('Like comment', 'Me gusta el comentario')} · ${rCount}`}
                      onClick={() => onToggleReplyLike(reply.id)}
                    >
                      <Heart size={13} fill={rLiked ? 'currentColor' : 'none'} />
                      <span>{rCount}</span>
                    </button>
                    <button type="button" onClick={() => startReplyTo(replyAuthor.name.split(' ')[0])}>
                      {t('Reply', 'Responder')}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        {id && copied ? t('Post link copied', 'Enlace copiado') : ''}
      </span>
    </article>
  )
}

function UserPostCard({
  post,
  onToggleLike,
  onDelete,
  onAddComment,
}: {
  post: UserPost
  onToggleLike: () => void
  onDelete: () => void
  onAddComment: (text: string) => void
}) {
  const { t } = useSite()
  const [draft, setDraft] = useState('')
  const [expanded, setExpanded] = useState(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft.trim()) return
    onAddComment(draft.trim())
    setDraft('')
  }

  return (
    <article
      className="post post-user"
      style={{ '--accent': '#f5ce79' } as React.CSSProperties}
      onPointerMove={updateSpotlight}
    >
      <div className="post-spotlight" aria-hidden="true" />
      <div className="post-ribbon">
        <span className="post-tag">{t(...post.tag)}</span>
        <button
          type="button"
          className="post-bookmark"
          aria-label={t('Delete note', 'Eliminar nota')}
          onClick={onDelete}
        >
          <Trash2 size={16} />
        </button>
      </div>
      <header>
        <div className="post-author">
          <span className="composer-avatar composer-avatar-lg" aria-hidden="true">
            {t('Y', 'T')}
          </span>
          <span className="post-author-meta">
            <strong>
              {t('You', 'Tú')}
              <span className="you-pill">{t('Draft live', 'Local')}</span>
            </strong>
            <small>{t('Just now · Visible only to you', 'Ahora mismo · Solo visible para ti')}</small>
          </span>
        </div>
      </header>
      <div className="post-body">
        <p dir="auto">{post.text}</p>
      </div>
      <div className="post-actions">
        <button
          type="button"
          className="post-like"
          aria-pressed={post.liked}
          onClick={onToggleLike}
        >
          <Heart size={19} fill={post.liked ? 'currentColor' : 'none'} />
          <span>{post.likes + Number(post.liked)}</span>
        </button>
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded(open => !open)}>
          <MessageCircle size={18} />
          <span>{post.comments.length}</span>
        </button>
      </div>
      <div className={`post-thread-shell${expanded ? ' is-open' : ''}`} aria-hidden={!expanded}>
        <div className="post-thread" inert={!expanded}>
          <form onSubmit={submit}>
            <input
              value={draft}
              maxLength={280}
              onChange={event => setDraft(event.target.value)}
              placeholder={t('Add a follow-up note…', 'Añade una nota…')}
              aria-label={t('Add a follow-up note', 'Añade una nota')}
            />
            <button type="submit" disabled={!draft.trim()} aria-label={t('Post note', 'Publicar nota')}>
              <Send size={17} />
            </button>
          </form>
          {post.comments.length > 0 && (
            <ul className="thread-list thread-local">
              {post.comments.map(c => (
                <li key={c.id} className="comment-local">
                  <div>
                    <strong>
                      <span className="you-pill">{t('You', 'Tú')}</span>
                    </strong>
                    <p dir="auto">{c.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </article>
  )
}

function PostComposer({
  onPublish,
  onCancel,
}: {
  onPublish: (text: string, mood: (typeof composerMoods)[number]) => void
  onCancel: () => void
}) {
  const { t } = useSite()
  const [text, setText] = useState('')
  const [moodIdx, setMoodIdx] = useState(0)
  const areaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    areaRef.current?.focus()
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!text.trim()) return
    onPublish(text.trim(), composerMoods[moodIdx])
    setText('')
  }

  return (
    <form className="post-composer" onSubmit={submit} aria-label={t('Share a community note', 'Comparte una nota')}>
      <div className="composer-head">
        <span className="composer-avatar composer-avatar-lg" aria-hidden="true">
          {t('Y', 'T')}
        </span>
        <div>
          <strong>{t('Share a note', 'Comparte una nota')}</strong>
          <small>{t('Frontend demo · Clears on reload', 'Demo local · Se borra al recargar')}</small>
        </div>
        <button type="button" className="composer-close" onClick={onCancel} aria-label={t('Close composer', 'Cerrar')}>
          <X size={18} />
        </button>
      </div>
      <textarea
        ref={areaRef}
        rows={3}
        maxLength={280}
        value={text}
        onChange={event => setText(event.target.value)}
        placeholder={t(
          'Shout out a creator, request a song, or share your favorite moment…',
          'Menciona a un creador, pide una canción o comparte tu momento favorito…',
        )}
      />
      <div className="composer-footer">
        <div className="composer-moods" role="group" aria-label={t('Tag', 'Etiqueta')}>
          {composerMoods.map((mood, idx) => (
            <button
              key={mood.label[0]}
              type="button"
              aria-pressed={moodIdx === idx}
              onClick={() => setMoodIdx(idx)}
            >
              {t(...mood.label)}
            </button>
          ))}
        </div>
        <div className="composer-submit">
          <span>{280 - text.length}</span>
          <button type="submit" className="gold-btn" disabled={!text.trim()}>
            <Sparkles size={16} />
            {t('Post note', 'Publicar')}
          </button>
        </div>
      </div>
    </form>
  )
}

export default function Community() {
  const { t, show, following } = useSite()
  const nextCommentId = useRef(0)
  const nextPostId = useRef(0)
  const [filter, setFilter] = useState<FeedFilter>('all')
  const [activeCreator, setActiveCreator] = useState<number>(2)
  const [composerOpen, setComposerOpen] = useState(false)

  const [likedPosts, setLikedPosts] = useState<string[]>([])
  const [likedReplies, setLikedReplies] = useState<string[]>([])
  const [bookmarks, setBookmarks] = useState<string[]>([])
  const [pollVotes, setPollVotes] = useState<Record<string, number | null>>({})
  const [reactionMap, setReactionMap] = useState<Record<string, ReactionKey[]>>({})
  const [applauseMap, setApplauseMap] = useState<Record<string, number>>({})
  const [commentMap, setCommentMap] = useState<Record<string, LocalComment[]>>({})
  const [userPosts, setUserPosts] = useState<UserPost[]>([])

  const stats = useMemo(() => {
    const baseLikes = posts.reduce((s, p) => s + p.likes, 0)
    const baseReactions = posts.reduce(
      (s, p) => s + Object.values(p.reactions).reduce((a, b) => a + b, 0),
      0,
    )
    const baseComments = posts.reduce((s, p) => s + p.replies.length, 0)
    const extraReactions = Object.values(reactionMap).reduce((s, arr) => s + arr.length, 0)
    const extraComments = Object.values(commentMap).reduce((s, arr) => s + arr.length, 0)
    const extraApplause = Object.values(applauseMap).reduce((s, n) => s + n, 0)
    const userLikes = userPosts.reduce((s, p) => s + Number(p.liked), 0)
    const userComments = userPosts.reduce((s, p) => s + p.comments.length, 0)
    const voteCount = Object.values(pollVotes).filter(v => v !== null).length
    const baseVotes = posts.reduce(
      (s, p) => s + (p.poll ? p.poll.reduce((sum, opt) => sum + opt.votes, 0) : 0),
      0,
    )
    return {
      reactions: baseLikes + baseReactions + likedPosts.length + extraReactions + extraApplause + userLikes + likedReplies.length,
      conversations: baseComments + extraComments + userComments + baseVotes + voteCount,
      followingCount: following.length,
    }
  }, [likedPosts, likedReplies, reactionMap, commentMap, applauseMap, userPosts, pollVotes, following])

  const filteredPosts = useMemo(() => {
    if (filter === 'all') return posts
    if (filter === 'following') return posts.filter(post => following.includes(post.host))
    return posts.filter(post => post.category === filter)
  }, [filter, following])

  const visibleUserPosts = useMemo(() => {
    if (filter === 'all') return userPosts
    if (filter === 'following') return []
    return userPosts.filter(post => post.category === filter)
  }, [filter, userPosts])

  const filters: { id: FeedFilter; label: Localized; count: number }[] = [
    { id: 'all', label: ['All', 'Todo'], count: posts.length + userPosts.length },
    { id: 'poll', label: ['Polls', 'Votaciones'], count: posts.filter(p => p.category === 'poll').length + userPosts.filter(p => p.category === 'poll').length },
    { id: 'moment', label: ['Moments', 'Momentos'], count: posts.filter(p => p.category === 'moment').length + userPosts.filter(p => p.category === 'moment').length },
    { id: 'backstage', label: ['Backstage', 'Backstage'], count: posts.filter(p => p.category === 'backstage').length + userPosts.filter(p => p.category === 'backstage').length },
    { id: 'following', label: ['Following', 'Siguiendo'], count: posts.filter(p => following.includes(p.host)).length },
  ]

  const spotlightPerson = creators[activeCreator]
  const spotlightRoom = rooms.find(r => r.host === activeCreator)

  function toggleInList(list: string[], id: string) {
    return list.includes(id) ? list.filter(item => item !== id) : [...list, id]
  }

  function handleAddComment(postId: string, text: string, replyTo?: string) {
    const entry: LocalComment = { id: nextCommentId.current++, text, ...(replyTo ? { replyTo } : {}) }
    setCommentMap(current => ({ ...current, [postId]: [entry, ...(current[postId] ?? [])] }))
  }

  function handlePublishNote(text: string, mood: (typeof composerMoods)[number]) {
    const note: UserPost = {
      id: `local-${nextPostId.current++}`,
      category: mood.category,
      tag: mood.label,
      text,
      likes: 0,
      liked: false,
      comments: [],
    }
    setUserPosts(current => [note, ...current])
    setComposerOpen(false)
    setFilter('all')
  }

  return (
    <section id="community" className="community" aria-labelledby="community-title">
      <div className="shell band split">
        <div className="community-intro">
          <p className="eyebrow">{t('Community', 'Comunidad')}</p>
          <h2 id="community-title">
            {t('After the', 'Después del')} <em>{t('show', 'show')}</em>
          </h2>
          <p className="copy">
            {t(
              'Vote for Sunday’s encore, send cheers, leave a reply, or follow a creator you just discovered. Every interaction updates live right here.',
              'Vota por el bis del domingo, envía aplausos, responde o sigue a un creador que acabas de descubrir. Cada interacción se actualiza en vivo aquí mismo.',
            )}
          </p>

          <div className="community-pulse" aria-live="polite">
            <div>
              <strong>{stats.reactions}</strong>
              <span>{t('Reactions', 'Reacciones')}</span>
            </div>
            <div>
              <strong>{stats.conversations}</strong>
              <span>{t('Replies & votes', 'Respuestas y votos')}</span>
            </div>
            <div>
              <strong>{stats.followingCount}</strong>
              <span>{t('Following', 'Siguiendo')}</span>
            </div>
          </div>

          <div className="community-people" aria-label={t('Featured creators', 'Creadores destacados')}>
            {creators.map(({ name }, host) => {
              const followed = following.includes(host)
              const live = rooms.some(r => r.host === host)
              return (
                <button
                  key={name}
                  type="button"
                  className={activeCreator === host ? 'is-focused' : undefined}
                  style={{ '--accent': hostAccents[host] } as React.CSSProperties}
                  title={name}
                  aria-label={name}
                  aria-haspopup="dialog"
                  onMouseEnter={() => setActiveCreator(host)}
                  onFocus={() => setActiveCreator(host)}
                  onClick={() => show({ type: 'profile', data: host })}
                >
                  <Portrait host={host} />
                  {live && <i className="people-live" aria-hidden="true" />}
                  {followed && (
                    <span className="people-check" aria-hidden="true">
                      <Check size={10} />
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <div className="community-active-creator" style={{ '--accent': hostAccents[activeCreator] } as React.CSSProperties}>
            <div>
              <strong>
                {spotlightPerson.name}
                <BadgeCheck size={15} />
              </strong>
              <small>
                {spotlightPerson.genre} · {spotlightPerson.city}
                {spotlightRoom ? ` · ${spotlightRoom.name}` : ''}
              </small>
            </div>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => show({ type: 'profile', data: activeCreator })}
            >
              {t('Profile', 'Perfil')}
            </button>
          </div>

          <a className="community-explore" href="#creator-spotlight">
            {t('Explore creators', 'Ver creadores')} <ArrowRight size={18} />
          </a>
        </div>

        <div className="community-feed-wrap">
          <div className="community-toolbar">
            <div className="community-filters" role="tablist" aria-label={t('Filter posts', 'Filtrar publicaciones')}>
              {filters.map(({ id, label, count }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={filter === id}
                  onClick={() => setFilter(id)}
                >
                  {t(...label)}
                  <b>{count}</b>
                </button>
              ))}
            </div>
            <button
              type="button"
              className={`community-compose-btn${composerOpen ? ' is-open' : ''}`}
              aria-expanded={composerOpen}
              onClick={() => setComposerOpen(open => !open)}
            >
              <PenLine size={16} />
              <span>{t('Share note', 'Escribir nota')}</span>
            </button>
          </div>

          {composerOpen && (
            <PostComposer onPublish={handlePublishNote} onCancel={() => setComposerOpen(false)} />
          )}

          <div className="community-feed" key={filter}>
            {visibleUserPosts.map(post => (
              <UserPostCard
                key={post.id}
                post={post}
                onToggleLike={() =>
                  setUserPosts(curr =>
                    curr.map(item => (item.id === post.id ? { ...item, liked: !item.liked } : item)),
                  )
                }
                onDelete={() => setUserPosts(curr => curr.filter(item => item.id !== post.id))}
                onAddComment={text =>
                  setUserPosts(curr =>
                    curr.map(item =>
                      item.id === post.id
                        ? { ...item, comments: [{ id: nextCommentId.current++, text }, ...item.comments] }
                        : item,
                    ),
                  )
                }
              />
            ))}

            {filteredPosts.map((post, index) => (
              <PostCard
                key={post.id}
                post={post}
                index={index}
                liked={likedPosts.includes(post.id)}
                onToggleLike={() => setLikedPosts(curr => toggleInList(curr, post.id))}
                onForceLike={() =>
                  setLikedPosts(curr => (curr.includes(post.id) ? curr : [...curr, post.id]))
                }
                vote={pollVotes[post.id] ?? null}
                onVote={choice => setPollVotes(curr => ({ ...curr, [post.id]: choice }))}
                selectedReactions={reactionMap[post.id] ?? []}
                onToggleReaction={key =>
                  setReactionMap(curr => {
                    const existing = curr[post.id] ?? []
                    const updated = existing.includes(key)
                      ? existing.filter(item => item !== key)
                      : [...existing, key]
                    return { ...curr, [post.id]: updated }
                  })
                }
                bookmarked={bookmarks.includes(post.id)}
                onToggleBookmark={() => setBookmarks(curr => toggleInList(curr, post.id))}
                applause={applauseMap[post.id] ?? 0}
                onSendApplause={() =>
                  setApplauseMap(curr => ({ ...curr, [post.id]: (curr[post.id] ?? 0) + 1 }))
                }
                comments={commentMap[post.id] ?? []}
                onAddComment={(text, replyTo) => handleAddComment(post.id, text, replyTo)}
                onDeleteComment={commentId =>
                  setCommentMap(curr => ({
                    ...curr,
                    [post.id]: (curr[post.id] ?? []).filter(item => item.id !== commentId),
                  }))
                }
                likedReplies={likedReplies}
                onToggleReplyLike={replyId => setLikedReplies(curr => toggleInList(curr, replyId))}
              />
            ))}

            {filteredPosts.length === 0 && visibleUserPosts.length === 0 && (
              <div className="community-empty">
                <Users size={28} />
                <h3>{t('No followed posts yet', 'Aún no sigues a ningún creador')}</h3>
                <p>
                  {t(
                    'Follow any creator in the feed or creator spotlight to build your personal royal timeline.',
                    'Sigue a cualquier creador del muro o de la sección destacada para armar tu feed personal.',
                  )}
                </p>
                <button type="button" className="gold-btn" onClick={() => setFilter('all')}>
                  {t('Browse all posts', 'Ver todas las publicaciones')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
