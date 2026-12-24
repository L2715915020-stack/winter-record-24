// The music clock drives both the route and the illustrated record sleeve.
const stops = [
  [
    0,
    "京都",
    "KYOTO",
    "京都的风铃，轻轻起了个头。",
    "M4 39h36M12 38V22h4v16m12 0V22h4v16M4 7q18 5 36 0l-3 5q-15 4-30 0zM7 19h30v3H7zM12 14v5m20-5v5M20 14v5m4-5v5M9 35h10m6 0h10",
  ],
  [
    7,
    "大阪",
    "OSAKA",
    "霓虹落进河里，跟着节拍摇晃。",
    "M5 39h34M12 39V29h20v10M5 29q10-2 17-10 7 8 17 10zM10 22q8-3 12-9 4 6 12 9l-7 1m-10 0-7-1M12 15q7-3 10-10 3 7 10 10H12M22 3v3M17 33v2m5-2v2m5-2v2",
  ],
  [
    14,
    "北京",
    "BEIJING",
    "红墙边的雪，把世界调成静音。",
    "M3 39h38M6 36h32M10 33V23h24v10M15 24v9m5-9v9m5-9v9m5-9v9M5 23q12-3 17-8 6 5 17 8H5M9 17q9-3 13-7 4 4 13 7H9M13 11l9-6 9 6H13M22 2v3M7 33h30",
  ],
  [
    21,
    "香港",
    "HONG KONG",
    "海湾的灯火，是你的和声。",
    "M3 37q5 4 10 0t10 0 10 0 9 0M4 28q18 3 36-1l-6 7H11zM23 4v24M19 7Q7 12 7 25l12-2zM26 9q11 5 11 14l-11-1zM10 17l9-3m-11 7 11-3m7-3 8 3",
  ],
  [
    29,
    "深圳",
    "SHENZHEN",
    "海浪一遍遍唱起副歌。",
    "M3 32q5 4 10 0t10 0 10 0 8 0M5 38q5 4 10 0t10 0 10 0M8 27h28M12 27a10 10 0 0 1 20 0M22 5v7M7 11l5 5m25-5-5 5M3 20l5 2m33-2-5 2",
  ],
  [
    36,
    "内蒙",
    "INNER MONGOLIA",
    "草原很大，尽管放开嗓子。",
    "M3 36h38M5 22q4-8 14-10v-2h6v2q10 2 14 10l-1 2H6zM7 24v12m30-12v12M18 36V25h8v11M7 29h10m10 0h10M10 22l9-9m15 9-9-9M12 9V3l-6 2 6 2",
  ],
  [
    43,
    "云南",
    "YUNNAN",
    "山顶的云，慢慢飘来。",
    "M2 33 17 7l7 12 5-8 13 22H2M11 18l6-3 3 5 3-3m2 3 4 2 4-3M6 38h20m5 0h6M16 33l8-14M35 3v7m-3-3h6",
  ],
  [
    50,
    "深圳",
    "SHENZHEN",
    "又回到深圳，刚好赶上圣诞。",
    "M6 39h32M22 4l2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1zM17 16l-6 7h5l-8 7h6l-7 5h30l-7-5h6l-8-7h5l-6-7M20 35v4m4-4v4M5 11v6m-3-3h6m30 3v6m-3-3h6",
  ],
];
const view = document.getElementById("view");
const size = view.width,
  ctx = view.getContext("2d");
const plate = document.createElement("canvas");
plate.width = plate.height = size;
const ink = plate.getContext("2d");
for (const pen of [ctx, ink]) {
  pen.scale(size / 600, size / 600);
  pen.lineCap = "round";
  pen.lineJoin = "round";
}
const tau = 2 * Math.PI,
  { sin, cos } = Math;
let g = ink,
  seed = 1;
function rand() {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 4294967296;
}
function box(x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}
function dot(x, y, r, c, ry = r) {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, r, ry, 0, 0, tau);
  g.fill();
}
function shape(d, c, line, w = 2) {
  let p = new Path2D(d);
  if (c) {
    g.fillStyle = c;
    g.fill(p);
  }
  if (line) {
    g.strokeStyle = line;
    g.lineWidth = w;
    g.stroke(p);
  }
}
function group(x, y, s, f, angle = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(s, s);
  f();
  g.restore();
}
function grad(y, h, ...cs) {
  let l = g.createLinearGradient(0, y, 0, y + h);
  cs.forEach((c, i) => l.addColorStop(i / (cs.length - 1), c));
  return l;
}
const cream = "#ffedba",
  orange = "#f45129",
  gold = "#ffc359",
  dark = "#102f36",
  black = "#171d21";
function spark(x, y, r, color = cream) {
  group(x, y, r / 10, () =>
    shape("M0 -13 Q1 -1 10 0 Q1 1 0 13 Q-1 1 -10 0 Q-1 -1 0 -13", color),
  );
}
function roof(x, y, w, h, top, base) {
  group(x, y, w / 100, () => {
    box(-31, 0, 62, (h * 100) / w, base);
    for (let j = -25; j <= 25; j += 10)
      box(j - 2, 2, 5, ((h * 100) / w) * 0.68, j % 3 ? gold : orange);
    shape("M-50 0 Q-23 -1 -11 -13 L11 -13 Q23 -1 50 0 L41 5H-41Z", top);
    shape("M-49 0 Q0 5 49 0", null, cream, 1.6);
  });
}
function pagoda(x, y, s, levels) {
  group(x, y, s, () => {
    box(-3, -72, 6, 80, dark);
    for (let i = 0; i < 7; i++) dot(0, -20 - i * 6, 10 - i, dark, 2);
    for (let i = levels - 1; i >= 0; i--)
      roof(0, i * 42, 115 + i * 17, 53, dark, "#a73625");
  });
}
function city(near, sz = false, osaka = false) {
  for (let i = 0; i < 30; i++) {
    const x = rand() * 620 - 20,
      w = 18 + rand() * 37,
      y = 415 - rand() * (near ? 123 : 166),
      c = near ? "#132c40" : "#43536a";
    box(x, y, w, 430 - y, c);
    box(x + 6, y - 6, w * 0.5, 9, c);
    for (let a = x + 5; a < x + w - 4; a += 9)
      for (let b = y + 6; b < 410; b += 11)
        if (rand() > 0.51) box(a, b, 5, 4, rand() > 0.5 ? gold : "#dd7a52");
  }
  if (!near || osaka) return;
  if (sz) {
    shape("M360 416L381 200L401 142L421 200L442 416Z", "#173445");
    shape("M401 142V417M382 202L392 409M421 202L410 410", null, "#ffd677", 3);
    shape("M465 410Q492 244 522 233L548 410Z", "#234359");
    shape("M486 406L522 233 530 410", null, cream, 2);
  } else {
    box(348, 192, 58, 226, "#13293f");
    box(346, 179, 4, 90, cream);
    box(365, 154, 3, 46, cream);
    shape(
      "M348 191L406 244 348 301 406 358 348 415M406 244V415M348 191V415M348 301L406 244M348 301L406 358",
      null,
      "#fdbb7d",
      4,
    );
    shape("M473 418V208Q493 166 513 208V418Z", "#163445");
    for (let i = 0; i < 20; i++) box(476, 211 + i * 10, 34, 3, gold);
  }
}
function sea(y, c1, c2) {
  box(0, y, 600, 600 - y, grad(y, 160, c1, c2));
  for (let k = 0; k < 220; k++) {
    let x = rand() * 600;
    box(
      x,
      y + rand() * 150,
      4 + rand() * 45,
      1 + rand() * 2,
      rand() < 0.4 ? "#ffd18977" : "#bbede84a",
    );
  }
}
function pine(x, y, s, color) {
  group(x, y, s, () => {
    box(-3, -30, 6, 37, color);
    shape(
      "M0 -120L-18 -78L-10 -81L-28 -52L-15 -56L-38 -16L0 -22L38 -16L15 -56L28 -52L10 -81L18 -78Z",
      color,
    );
  });
}
function flower(x, y, s, c, n = 5) {
  group(
    x,
    y,
    s,
    () => {
      for (let i = 0; i < n; i++) {
        g.rotate(tau / n);
        dot(0, -6, 4, c, 6);
      }
      dot(0, 0, 3, gold);
    },
    x,
  );
}
function base(i) {
  g = ink;
  seed = 12345 + i;
  const skies = [
    ["#113c50", "#2d7880", "#ffa05d"],
    ["#1b2554", "#6e436c", "#fb8562"],
    ["#1d4158", "#6297ab", "#f4d8b4"],
    ["#111c42", "#314571", "#de695e"],
    ["#046579", "#71bbbd", "#ffbf75"],
    ["#132e53", "#457e92", "#f6a864"],
    ["#104367", "#60b4bd", "#ffcf8c"],
    ["#0b1e3a", "#214963", "#ce6350"],
  ];
  box(0, 0, 600, 600, grad(0, 400, ...skies[i]));
  let mx = [328, 436, 186, 476, 409, 452, 429, 191][i],
    my = [192, 121, 211, 103, 206, 140, 142, 204][i];
  dot(mx, my, 68, "#ffeca622");
  dot(mx, my, 57, "#ffeca622");
  dot(mx, my, 48, i === 4 || i === 6 ? "#ffcb67" : cream);
  for (let j = 0; j < 70; j++) {
    let x = rand() * 610,
      y = rand() * 300;
    if ((x < 325 && y < 155) || Math.hypot(x - mx, y - my) < 50) continue;
    dot(x, y, rand() * 1.8 + 0.4, cream);
  }
  for (let n = 0; n < 9; n++) {
    let x = rand() * 650,
      y = 150 + rand() * 177;
    dot(x, y, 50 + rand() * 110, "#ffefbe38", rand() * 5 + 1);
  }
  if (i === 0) {
    shape("M0 312L121 220L186 272L265 246L463 344L600 224V500H0Z", "#35636a");
    shape("M0 384 Q240 268 600 338V590H0Z", "#254850");
    pagoda(439, 153, 1.15, 5);
    for (let j = 0; j < 5; j++)
      roof(45 + j * 125, 390 + (j % 2) * 34, 176, 122, dark, "#ae452a");
    shape(
      "M0 420 Q34 223 5 100 M13 275Q80 187 198 222 M19 320Q79 264 133 292",
      null,
      "#342730",
      15,
    );
    for (let j = 0; j < 135; j++) {
      const x = rand() * 210,
        y = 170 + rand() * 130;
      if (x > 150 && y > 255) continue;
      flower(
        x,
        y,
        rand() * 0.9 + 0.38,
        ["#ec5e50", "#ffb3a0", "#fff0cb", "#f38478"][j % 4],
      );
    }
    shape("M0 483Q298 457 600 482V600H0Z", "#633930");
    for (let j = 0; j < 8; j++)
      box(j * 80 - 10, 489 + j * 16, 110, 4, "#da794c");
  } else if (i === 1) {
    city(false);
    city(true, false, true);
    group(425, 215, 0.88, () => {
      shape("M-72 126H72L112 214H-112Z", "#263345");
      for (let k = 3; k >= 0; k--) {
        const w = 45 + 17 * k,
          y = k * 39;
        box(-w * 0.76, y, 1.52 * w, 39, "#f5ddab");
        for (let n = -2; n < 3; n++)
          box(n * w * 0.26 - 4, y + 10, 8, 15, "#233036");
        group(0, y, w / 100, () => {
          shape(
            "M-100 0 Q-61 4 -43 -29 H43 Q61 4 100 0 L85 8H-85Z",
            "#154844",
            gold,
            2,
          );
          shape("M-46 5L0 -30 46 5Z", cream);
          shape("M-16 4L0 -9 16 4Z", dark);
        });
      }
    });
    sea(420, "#402358", "#131c3d");
    box(0, 332, 72, 88, "#de4937");
    box(527, 228, 73, 192, "#0f373b");
    for (let j = 0; j < 6; j++) {
      box(550, 245 + j * 25, 33, 12, j % 2 ? cream : orange);
      box(6, 341 + j * 11, 58, 3, gold);
    }
    shape("M-10 416 Q284 370 610 416L610 452Q271 409 -10 452Z", "#242538");
    shape("M-10 416 Q284 370 610 416", null, gold, 7);
    for (let j = 0; j < 21; j++)
      dot(j * 30, 411 - 24 * sin((j * Math.PI) / 20), 4, cream);
  } else if (i === 2) {
    for (let j = 0; j < 22; j++) pine(j * 32, 438, rand() + 0.8, "#315060");
    box(0, 421, 600, 150, "#ae3024");
    box(0, 415, 600, 11, cream);
    group(375, 166, 1, () => {
      dot(0, -30, 9, gold);
      box(-3, -30, 6, 21, gold);
      for (let k = 2; k >= 0; k--) {
        const w = 94 + 38 * k,
          y = k * 61;
        box(-w * 0.72, y, w * 1.44, 65, "#a63726");
        for (let j = -3; j <= 3; j++)
          box(j * w * 0.183 - 7, y + 11, 14, 40, "#ffb44b");
        group(0, y, w / 100, () => {
          shape("M-100 9Q-40 -1 0 -26 Q40 -1 100 9 Q0 32 -100 9Z", "#12465c");
          shape("M-100 9Q0 32 100 9", null, cream, 5);
          shape("M-91 15Q0 35 91 15", null, gold, 2);
        });
      }
      for (let k = 0; k < 3; k++) {
        box(
          -142 - k * 16,
          185 + 25 * k,
          284 + k * 32,
          25,
          k % 2 ? "#dbceb8" : "#fff2d3",
        );
        box(-142 - k * 16, 204 + 25 * k, 284 + k * 32, 6, "#aa9b92");
      }
    });
    shape("M0 496Q159 462 350 485T600 456V600H0Z", "#f7e5c8");
  } else if (i === 3 || i === 7) {
    shape(
      "M0 330L94 226L170 249L289 188L392 238L555 224L600 190V420H0Z",
      "#43536a",
    );
    city(false);
    city(true, i === 7);
    sea(413, "#16425d", "#0c253a");
  } else if (i === 4) {
    shape("M0 334L68 286L118 318L178 262L264 345H0Z", "#428691");
    shape("M455 338L525 282L564 264L611 207V343Z", "#357881");
    sea(333, "#208994", "#144d62");
    for (let k = 0; k < 75; k++)
      box(
        406 + (rand() - 0.5) * (90 + k * 2),
        336 + rand() * 158,
        rand() * 66 + 3,
        2,
        gold,
      );
    shape("M0 507 Q248 435 594 549V600H0Z", "#f5b66d");
  } else if (i === 5) {
    shape("M0 352L164 271L281 320L458 239L600 298V514H0Z", "#306568");
    shape("M0 344Q360 313 600 405V600H0Z", "#d7a34d");
    shape("M0 449Q379 325 600 354V600H0Z", "#879052");
    group(385, 350, 1, () => {
      box(-23, -25, 46, 26, "#ae432b");
      shape("M-122 44Q-84 3 -20 -12L20 -12Q84 3 122 44V126H-122Z", "#ffedc9");
      box(-122, 44, 244, 12, "#195976");
      box(-122, 105, 244, 9, "#195976");
      box(-24, 53, 48, 73, "#c4442b");
      box(-14, 63, 28, 63, "#56292c");
      box(-10, 67, 20, 44, gold);
      for (let j = -3; j <= 3; j++)
        shape("M" + j * 28 + " 40L" + j * 5 + " -9", null, "#cc995f", 3);
    });
    shape("M0 520Q416 425 600 462V600H0Z", "#456c4b");
  } else if (i === 6) {
    shape(
      "M0 331L114 189L171 233L220 177L268 208L332 113L388 196L450 228L514 183L600 261V430H0Z",
      "#36637c",
    );
    shape(
      "M43 274L114 189L171 233L220 177L268 208L332 113L388 196L450 228L514 183L581 247L521 225L486 252L493 220L425 276L372 205L386 275L328 170L318 212L300 195L240 274L253 228L223 214L155 291L120 220Z",
      "#fcf0d4",
    );
    shape("M0 274L104 352L271 307L409 352L600 268V494H0Z", "#155b65");
    sea(365, "#64c4bf", "#196579");
    for (let j = 0; j < 7; j++)
      pine(24 * j + 455, 470, rand() * 0.8 + 0.8, "#133e39");
  }
  // Hand-set destination and folio number on each sleeve.
  g.fillStyle = cream;
  g.font = "600 70px title, serif";
  g.fillText(stops[i][1], 35, 99);
  g.font = "bold 18px Georgia, serif";
  g.letterSpacing = "3px";
  g.fillText(stops[i][2], 40, 137);
  g.letterSpacing = "0px";
}
function cat(x, y, t) {
  group(x, y, 1, () => {
    shape(
      "M15 -11Q45 -1 65 -6T" +
        (100 + 5 * cos(3 * t)) +
        " " +
        (-22 + 9 * sin(3 * t)),
      null,
      black,
      13,
    );
    shape(
      "M-34 0 Q-53 -13 -25 -68 L-31 -78 Q-46 -88 -38 -130 L-15 -113 Q-5 -116 12 -114 L34 -134 Q46 -95 30 -80 L21 -70 Q51 -22 32 -1Z",
      black,
    );
    shape("M-32 -78Q2 -66 29 -80L32 -65Q0 -51 -33 -64Z", orange);
    shape("M-29 -73Q0 -62 29 -74", null, gold, 3);
    shape(
      "M-21 -74Q-36 -74 -62 " +
        (-60 + sin(3 * t) * 6) +
        "T-109 " +
        (-73 + sin(3 * t - 1) * 8) +
        "l7 20q30 19 53 4L-22 -60Z",
      orange,
    );
    shape(
      "M-38 -90l-15 -2M-38 -86l-14 3M34 -90l17 -4M33 -84l16 3",
      null,
      cream,
      2,
    );
  });
}
function lantern(x, y, t) {
  group(
    x,
    y,
    1,
    () => {
      box(-1, 0, 2, 84, black);
      box(-14, 75, 28, 87, black);
      dot(0, 118, 35, "#ff5328", 39);
      dot(0, 118, 24, "#ff9740", 39);
      dot(0, 118, 11, "#ffcf61", 39);
      box(-3, 162, 6, 25, orange);
    },
    0.12 * sin(t * 1.8 + x),
  );
}
function wheel(t) {
  group(202, 266, 1, () => {
    shape("M-62 124L0 0L63 124", null, cream, 7);
    group(
      0,
      0,
      1,
      () => {
        for (let r of [68, 106, 112]) {
          g.beginPath();
          g.arc(0, 0, r, 0, tau);
          g.strokeStyle = gold;
          g.lineWidth = 4;
          g.stroke();
        }
        for (let j = 0; j < 18; j++) {
          g.rotate(tau / 18);
          box(-1, 0, 2, 110, cream);
          dot(0, 110, 10, j % 2 ? orange : cream);
          dot(0, 110, 5, gold);
        }
        dot(0, 0, 19, orange);
        spark(0, 0, 12);
      },
      0.15 * t,
    );
  });
}
function boat(x, y, t, junk) {
  group(
    x,
    y,
    junk ? 1 : 0.72,
    () => {
      shape("M-85 -21Q0 -9 89 -28L64 0H-63Z", dark);
      box(-60, -10, 120, 4, gold);
      box(-5, -135, 5, 119, black);
      if (!junk) {
        shape("M-10 -135L-74 -30H-10ZM3 -116L58 -34H3Z", cream);
        return;
      }
      for (let k = 0; k < 2; k++)
        group(k ? 59 : -6, k ? -28 : -26, k ? 0.68 : 1, () => {
          shape("M0 0H-67Q-82 -72 0 -121Z", orange);
          for (let j = 1; j < 6; j++)
            shape(
              "M0 " + -j * 18 + "l" + (-71 + 2 * j * j) + " 9",
              null,
              "#8d3128",
              3,
            );
        });
    },
    0.036 * sin(t * 2),
  );
}
function firework(x, y, r, t, color) {
  const u = (t % 3) / 3;
  if (u > 0.79) return;
  g.save();
  g.globalAlpha = Math.min(1, (0.79 - u) * 2.8);
  for (let k = 0; k < 26; k++) {
    const a = (k * tau) / 26,
      d = r * (1 - (1 - u) ** 4) * (k % 2 ? 0.74 : 1);
    const x1 = x + d * cos(a),
      y1 = y + d * sin(a) + u * u * 102;
    shape(
      "M" + x1 + " " + y1 + "l" + -cos(a) * 13 + " " + (-sin(a) * 13 - u * 29),
      null,
      color,
      2.2,
    );
    dot(x1, y1, 3, cream);
  }
  g.restore();
}
function picture(i, t) {
  g = ctx;
  g.drawImage(plate, 0, 0, 600, 600);
  seed = 780;
  for (let j = 0; j < 10; j++) {
    const x = rand() * 600,
      y = rand() * 246;
    if (y < 16 || (x < 304 && y < 165)) continue;
    spark(x, y, 6 + sin(2 * t + j) * 5);
  }
  if ([1, 3, 4, 6, 7].includes(i))
    for (let k = 0; k < 38; k++) {
      const x = rand() * 612,
        y = (i === 4 ? 342 : 438) + rand() * 84;
      box(
        x + sin(t + k) * 12,
        y + sin(t + k) * 2,
        12 + sin(t * 2 + k) * 10,
        2,
        "#ffecb7bf",
      );
    }
  switch (i) {
    case 0:
      lantern(75, 245, t);
      lantern(173, 217, t);
      break;
    case 1:
      wheel(t);
      break;
    case 2:
      group(495, 0, 0.88, () => lantern(0, -12, t), 0.02);
      group(564, 0, 0.82, () => lantern(0, 32, t + 0.6), -0.04);
      break;
    case 3:
      boat(320 + 22 * t, 491 + sin(2 * t) * 4, t, true);
      break;
    case 4:
      boat(345 - 21 * t, 422 + sin(2 * t) * 5, t, false);
      for (let k = 0; k < 4; k++)
        group(
          90 + k * 57 + 27 * t,
          201 + cos(k * 2 + t) * 16,
          1 - 0.1 * k,
          () =>
            shape(
              "M-25 " +
                (-12 + sin(5 * t + k) * 12) +
                " Q-9 -9 0 0 Q8 -10 25 " +
                (-14 + sin(5 * t + k) * 12),
              null,
              cream,
              4,
            ),
        );
      break;
    case 5:
      for (let z = 0; z < 2; z++) {
        let f = (t * 1.1 + z * 2.5) % 5;
        if (f < 1.3)
          group(550 - f * 284, 12 + f * 150, 1, () => {
            shape("M0 0L140 -74", null, "#ffefb47a", 3);
            spark(0, 0, 11);
          });
      }
      break;
    case 6:
      boat(338 + 14 * t, 439 + sin(2 * t) * 3, t, false);
      break;
    case 7:
      firework(335, 101, 96, t, gold);
      firework(520, 181, 92, t + 1.23, "#ff8666");
      firework(142, 244, 79, t + 2, cream);
      break;
  }
  if (i === 0 || i === 2 || i === 7)
    for (let k = 0; k < 56; k++) {
      const x = rand() * 660 - 30 + 28 * sin(t + k),
        y = ((rand() * 660 + t * (29 + rand() * 41)) % 660) - 30;
      if (x < 260 && y < 155) continue;
      if (i === 0) group(x, y, 1, () => dot(0, 0, 6, "#ffb3a0", 3), t + k);
      else dot(x, y, 1 + rand() * 2.8, "#fff4d7cb");
    }
  shape(
    "M0 532Q138 498 350 538T600 504V600H0Z",
    i === 2 ? "#e5d3b8" : i === 5 ? "#29514a" : dark,
  );
  if (i === 7) {
    pine(433, 570, 2.2, "#082a2e");
    for (let k = 0; k < 44; k++) {
      let h = rand() * 188;
      dot(
        433 + (rand() - 0.5) * (28 + 0.59 * h),
        331 + h,
        3.8 + 2 * cos(3 * t + k),
        k % 2 ? gold : orange,
      );
    }
    spark(433, 303, 19 + sin(3 * t) * 3, gold);
  }
  cat(i === 4 ? 433 : 170, 535, t);
  if (i === 6 || i === 5 || i === 0) {
    for (let n = 0; n < 85; n++) {
      const x = rand() * 620,
        y = 630 - rand() * (x > 330 ? 147 : x > 95 && x < 230 ? 42 : 74);
      group(
        x,
        y,
        1,
        () => {
          shape("M0 0Q10 -35 5 -68", null, "#63814a", 3);
          if (i !== 5)
            flower(
              5,
              -63,
              rand() * 1.25 + 0.55,
              [cream, orange, "#f29772", gold][n % 4],
              7,
            );
          else dot(5, -68, 3, gold, 14);
        },
        sin(t * 2 + x) * 0.12 + 0.19,
      );
    }
  }
  if (i === 2) shape("M0 558Q265 526 600 550V600H0Z", cream);
}
