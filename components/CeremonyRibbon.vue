<script setup lang="ts">
import { pullDistance, releaseRibbon, ribbonCurve } from '~/utils/ceremony'

const props = defineProps<{ enabled: boolean; busy: boolean; cutting: boolean; split: boolean }>()
const emit = defineEmits<{ cut: [] }>()
const fabric = ref<SVGPathElement>()
const particles = ref<HTMLCanvasElement>()
const pull = ref(0)
const dragging = ref(false)
let start = 0
let pointer: number | undefined
let stop: (() => void) | undefined

function grab(e: PointerEvent) {
  if (!props.enabled || e.button !== 0 || !e.isPrimary) return
  const handle = e.currentTarget as HTMLElement
  handle.setPointerCapture(e.pointerId)
  pointer = e.pointerId
  start = e.clientY
  dragging.value = true
}
function move(e: PointerEvent) {
  if (pointer === e.pointerId) {
    pull.value = pullDistance(start, e.clientY, (e.currentTarget as HTMLElement).clientHeight)
  }
}
function reset() {
  pointer = undefined
  dragging.value = false
  pull.value = 0
}
function release(e: PointerEvent) {
  if (pointer !== e.pointerId) return
  move(e)
  const complete = pull.value >= 1
  reset()
  if (complete && props.enabled) emit('cut')
}

watch(() => props.split, split => {
  stop?.()
  if (!fabric.value) return
  if (split && particles.value && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stop = releaseRibbon(fabric.value, particles.value)
  } else {
    fabric.value.setAttribute('d', ribbonCurve(0))
  }
}, { flush: 'post' })
onBeforeUnmount(() => stop?.())
</script>

<template>
  <div class="stage" aria-hidden="true" :class="{ enabled, busy, cutting, split, dragging }" :style="{ '--pull': pull }">
    <!-- Kedua bilah berputar pada poros yang sama di sisi pita yang berbeda. -->
    <svg class="blade back" viewBox="-110 0 220 300">
      <defs>
        <linearGradient id="steel" x1="0" x2="1" y1="0" y2="0">
          <stop stop-color="#78716b"/><stop offset=".28" stop-color="#fffdf4"/>
          <stop offset=".65" stop-color="#aca89d"/><stop offset="1" stop-color="#fdf7db"/>
        </linearGradient>
        <linearGradient id="brass" x1=".15" x2=".83" y1="0" y2="1">
          <stop stop-color="#fff0ad"/><stop offset=".25" stop-color="#bd7d24"/>
          <stop offset=".46" stop-color="#ffe395"/><stop offset=".76" stop-color="#b57517"/>
          <stop offset=".92" stop-color="#ffea9b"/><stop offset="1" stop-color="#886021"/>
        </linearGradient>
        <radialGradient id="stud" cx=".3" cy=".2" r=".76">
          <stop stop-color="#fffbe1"/><stop offset=".5" stop-color="#f3ca62"/><stop offset="1" stop-color="#785016"/>
        </radialGradient>
        <g id="scissor-half" stroke-linejoin="round">
          <path d="M 0 12 Q -10 37 -11 155 L -10 171 L 8 173 L 3 130 Z" fill="url(#steel)" stroke="#403626" stroke-width="1"/>
          <path d="M 0 14 L -1 141 L 5 150 Z" fill="#fffefb"/>
          <path d="M -10 153 L 7 146 L 10 173 Q 9 197 31 208 L 19 220 Q -10 200 -10 168 Z"
            fill="url(#brass)" stroke="#744519" />
          <path d="M -6 178 Q -2 198 20 212" fill="none" stroke="#ffedac" stroke-width="1.6"/>
          <g transform="rotate(-13 26 241)" fill="none">
            <ellipse cx="26" cy="241" rx="20" ry="32" stroke="#68421c" stroke-width="12"/>
            <ellipse cx="26" cy="241" rx="20" ry="32" stroke="url(#brass)" stroke-width="10"/>
            <ellipse cx="26" cy="241" rx="23" ry="35" stroke="#ffe995" stroke-width="1.1"/>
            <ellipse cx="26" cy="241" rx="16" ry="28" stroke="#805318" stroke-width="1.3"/>
          </g>
        </g>
      </defs>
      <g transform="scale(-1 1)"><use href="#scissor-half" class="arm" /></g>
    </svg>

    <svg class="silk" viewBox="0 0 1000 300" preserveAspectRatio="none">
      <defs>
        <linearGradient id="silk-folds">
          <stop stop-color="#674009"/><stop offset=".16" stop-color="#da9e31"/>
          <stop offset=".30" stop-color="#ffe18a"/><stop offset=".39" stop-color="#e8b94c"/>
          <stop offset=".53" stop-color="#b67b1f"/><stop offset=".68" stop-color="#e1b343"/>
          <stop offset=".81" stop-color="#ffeb9b"/><stop offset=".93" stop-color="#daa434"/>
          <stop offset="1" stop-color="#f3c859"/>
        </linearGradient>
        <linearGradient id="silk-shade" x1="0" x2="0" y1="0" y2="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 48) scale(1 110)">
          <stop stop-color="#512301" stop-opacity=".32"/><stop offset=".42" stop-color="#fff3b9" stop-opacity=".36"/>
          <stop offset=".72" stop-color="#ffeda0" stop-opacity="0"/><stop offset="1" stop-color="#542200" stop-opacity=".37"/>
        </linearGradient>
        <linearGradient id="gleam">
          <stop stop-color="white" stop-opacity="0"/><stop offset=".5" stop-color="#fff9cc" stop-opacity=".55"/>
          <stop offset="1" stop-color="white" stop-opacity="0"/>
        </linearGradient>
        <pattern id="weave" width="3" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 3L3 0" stroke="#fff8b7" stroke-width=".7" opacity=".35"/>
        </pattern>
        <path id="satin" ref="fabric" :d="ribbonCurve(0)" fill="none"/>
        <g id="half-ribbon">
          <use href="#satin" stroke="#935514" stroke-width="81"/>
          <use href="#satin" stroke="#ffe590" stroke-width="78"/>
          <use href="#satin" stroke="#b77c22" stroke-width="75"/>
          <use href="#satin" stroke="#fff3b5" stroke-width="72"/>
          <use href="#satin" stroke="url(#silk-folds)" stroke-width="70"/>
          <use href="#satin" stroke="url(#silk-shade)" stroke-width="70"/>
          <use href="#satin" stroke="url(#weave)" stroke-width="70"/>
        </g>
        <mask id="satin-mask">
          <use href="#satin" stroke="white" stroke-width="76"/>
          <use href="#satin" transform="translate(1000 0) scale(-1 1)" stroke="white" stroke-width="76"/>
        </mask>
      </defs>
      <use href="#half-ribbon" />
      <use href="#half-ribbon" transform="translate(1000 0) scale(-1 1)" />
      <g mask="url(#satin-mask)">
        <rect class="shine" width="170" height="200" fill="url(#gleam)" />
      </g>
    </svg>

    <svg class="blade front" viewBox="-110 0 220 300">
      <use href="#scissor-half" class="arm" />
      <circle cy="165" r="11" fill="url(#stud)" stroke="#584322" stroke-width="2"/>
      <circle cy="165" r="6.5" fill="url(#stud)" stroke="#ffefb1"/>
      <path d="M-4 168L4 162" stroke="#704f13" stroke-width="1.8"/>
    </svg>
    <div class="glint" />
    <canvas v-if="split" ref="particles" class="particles" />
    <div class="grip" data-ribbon-handle @pointerdown="grab" @pointermove="move" @pointerup="release"
      @pointercancel="reset" @lostpointercapture="reset" />
  </div>
</template>

<style scoped>
.stage {
  position: relative;
  width: 100%;
  height: clamp(215px, 33svh, 330px);
  pointer-events: none;
  user-select: none;
}
.blade, .silk, .grip { position: absolute; inset: 0; margin: auto; height: 100%; }
.blade, .grip { width: auto; aspect-ratio: 220 / 300; }
.blade {
  transform-origin: 50% 55%;
  transform: translateY(5%) rotate(-10deg);
  filter: drop-shadow(3px 6px 4px #180e0366);
}
.arm { transform-origin: 0 165px; transform: rotate(-22deg); }
.silk { width: 100%; overflow: visible; filter: drop-shadow(0 14px 12px #10090080); }
.shine { transform: translateX(-250px); }
.enabled .grip { pointer-events: auto; touch-action: none; cursor: grab; }
.enabled .blade { transform: translateY(calc(4% - var(--pull) * 6%)) rotate(calc(-6deg + var(--pull) * 6deg)); }
.enabled .arm { transform: rotate(calc(-22deg + var(--pull) * 10deg)); }
.dragging .grip { cursor: grabbing; }
.busy .blade, .cutting .blade { transform: translateY(-2%); }
.busy .arm { transform: rotate(-12deg); }
.cutting .arm { transform: rotate(0); }
.split .blade { opacity: 0; transform: translateY(46%) rotate(12deg); }
.split .silk { opacity: 0; }
.particles { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 4; }
.glint {
  position: absolute; left: 50%; top: 39%; width: 85%; height: 3px; opacity: 0;
  background: linear-gradient(90deg, transparent, #fff4ae, transparent);
  box-shadow: 0 0 24px var(--hb-gold);
}
@media (max-width: 40rem) {
  .stage { height: clamp(158px, 29svh, 290px); }
}
@media (prefers-reduced-motion: no-preference) {
  .blade, .arm { transition: transform .35s cubic-bezier(.2,.8,.2,1), opacity .35s; }
  .silk { transition: opacity .35s; }
  .dragging .blade, .dragging .arm { transition: none; }
  .cutting .arm { transition: transform .28s .22s cubic-bezier(.75,0,.95,.45); }
  .split .blade { transition: transform .65s .1s ease-in, opacity .38s .2s; }
  .split .silk { transition: opacity .44s .72s; }
  .split .glint { animation: spark .62s ease-out; }
  .stage:not(.split) .shine { animation: shine 4s ease-in-out; }
}
@keyframes shine {
  0%, 25% { transform: translateX(-250px) skewX(-24deg); }
  78%, 100% { transform: translateX(1200px) skewX(-24deg); }
}
@keyframes spark {
  0% { transform: translate(-50%, -50%) scaleX(.08); }
  20% { opacity: 1; }
  100% { transform: translate(-50%, -50%) scaleX(1); }
}
</style>
