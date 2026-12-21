// Badge showcase (DOM, decisions 0019, 0020, 0048): every badge, unearned ones with how to earn them, untouched ones as „?“.
import { BADGES, badgeProgress, keystrokeTotalText } from './rewards.js';

/** @param {HTMLElement} container @param {HTMLElement} total @param {import('./progress.js').Progress} progress */
export function renderBadges(container, total, progress) {
  total.textContent = keystrokeTotalText(progress.totalKeystrokes);
  container.replaceChildren(...BADGES.map((badge) => {
    const { current, target, earned: done, text: progressText } = badgeProgress(badge, progress);
    const card = document.createElement('div');
    card.dataset.badge = badge.id;
    if (!done && current === 0) {
      // Hidden until the first progress: only a big question mark (decision 0048).
      card.className = 'badge hidden-badge';
      const mark = document.createElement('div');
      mark.className = 'badge-mystery';
      mark.textContent = '?';
      card.append(mark);
      return card;
    }
    card.className = done ? 'badge earned' : 'badge';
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
    if (!done) {
      // Progress towards the badge (assumption 0045).
      const bar = document.createElement('div');
      bar.className = 'badge-bar';
      bar.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('div');
      fill.style.width = `${(100 * current) / target}%`;
      bar.append(fill);
      const count = document.createElement('div');
      count.className = 'badge-progress';
      count.textContent = progressText;
      card.append(bar, count);
    }
    return card;
  }));
}
