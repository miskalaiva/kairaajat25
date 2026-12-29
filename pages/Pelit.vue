<template>
  <div class="games">
    <div class="games-head">
      <nav class="picker" aria-label="Valitse peli">
        <NuxtLink
          v-for="g in games"
          :key="g.id"
          :to="{ query: g.id === games[0].id ? {} : { peli: g.id } }"
          replace
          class="pick"
          :class="{ active: g.id === game.id }"
          :aria-current="g.id === game.id ? 'true' : undefined"
          >{{ g.name }}</NuxtLink
        >
      </nav>
      <a :href="game.src" class="fullscreen">Koko ruutu</a>
    </div>
    <iframe
      :key="game.id"
      :src="game.src"
      :title="`${game.name} -peli`"
      class="game-frame"
    ></iframe>
  </div>
</template>

<script setup>
const games = [
  { id: "tynnyri", name: "Räjäytä tynnyri", src: "/tynnyripeli.html" },
  {
    id: "teltta",
    name: "Pystytä teltta ja laita kamiina mansikaksi",
    src: "/telttapeli.html",
  },
];
// valinta on osoitteessa (/pelit?peli=teltta), joten peliin voi linkittää suoraan
const route = useRoute();
const game = computed(
  () => games.find((g) => g.id === route.query.peli) ?? games[0],
);

useHead({ title: "Pelit – Kairankesyttäjät" });
</script>

<style scoped>
.games {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0.5rem 1rem 1.5rem;
}
.games-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}
.picker {
  display: flex;
  gap: 0.5rem;
}
.pick {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 0.9rem;
  border: 2px solid #3d3728;
  border-radius: 8px;
  color: #d7c6a0;
  font-weight: bold;
  line-height: 1.15;
}
.pick.active {
  background-color: #d7c6a0;
  border-color: #d7c6a0;
  color: #14110a;
}
.pick:focus-visible {
  outline: 3px solid #8fd14f;
  outline-offset: 2px;
}
.fullscreen {
  color: #d7c6a0;
  font-weight: bold;
  text-decoration: underline;
}
.game-frame {
  display: block;
  width: 100%;
  height: clamp(560px, calc(100dvh - 130px), 860px);
  border: 0;
  border-radius: 8px;
  background-color: #000000;
}
@media (max-width: 768px) {
  .games {
    padding: 0 0 1.5rem;
  }
  .games-head {
    padding: 0 1rem;
  }
  .pick {
    padding: 0 0.7rem;
    font-size: 0.95rem;
  }
  .game-frame {
    border-radius: 0;
  }
}
</style>
