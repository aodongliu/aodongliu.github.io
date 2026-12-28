'use strict';

/**
 * One attempt of a meet report: video, weight, judges' lights, and the text written inside the tag.
 *
 *   {% attempt first-meet squat 1 160 RRW %}
 *   Markdown text (optional)
 *   {% endattempt %}
 *
 * Arguments: media folder, lift, attempt number, kilograms, three lights (W white, R red).
 * Two or more white lights make a good lift. Files: source/videos/<folder>/<lift>-<n>.mp4 and
 * the poster source/images/<folder>/<lift>-<n>.jpg.
 */
hexo.extend.tag.register('attempt', function (args, content) {
  const [folder, lift, number, kg, lights] = args;
  if (!/^[WR]{3}$/.test(lights || '') || !(Number(kg) > 0)) throw new Error(`attempt tag: expected "folder lift number kg WWR", got "${args.join(' ')}"`);
  const white = lights.split('W').length - 1, red = 3 - white;
  const call = white >= 2 ? 'Good lift' : 'No lift';
  const count = [white && `${white} white`, red && `${red} red`].filter(Boolean).join(', ');
  const name = `${lift}-${number}`;
  const dots = [...lights].map(l => `<i class="${l === 'W' ? 'is-white' : 'is-red'}"></i>`).join('');
  const text = content.trim() ? hexo.render.renderSync({ text: content.trim(), engine: 'markdown' }) : '';
  return `<div class="meet-lift"><video controls muted playsinline preload="none" width="720" height="900" poster="/optimized/w960/images/${folder}/${name}.webp" src="/videos/${folder}/${name}.mp4" aria-label="${lift} attempt ${number}, ${kg} kg, ${call.toLowerCase()}"></video>`
    + `<div class="meet-text"><div class="meet-result"><span class="meet-try">Attempt ${number}</span><strong>${kg} kg</strong> <span class="meet-lb">${Math.round(kg * 2.20462)} lb</span>`
    + `<span class="meet-call"><span class="meet-lights" role="img" aria-label="Judges' lights: ${count}">${dots}</span>${call}</span></div>${text}</div></div>`;
}, { ends: true });
