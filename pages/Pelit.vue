<template>
  <div class="games">
    <div class="games-head">
      <h2 class="text-2xl text-m05beige">Räjäytä tynnyri</h2>
      <a href="/tynnyripeli.html" class="fullscreen">Koko ruutu</a>
    </div>
    <iframe src="/tynnyripeli.html" title="Räjäytä tynnyri -peli" class="game-frame"></iframe>
  </div>
</template>

<script setup>
useHead({ title: 'Pelit – Kairankesyttäjät' })
</script>

<style scoped>
.games { max-width: 1200px; margin: 0 auto; padding: 0.5rem 1rem 1.5rem; }
.games-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; }
.fullscreen { color: #d7c6a0; font-weight: bold; text-decoration: underline; }
.game-frame { display: block; width: 100%; height: clamp(560px, calc(100dvh - 130px), 860px); border: 0; border-radius: 8px; background-color: #000000; }
@media (max-width: 768px) {
  .games { padding: 0 0 1.5rem; }
  .games-head { padding: 0 1rem; }
  .game-frame { border-radius: 0; }
}
</style>
