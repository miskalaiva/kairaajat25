<template>
  <!-- Kaira kartalla: jokainen paikka on linkki omaan peliinsä -->
  <nav class="map" aria-label="Valitse peli kartalta">
    <svg
      v-for="m in maps"
      :key="m.id"
      :class="['land', m.id]"
      :viewBox="`0 0 ${m.w} ${m.h}`"
      aria-hidden="true"
    >
      <defs>
        <linearGradient :id="`${m.id}-sky`" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#0b1424" />
          <stop offset=".6" stop-color="#2b3854" />
          <stop offset="1" stop-color="#a8665c" />
        </linearGradient>
        <linearGradient :id="`${m.id}-snow`" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#8f8a9b" />
          <stop offset=".35" stop-color="#667a82" />
          <stop offset="1" stop-color="#33434b" />
        </linearGradient>
        <g :id="`${m.id}-tree`">
          <path d="M-2 0h4v-8h-4z" fill="#2a1c12" />
          <path d="M0-52 15-5H-15z" fill="#14272b" />
          <path
            d="M0-52 9-30H-9zM-11-16 0-37l11 21zM-14-5 0-24 14-5z"
            fill="#1c3438"
          />
          <path
            d="M0-52-7-34l7 3 6-2zM-10-18-3-32l4 12zM-13-6-5-20l5 12zM9-17 4-28l-1 9z"
            fill="#a9bdc1"
            opacity=".75"
          />
        </g>
      </defs>
      <rect :width="m.w" :height="m.h" :fill="`url(#${m.id}-sky)`" />
      <circle
        v-for="(s, i) in m.stars"
        :key="`s${i}`"
        :cx="s.x"
        :cy="s.y"
        :r="s.r"
        fill="#fff"
        :opacity="s.o"
      />
      <path :d="m.fell" fill="#3d4a63" />
      <path :d="m.ground" :fill="`url(#${m.id}-snow)`" />
      <path :d="m.path" class="trail-edge" />
      <path :d="m.path" class="trail" />
      <use
        v-for="(t, i) in m.trees"
        :key="`t${i}`"
        :href="`#${m.id}-tree`"
        :transform="`translate(${t.x} ${t.y}) scale(${t.s})`"
      />
    </svg>

    <NuxtLink
      v-for="g in games"
      :key="g.id"
      :to="{ query: { peli: g.id } }"
      :class="['spot', g.id]"
    >
      <svg v-if="g.id === 'teeri'" viewBox="0 0 300 200" aria-hidden="true">
        <ellipse cx="150" cy="158" rx="142" ry="32" fill="#5a3d26" />
        <ellipse cx="150" cy="152" rx="136" ry="29" fill="#b0703f" />
        <g fill="none" stroke="#e0b27a" stroke-width="2">
          <path
            d="M40 160v-9m5 9v-11m5 11v-8M236 168v-9m5 9v-11m5 11v-8M62 142v-7m4 7v-9m4 9v-6"
          />
        </g>
        <ellipse cx="150" cy="130" rx="84" ry="12" fill="#5f5a30" />
        <g stroke="#7d4b2e" stroke-width="4" stroke-linecap="round">
          <path d="M90 130V88M132 131V78M173 131V80M212 130V92" />
        </g>
        <g fill="#2f472a">
          <path
            d="M72 100q4-34 18-38 16 4 19 38-18 8-37 0zM116 92q3-32 16-36 15 4 18 36-17 8-34 0zM157 94q4-32 17-36 14 5 17 36-17 8-34 0zM197 102q3-28 15-32 14 4 16 32-15 7-31 0z"
          />
        </g>
        <!-- kelot, joissa teeret istuvat -->
        <g stroke="#4b4139" stroke-linecap="round" fill="none">
          <path
            d="M112 130q-3-40 0-86M154 131q4-50 0-99M192 130q-3-40 0-80"
            stroke-width="5"
          />
          <path
            d="m112 66 22-9q4-5 0-8m-22 32-20-9q-5-4-2-8m62-10 24-9q4-5 0-8m-24 34-24-9q-5-4-2-8m64 14 20-8m-20 22-18-8"
            stroke-width="2.5"
          />
        </g>
        <g v-for="(b, i) in birds" :key="i" :transform="b">
          <path
            d="M-13 2q-9 0-12 8M-13 4q-7 2-8 9"
            stroke="#0b0d14"
            stroke-width="3"
            fill="none"
          />
          <ellipse cx="-13" cy="3" rx="4" ry="3" fill="#fff" />
          <ellipse rx="13" ry="7.5" fill="#10141f" />
          <path
            d="m8-3 5-7"
            stroke="#10141f"
            stroke-width="6"
            stroke-linecap="round"
          />
          <path
            d="M10-14q3-3 6-1"
            stroke="#e0301c"
            stroke-width="3"
            fill="none"
          />
          <path d="M-8 0h9" stroke="#fff" stroke-width="1.6" />
        </g>
        <circle
          class="glow"
          cx="56"
          cy="178"
          r="26"
          fill="#ff8a2a"
          opacity=".4"
        />
        <path
          class="flame"
          d="M46 184q-3-14 7-24 1 8 6 6 2-8-1-12 14 10 8 30z"
          fill="#ff8a24"
        />
        <path class="flame" d="M51 184q-1-9 5-15 5 6 5 15z" fill="#ffe08a" />
        <path
          d="m40 186 32-4M42 181l30 7"
          stroke="#5c3a22"
          stroke-width="5"
          stroke-linecap="round"
        />
      </svg>

      <svg
        v-else-if="g.id === 'teltta'"
        viewBox="0 0 300 200"
        aria-hidden="true"
      >
        <ellipse
          cx="150"
          cy="172"
          rx="136"
          ry="20"
          fill="#2b3a42"
          opacity=".6"
        />
        <path
          d="M152 40V12"
          stroke="#e23b3b"
          stroke-width="7"
          stroke-linecap="round"
        />
        <g fill="#c9d1d2" opacity=".5">
          <circle class="smoke" cx="156" cy="6" r="7" />
          <circle class="smoke late" cx="160" cy="4" r="6" />
        </g>
        <path d="M150 32 60 112l42 14z" fill="#36483a" />
        <path d="m150 32-48 94h96z" fill="#425644" />
        <path d="m150 32 48 94 42-14z" fill="#2f4034" />
        <path d="m60 112-22 52 60 14 4-52z" fill="#28362c" />
        <path d="m102 126-4 52h104l-4-52z" fill="#33443a" />
        <path d="m240 112 22 52-60 14-4-52z" fill="#223028" />
        <path class="glow" d="m130 128-9 50h58l-9-50z" fill="#ff5a34" />
        <path d="M142 150h16l-3 24h-10z" fill="#ff2e3a" />
        <path d="m143 150 7-10 7 10z" fill="#d5222e" />
        <path
          d="m150 32-48 94-4 52M150 32l48 94 4 52M60 112l42 14h96l42-14"
          fill="none"
          stroke="#6d8370"
          stroke-width="2.5"
        />
        <path
          d="m60 112-40 54m220-54 40 54"
          stroke="#d9c7a1"
          stroke-width="2"
        />
        <path d="m38 164 60 14h104l60-14 4 6-62 15H96l-62-15z" fill="#cfdcdd" />
        <g
          v-for="(x, i) in [224, 250]"
          :key="i"
          :transform="`translate(${x} ${178 + i * 6})`"
        >
          <path d="M-4 0v-14M4 0v-14" stroke="#e9e1cf" stroke-width="5" />
          <path
            d="M0-14v-14"
            stroke="#e9e1cf"
            stroke-width="13"
            stroke-linecap="round"
          />
          <path
            d="m-5-26-7-12m17 12 7-12"
            stroke="#e9e1cf"
            stroke-width="4"
            stroke-linecap="round"
          />
          <circle cy="-40" r="7" fill="#e2ad86" />
          <path d="M-7-42a7 8 0 0 1 14 0z" :fill="i ? '#3f6480' : '#e0692a'" />
        </g>
      </svg>

      <svg
        v-else-if="g.id === 'drooni'"
        viewBox="0 0 300 200"
        aria-hidden="true"
      >
        <path d="m150 74-52 104h104z" fill="#ffe9a0" opacity=".16" />
        <ellipse
          cx="150"
          cy="180"
          rx="120"
          ry="15"
          fill="#22313a"
          opacity=".6"
        />
        <!-- vihreä leiri -->
        <path d="m52 178 34-52 34 52z" fill="#4a8a32" />
        <path d="m86 126 34 52 14-6z" fill="#316322" />
        <path d="m74 178 12-24 12 24z" fill="#0c1408" />
        <path
          d="M232 178v-54m-14 54 14-28 14 28m-26-46h24"
          stroke="#9fb0ba"
          stroke-width="3"
          fill="none"
        />
        <circle class="glow" cx="232" cy="121" r="5" fill="#ff3a2a" />
        <g v-for="x in [158, 190]" :key="x" :transform="`translate(${x} 182)`">
          <path d="M-4 0v-14M4 0v-14" stroke="#2c5a20" stroke-width="5" />
          <path
            d="M0-14v-14"
            stroke="#4f9a35"
            stroke-width="13"
            stroke-linecap="round"
          />
          <circle cy="-40" r="7" fill="#e2ad86" />
          <path d="M-7-42a7 8 0 0 1 14 0z" fill="#2f6a20" />
        </g>
        <!-- drooni ja pommi -->
        <g class="hover">
          <path
            d="M80 46h140M108 34h84"
            stroke="#2b3338"
            stroke-width="7"
            stroke-linecap="round"
          />
          <ellipse
            v-for="x in [80, 220]"
            :key="x"
            :cx="x"
            cy="38"
            rx="34"
            ry="5"
            fill="#dfe8ee"
            opacity=".75"
          />
          <ellipse
            v-for="x in [108, 192]"
            :key="x"
            :cx="x"
            cy="27"
            rx="24"
            ry="4"
            fill="#dfe8ee"
            opacity=".55"
          />
          <path
            d="M124 58l-8 26m60-26 8 26M142 62v16m16-16v16"
            stroke="#20262b"
            stroke-width="4"
            stroke-linecap="round"
          />
          <ellipse cx="150" cy="50" rx="40" ry="16" fill="#566670" />
          <ellipse cx="150" cy="84" rx="19" ry="13" fill="#b3261a" />
          <path d="m138 93 9-21m3 24 10-22" stroke="#f0c419" stroke-width="5" />
          <circle cx="168" cy="54" r="7" fill="#0c1012" />
          <circle cx="169" cy="53" r="3" fill="#7fd0ff" />
          <circle class="glow" cx="126" cy="50" r="4" fill="#ff3a2a" />
        </g>
      </svg>

      <svg v-else viewBox="0 0 300 200" aria-hidden="true">
        <ellipse
          cx="150"
          cy="176"
          rx="130"
          ry="18"
          fill="#22313a"
          opacity=".6"
        />
        <path
          class="boom"
          d="m150 6 18 34 34-22-4 40 42-2-24 32 38 18-40 14 14 36-38-8-6 30h-68l-6-30-38 8 14-36-40-14 38-18-24-32 42 2-4-40 34 22z"
          fill="#f0520f"
        />
        <path
          class="boom"
          d="m150 40 11 24 24-13-3 28 28 2-17 20 24 15-29 8 6 24-44 10-44-10 6-24-29-8 24-15-17-20 28-2-3-28 24 13z"
          fill="#ffc04d"
        />
        <g transform="rotate(-7 150 140)">
          <path d="M116 100h68v70q-34 14-68 0z" fill="#7f929b" />
          <path d="M116 100h16v76q-10-2-16-6z" fill="#5c6d76" />
          <path d="M168 100h10v74l-10 3z" fill="#a9bac2" />
          <path
            d="M116 122q34 12 68 0M116 150q34 12 68 0"
            fill="none"
            stroke="#46545c"
            stroke-width="4"
          />
          <ellipse cx="150" cy="100" rx="34" ry="9" fill="#2a1208" />
          <ellipse cx="150" cy="100" rx="25" ry="5" fill="#ff8a24" />
        </g>
        <ellipse
          cx="192"
          cy="42"
          rx="32"
          ry="8"
          transform="rotate(24 192 42)"
          fill="#8d8a82"
          stroke="#3b3a37"
          stroke-width="3"
        />
        <path
          d="m88 180 124-6M92 172l118 10"
          stroke="#5c3a22"
          stroke-width="8"
          stroke-linecap="round"
        />
      </svg>
      <span class="sign">{{ g.place }}</span>
    </NuxtLink>
  </nav>
</template>

<script setup>
defineProps({ games: { type: Array, required: true } });

const birds = [
  "translate(134 48)",
  "translate(156 22) scale(-1 1)",
  "translate(194 41)",
];

// Sama maisema joka latauksella: satunnaisluvut tulevat kiinteästä siemenestä
function scene(id, w, h, sky, spots, path, count, size) {
  let a = 2027;
  const rand = () => (a = (a * 16807) % 2147483647) / 2147483647;
  const stars = Array.from({ length: 60 }, () => ({
    x: Math.round(rand() * w),
    y: Math.round(rand() * sky),
    r: +(0.5 + rand()).toFixed(2),
    o: +(0.25 + rand() * 0.6).toFixed(2),
  }));
  const trees = [];
  for (let i = 0; i < 2000 && trees.length < count; i++) {
    const x = Math.round(rand() * w);
    const y = Math.round(sky + 14 + rand() * (h - sky + 10));
    const near = (y - sky) / (h - sky);
    // paikkojen ja polun kohdalle ei kasva kuusia
    if (
      spots.some(
        ([sx, sy, rx, ry]) => ((x - sx) / rx) ** 2 + ((y - sy) / ry) ** 2 < 1,
      )
    )
      continue;
    if (
      trees.some(
        (t) => Math.abs(t.x - x) < size * 15 && Math.abs(t.y - y) < size * 9,
      )
    )
      continue;
    trees.push({
      x,
      y,
      s: +(size * (0.62 + near * 0.75 + rand() * 0.3)).toFixed(2),
    });
  }
  trees.sort((p, q) => p.y - q.y);
  const u = w / 12;
  return {
    id,
    w,
    h,
    stars,
    trees,
    path,
    fell: `M0 ${sky + 20}V${sky - 14}Q${u * 2} ${sky - 66} ${u * 4} ${sky - 18}T${u * 8} ${sky - 30}T${w} ${sky - 20}V${sky + 20}z`,
    ground: `M0 ${h}V${sky + 6}Q${u * 3} ${sky - 12} ${u * 6} ${sky + 4}T${w} ${sky}V${h}z`,
  };
}
const maps = [
  scene(
    "wide",
    1200,
    640,
    130,
    [
      [245, 310, 215, 165],
      [610, 445, 215, 165],
      [965, 290, 200, 165],
      [606, 190, 185, 125],
      [430, 400, 90, 60],
      [790, 390, 90, 60],
      [60, 560, 110, 60],
    ],
    "M-10 610C90 560 130 470 250 400S420 430 600 560 780 440 960 400 1130 350 1210 330",
    120,
    1.15,
  ),
  scene(
    "tall",
    390,
    850,
    74,
    [
      [120, 185, 128, 100],
      [268, 372, 128, 100],
      [122, 550, 128, 96],
      [268, 735, 128, 100],
    ],
    "M400 120C330 150 250 200 130 235S180 330 270 420 210 520 120 600 150 720 270 785 360 830 400 836",
    84,
    0.72,
  ),
];
</script>

<style scoped>
.map {
  position: relative;
  width: 100%;
  aspect-ratio: 1200 / 640;
  overflow: hidden;
  border-radius: 8px;
  background: #33434b;
}
.land {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.tall {
  display: none;
}
.trail-edge,
.trail {
  fill: none;
  stroke-linecap: round;
}
.trail-edge {
  stroke: #22323a;
  stroke-width: 16;
  opacity: 0.35;
}
.trail {
  stroke: #d9c7a1;
  stroke-width: 4;
  stroke-dasharray: 1 13;
  opacity: 0.85;
}
.spot {
  position: absolute;
  display: block;
  width: 28%;
  transform: translate(-50%, -50%);
  text-align: center;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
}
.spot svg {
  display: block;
  width: 100%;
  overflow: visible;
  transition: transform 0.2s;
}
.teeri {
  left: 20.5%;
  top: 45%;
}
.teltta {
  left: 51%;
  top: 68%;
}
.tynnyri {
  left: 80.5%;
  top: 43%;
}
.drooni {
  left: 50.5%;
  top: 25%;
  width: 21%;
}
.sign {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  margin-top: 2px;
  padding: 0.3rem 1.1rem;
  border: 2px solid #3a2414;
  border-radius: 6px;
  background: #8a5f36;
  color: #fff6df;
  font-size: clamp(1rem, 1.9vw, 1.35rem);
  font-weight: 800;
  line-height: 1.1;
  box-shadow:
    0 3px 0 #3a2414,
    0 6px 16px #0008;
  transition: background-color 0.2s;
}
.spot:hover svg,
.spot:focus-visible svg {
  transform: scale(1.06);
}
.spot:hover .sign,
.spot:focus-visible .sign {
  background: #c43e0c;
}
.spot:active svg {
  transform: scale(0.97);
}
.spot:focus-visible {
  outline: 3px solid #8fd14f;
  outline-offset: 4px;
  border-radius: 10px;
}
.flame {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: flame 0.5s infinite alternate;
}
.glow {
  animation: glow 1.4s infinite alternate;
}
.boom {
  transform-box: fill-box;
  transform-origin: 50% 60%;
  animation: boom 1.1s infinite alternate ease-in-out;
}
.hover {
  animation: hover 1.6s infinite alternate ease-in-out;
}
.smoke {
  animation: smoke 3s infinite;
}
.late {
  animation-delay: 1.5s;
}
@keyframes flame {
  to {
    transform: scale(0.88, 1.14);
  }
}
@keyframes glow {
  to {
    opacity: 0.7;
  }
}
@keyframes boom {
  to {
    transform: scale(1.06) rotate(2deg);
  }
}
@keyframes hover {
  from {
    transform: translate(-6px, 3px) rotate(-1deg);
  }
  to {
    transform: translate(6px, -6px) rotate(1deg);
  }
}
@keyframes smoke {
  from {
    transform: none;
    opacity: 0.6;
  }
  to {
    transform: translate(16px, -34px) scale(2.2);
    opacity: 0;
  }
}
@media (max-width: 768px) {
  .map {
    aspect-ratio: 390 / 850;
    border-radius: 0;
  }
  .wide {
    display: none;
  }
  .tall {
    display: block;
  }
  .spot {
    width: 55%;
  }
  .teeri {
    left: 31%;
    top: 20.4%;
  }
  .teltta {
    left: 68%;
    top: 42.2%;
  }
  .tynnyri {
    left: 31%;
    top: 63.4%;
  }
  .drooni {
    left: 68%;
    top: 85.5%;
    width: 55%;
  }
  .sign {
    font-size: 1.05rem;
    padding: 0.3rem 0.8rem;
    margin-top: -4px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .spot *,
  .spot svg {
    animation: none;
    transition: none;
  }
}
</style>
