const $ = (id) => document.getElementById(id);
const song = $("song"),
  seek = $("seek"),
  wish = $("wish"),
  initial = wish.textContent;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const bars = levels.map((h) => {
  const i = document.createElement("i");
  i.style.height = h + "%";
  document.querySelector(".bars").append(i);
  return i;
});
const route = stops.map(([start, name, alias, subtitle, path], i) => {
  const b = document.createElement("button");
  b.className = "stop";
  b.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 44 44"><path d="' +
    path +
    '"/></svg>' +
    name;
  const label =
    "第 " +
    (i + 1) +
    " 站 · " +
    name +
    (i === 4 ? "晨光" : i === 7 ? "圣诞夜" : "");
  b.setAttribute("aria-label", "播放" + label);
  b.title = label;
  b.onclick = () => {
    jump(start + 0.05);
    play();
  };
  $("route").append(b);
  return b;
});
const paper = document.createElement("canvas");
paper.width = paper.height = 160;
const pt = paper.getContext("2d"),
  grain = pt.createImageData(160, 160);
for (let n = 0; n < grain.data.length; n += 4) {
  const tone = Math.random() * 255;
  grain.data.set([tone, tone, tone, 255], n);
}
pt.putImageData(grain, 0, 0);
document.body.style.setProperty("--paper", "url(" + paper.toDataURL() + ")");
function play() {
  song.play().catch((e) => {
    if (e.name !== "AbortError") wish.textContent = "请再点一次播放";
  });
}
function toggle() {
  if (song.paused) {
    play();
  } else song.pause();
}
function jump(t) {
  song.currentTime = Math.max(0, Math.min(t, 60));
  sync(song.currentTime, true);
}
$("album").onclick = $("play").onclick = toggle;
song.onplay = song.onpause = () => {
  document.body.classList.toggle("playing", !song.paused);
  for (const id of ["play", "album"])
    $(id).setAttribute("aria-label", song.paused ? "播放" : "暂停");
  sync(song.currentTime, true);
  schedule();
};
$("repeat").onclick = () => {
  $("repeat").setAttribute("aria-pressed", (song.loop = !song.loop));
};
$("forward").onclick = () => jump(song.currentTime + 10);
$("rewind").onclick = () => jump(song.currentTime - 10);
seek.oninput = () => jump(+seek.value);
let last = 0,
  current = -1,
  prevBar = -1,
  changedAt = 0,
  oldScene = null;
function sync(t, force = false) {
  const pos = stops.reduce((a, d, n) => (t >= d[0] ? n : a), -1);
  const next = (t === 0 && song.paused) || t >= 58.6 ? -1 : pos;
  if (current !== next) {
    const prev = current;
    current = next;
    document.body.classList.toggle("travel", next >= 0);
    route.forEach((b, i) =>
      b.setAttribute("aria-current", i === next ? "true" : "false"),
    );
    oldScene = null;
    if (next >= 0) {
      if (prev !== -1 && !reduced && !song.paused) {
        oldScene = document.createElement("canvas");
        oldScene.width = oldScene.height = size;
        oldScene.getContext("2d").drawImage(view, 0, 0);
        changedAt = performance.now();
      }
      base(next);
    }
  }
  if (current >= 0) {
    picture(current, reduced ? 0 : t - stops[current][0]);
    if (oldScene) {
      const p = Math.min(1, (performance.now() - changedAt) / 740);
      if (p === 1 || song.paused) oldScene = null;
      else {
        const edge = 680 * (1 - p * p * (3 - 2 * p));
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(edge, 0);
        ctx.lineTo(edge - 80, 600);
        ctx.lineTo(0, 600);
        ctx.clip();
        ctx.drawImage(oldScene, 0, 0, 600, 600);
        ctx.translate(edge, 0);
        ctx.transform(1, 0, -80 / 600, 1, 0, 0);
        const glow = ctx.createLinearGradient(-46, 0, 0, 0);
        glow.addColorStop(0, "#fff5cf00");
        glow.addColorStop(1, "#ffedc6aa");
        ctx.fillStyle = glow;
        ctx.fillRect(-46, 0, 46, 600);
        ctx.restore();
      }
    }
  }
  const s =
    t >= 24 && t < 28.6
      ? "第 24 秒，送你 24 颗星星。"
      : current < 0
        ? initial
        : stops[current][3];
  if (wish.textContent !== s) {
    wish.textContent = s;
    if (!reduced)
      wish.animate(
        [
          { opacity: 0.05, transform: "translateY(6px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 490 },
      );
  }
  if (t >= 24 && t < 25.1 && last < 24 && !reduced) burst();
  const idx = Math.floor(t * 20),
    strength = (energy[idx] || 0) / 100;
  if (!reduced && !song.paused)
    $("play").style.setProperty("--beat", 1 + strength * 0.13);
  const bar = Math.floor((t / 60) * bars.length);
  if (force || prevBar !== bar) {
    bars.forEach((b, i) => b.classList.toggle("on", i <= bar));
    prevBar = bar;
  }
  if (!reduced)
    for (let i = 0; i < bars.length; i++) {
      const d = Math.abs(i - bar);
      if (d <= 6 || bars[i].style.transform)
        bars[i].style.transform =
          d > 6 || song.paused
            ? ""
            : "scaleY(" + (1 + strength * 0.58 * (1 - d / 7)) + ")";
    }
  const end = stops[pos + 1]?.[0] || 60;
  const progress = Math.min(
    1,
    (pos + (t - stops[pos][0]) / (end - stops[pos][0])) / 7,
  );
  $("gold").style.width = progress * 100 + "%";
  seek.value = t;
  const clock =
    t >= 59.96 ? "1:00" : "0:" + String(Math.floor(t)).padStart(2, "0");
  if ($("time").textContent !== clock) $("time").textContent = clock;
  last = t;
}
document.fonts.ready.then(() => {
  if (current >= 0) {
    base(current);
    sync(song.currentTime);
  }
});
song.onseeked = song.onended = () => sync(song.currentTime, true);
const sky = document.querySelector(".sky");
function star(x, y, size, type = "twinkle") {
  sky.insertAdjacentHTML(
    "beforeend",
    '<svg style="left:' +
      x +
      "%;top:" +
      y +
      "%;width:" +
      size +
      "px;height:" +
      size +
      "px;animation-delay:-" +
      (x % 5) +
      's"><use href="#' +
      type +
      '"/></svg>',
  );
  return sky.lastChild;
}
[
  [6, 25, 27],
  [13, 14, 11],
  [53, 14, 26],
  [89, 16, 15],
  [94, 37, 29],
  [5, 71, 17],
  [42, 73, 20],
  [91, 72, 23],
  [75, 79, 12],
  [20, 75, 13],
  [58, 64, 12],
].forEach((p, i) => star(...p, i % 2 ? "shine" : "twinkle"));
function burst() {
  for (let i = 0; i < 24; i++) {
    const s = star(0, 0, 18 + Math.random() * 21);
    const a = (tau * i) / 24;
    document.querySelector(".scene").append(s);
    s.style.cssText +=
      ";position:absolute;left:50%;top:45%;color:#ffe9a6;pointer-events:none;filter:drop-shadow(0 0 5px #ffae29)";
    const dx = cos(a) * (36 + Math.random() * 11),
      dy = sin(a) * (27 + Math.random() * 14);
    s.animate(
      [
        { opacity: 0, transform: "scale(0)" },
        {
          opacity: 1,
          offset: 0.45,
          transform: "translate(" + dx + "vw," + dy + "svh) scale(1)",
        },
        {
          opacity: 0,
          transform:
            "translate(" +
            dx * 1.13 +
            "vw," +
            (dy + 10) +
            "svh) rotate(135deg) scale(.4)",
        },
      ],
      {
        duration: 3150,
        delay: (i % 4) * 115,
        easing: "ease-out",
        fill: "both",
      },
    ).onfinish = () => s.remove();
  }
}
const c = $("flakes"),
  snowPen = c.getContext("2d");
let snow = !reduced;
const dots = Array.from({ length: 105 }, () => [
  Math.random(),
  Math.random(),
  Math.random() * 1.6 + 0.35,
]);
function resize() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  c.width = c.offsetWidth * ratio;
  c.height = c.offsetHeight * ratio;
  snowPen.scale(ratio, ratio);
}
resize();
window.addEventListener("resize", resize);
function draw(dt, now) {
  const w = c.clientWidth,
    h = c.clientHeight;
  snowPen.clearRect(0, 0, w, h);
  for (const d of dots.slice(0, w > 700 ? 105 : 57)) {
    d[1] = (d[1] + dt * d[2] * 0.000022) % 1;
    snowPen.fillStyle = "rgba(255,245,221," + (0.13 + 0.21 * d[2]) + ")";
    snowPen.beginPath();
    snowPen.arc(
      d[0] * w + Math.sin(d[1] * 8 + now / 2700) * 12,
      d[1] * h,
      d[2],
      0,
      tau,
    );
    snowPen.fill();
  }
}
let pending = false,
  previous = 0;
function schedule() {
  if (!pending && (snow || !song.paused)) {
    pending = true;
    requestAnimationFrame(frame);
  }
}
function frame(now) {
  pending = false;
  if (now - previous >= 32) {
    if (!song.paused) sync(song.currentTime);
    if (snow) draw(Math.min(65, now - previous), now);
    previous = now;
  }
  schedule();
}
$("snow").setAttribute("aria-pressed", snow);
$("snow").onclick = () => {
  $("snow").setAttribute("aria-pressed", (snow = !snow));
  if (snow) schedule();
  else snowPen.clearRect(0, 0, c.width, c.height);
};
sync(0, true);
schedule();
