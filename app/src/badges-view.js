// Badge showcase (DOM, decisions 0019, 0020): every badge, unearned ones with how to earn them.
import { BADGES, earnedBadgeIds, keystrokeTotalText } from './rewards.js';

/** @param {HTMLElement} container @param {HTMLElement} total @param {import('./progress.js').Progress} progress */
export function renderBadges(container, total, progress) {
  total.textContent = keystrokeTotalText(progress.totalKeystrokes);
  const earned = earnedBadgeIds(progress);
  container.replaceChildren(...BADGES.map((badge) => {
    const done = earned.includes(badge.id);
    const card = document.createElement('div');
    card.className = done ? 'badge earned' : 'badge';
    card.dataset.badge = badge.id;
    const icon = document.createElement('div');
    icon.className = 'badge-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = badge.icon;
    const name = document.createElement('div');
    name.className = 'badge-name';
    name.textContent = badge.name;
    const text = document.createElement('div');
    text.className = done ? 'badge-done' : 'badge-how';
    text.textContent = done ? '✓ Geschafft' : badge.howTo;
    card.append(icon, name, text);
    return card;
  }));
}
