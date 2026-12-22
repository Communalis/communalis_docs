<script setup lang="ts">
import memberData from '../../equipe/membres.json'

type SocialPlatform = 'facebook' | 'linkedin' | 'instagram' | 'github' | 'x'

type SocialLink = {
  platform: SocialPlatform
  label: string
  url: string
}

type SocialAccounts = Record<SocialPlatform, string | null>

type Member = {
  name: string
  title?: string
  photo?: string | null
  photoPosition?: string
  socials: SocialAccounts
}

const members: Member[] = memberData

const platformNames: Record<SocialPlatform, string> = {
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  github: 'GitHub',
  x: 'X',
}

const socialPlatforms: SocialPlatform[] = [
  'facebook',
  'linkedin',
  'instagram',
  'github',
  'x',
]

function initials(name: string) {
  return name
    .replace(/['’.-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toLocaleUpperCase('fr')
}

function availableSocials(member: Member): SocialLink[] {
  return socialPlatforms.flatMap((platform) => {
    const url = member.socials[platform]
    return url ? [{ platform, label: platformNames[platform], url }] : []
  })
}
</script>

<template>
  <div class="team-directory">
    <header class="directory-summary">
      <span class="directory-kicker">Collectif Communalis</span>
      <p class="directory-count">
        <strong>{{ members.length }}</strong>
        <span>personnes · un projet commun</span>
      </p>
    </header>

    <div class="member-grid">
      <article
        v-for="(member, index) in members"
        :key="member.name"
        class="member-card"
        :style="{ '--card-index': index }"
      >
        <div class="portrait">
          <img
            v-if="member.photo"
            :src="member.photo"
            :alt="`Portrait de ${member.name}`"
            :style="{ objectPosition: member.photoPosition || 'center' }"
            loading="lazy"
            decoding="async"
          />
          <template v-else>
            <span class="portrait-initials" aria-hidden="true">{{ initials(member.name) }}</span>
            <span class="portrait-caption">Portrait à ajouter</span>
          </template>
        </div>
        <div class="member-info">
          <p v-if="member.title" class="member-title">{{ member.title }}</p>
          <h2>{{ member.name }}</h2>
          <nav v-if="availableSocials(member).length" class="social-links" :aria-label="`Réseaux de ${member.name}`">
            <a
              v-for="social in availableSocials(member)"
              :key="social.platform"
              :href="social.url"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="`${social.label} de ${member.name} (nouvel onglet)`"
              :title="social.label"
            >
              <svg v-if="social.platform === 'github'" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.76-1.31-3.76-1.31-.51-1.29-1.24-1.63-1.24-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 1.71 2.62 1.22 3.26.93.1-.72.39-1.22.71-1.5-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.06 1.15a10.7 10.7 0 0 1 5.57 0c2.13-1.45 3.06-1.15 3.06-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.29-2.61 5.23-5.1 5.51.4.35.76 1.03.76 2.08v3.08c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"
                />
              </svg>
              <svg v-else-if="social.platform === 'facebook'" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1V10H7.7v3h2.7v8h3.1Z"
                />
              </svg>
              <svg v-else-if="social.platform === 'instagram'" viewBox="0 0 24 24" aria-hidden="true">
                <rect
                  x="3"
                  y="3"
                  width="18"
                  height="18"
                  rx="5"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                />
                <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8" />
                <circle cx="17.5" cy="6.8" r="1.1" fill="currentColor" />
              </svg>
              <svg v-else-if="social.platform === 'linkedin'" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M5.2 3.4a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2ZM3.4 9h3.7v11.6H3.4V9Zm5.9 0h3.5v1.6h.1c.5-.9 1.7-1.9 3.5-1.9 3.7 0 4.4 2.4 4.4 5.4v6.5h-3.7v-5.8c0-1.4 0-3.2-2-3.2s-2.3 1.5-2.3 3.1v5.9H9.3V9Z"
                />
              </svg>
              <svg v-else-if="social.platform === 'x'" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M18.9 2h3.7l-8.1 9.3L24 22h-7.4l-5.8-7.1L4.6 22H.9l8.7-9.9L.7 2h7.6l5.2 6.5ZM17.6 20h2L6.5 3.9h-2Z"
                />
              </svg>
              <svg v-else viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="none"
                  stroke="currentColor"
                  stroke-linecap="square"
                  stroke-width="1.8"
                  d="M13 5h6v6M19 5l-8 8M18 13v5H5V6h5"
                />
              </svg>
            </a>
          </nav>
        </div>
      </article>
    </div>

    <p class="edit-hint">
      Les profils sont dans <code>docs/equipe/membres.json</code>. Les champs Facebook, LinkedIn,
      Instagram, GitHub et X sont présents pour chaque personne; gardez <code>null</code> si un
      lien n’a pas été fourni.
      Les portraits sont affichés en cercle; les photos carrées facilitent le cadrage.
      Placez les fichiers dans <code>docs/public/equipe/</code> et indiquez leur chemin sous
      <code>/equipe/</code>. Ajustez <code>photoPosition</code> si un visage est décentré.
    </p>
  </div>
</template>

<style scoped>
.team-directory {
  --team-ink: var(--vp-c-text-1);
  --team-muted: var(--vp-c-text-2);
  --team-surface: var(--vp-c-bg-elv);
  --team-placeholder: var(--vp-c-bg-soft);
  --team-border: var(--vp-c-border);
  --team-yellow: var(--c-yellow, #f2cc2f);
  --team-yellow-text: var(--c-ink, #15140f);
  color: var(--vp-c-text-1);
}

.directory-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin: 0 0 24px;
  padding: 0 0 16px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.directory-kicker,
.directory-count,
.member-title,
.portrait-caption,
.edit-hint {
  font-family: var(--vp-font-family-mono);
}

.directory-kicker,
.member-title {
  color: var(--team-ink);
  font-size: 11px;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}

.directory-kicker {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.directory-kicker::before {
  width: 28px;
  height: 3px;
  background: var(--team-yellow);
  content: '';
}

.directory-count {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 0;
  color: var(--team-muted);
  font-size: 12px;
}

.directory-count strong {
  padding: 5px 9px 3px;
  background: var(--team-yellow);
  color: var(--team-yellow-text);
  font-family: var(--f-heavy);
  font-size: 30px;
  font-weight: 400;
  line-height: 1;
}

.member-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: 20px;
}

.member-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--team-border);
  border-top: 3px solid var(--team-yellow);
  background: var(--team-surface);
  animation: member-enter 480ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
  animation-delay: calc(var(--card-index, 0) * 45ms);
  transition:
    border-color 180ms ease,
    box-shadow 180ms ease,
    transform 180ms ease;
}

.member-card:hover {
  border-color: var(--team-yellow);
  box-shadow: 0 10px 24px rgb(21 20 15 / 12%);
  transform: translateY(-4px);
}

.portrait {
  position: relative;
  display: grid;
  width: min(100%, 240px);
  flex: none;
  aspect-ratio: 1;
  margin: 16px auto 0;
  place-items: center;
  overflow: hidden;
  border-radius: 50%;
  background: var(--team-placeholder);
}

.portrait img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 350ms cubic-bezier(0.2, 0.7, 0.2, 1);
}

.member-card:hover .portrait img {
  transform: scale(1.035);
}

.portrait-initials {
  color: var(--team-muted);
  font-family: var(--f-heavy);
  font-size: clamp(48px, 8vw, 82px);
  line-height: 1;
}

.portrait-caption {
  position: absolute;
  bottom: 16px;
  left: 50%;
  padding: 4px 6px;
  background: var(--team-yellow);
  color: var(--team-yellow-text);
  font-size: 9px;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  transform: translateX(-50%);
  white-space: nowrap;
}

.member-info {
  display: flex;
  min-height: 150px;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  padding: 18px;
}

.member-title {
  margin: 0 0 10px;
  padding: 4px 7px 3px;
  background: var(--team-yellow);
  color: var(--team-yellow-text);
  font-size: 9px;
}

.member-info h2 {
  margin: 0;
  padding: 0;
  border: 0;
  font-size: clamp(17px, 1.4vw, 20px);
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.social-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: auto;
  padding-top: 16px;
}

.social-links a {
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  border: 1px solid var(--team-border);
  color: var(--team-ink);
  transition:
    color 150ms ease,
    background-color 150ms ease,
    border-color 150ms ease;
}

.social-links a:hover {
  background: var(--team-yellow);
  border-color: var(--team-yellow);
  color: var(--team-yellow-text);
}

.social-links a:focus-visible {
  outline: 3px solid var(--team-ink);
  outline-offset: 3px;
}

.social-links svg {
  width: 19px;
  height: 19px;
}

.edit-hint {
  margin-top: 24px;
  padding: 14px 16px;
  border: 1px solid var(--team-border);
  border-left: 4px solid var(--team-yellow);
  background: var(--vp-c-bg-alt);
  color: var(--team-muted);
  font-size: 12px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.edit-hint code {
  color: var(--vp-c-text-1);
}

@keyframes member-enter {
  from {
    opacity: 0;
    transform: translateY(14px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

:global(.VPDoc:has(.team-directory) .container) {
  max-width: 1600px;
}

:global(.VPDoc:has(.team-directory) .content) {
  max-width: none;
  min-width: 0;
  flex: 1 1 auto;
}

:global(.VPDoc:has(.team-directory) .content-container) {
  max-width: none !important;
}

@media (max-width: 560px) {
  .directory-summary {
    align-items: flex-start;
    flex-direction: column;
  }

  .member-grid {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
    gap: 14px;
  }

  .member-info {
    min-height: 116px;
    padding: 14px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .member-card {
    animation: none;
    transition: none;
  }

  .member-card:hover {
    transform: none;
  }

  .portrait img {
    transition: none;
  }

  .social-links a {
    transition: none;
  }
}
</style>
