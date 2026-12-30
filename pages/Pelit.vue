<template>
  <div class="games">
    <template v-if="game">
      <div class="games-head">
        <NuxtLink to="/pelit" class="to-map">‹ Kaikki pelit</NuxtLink>
        <a :href="game.src" class="fullscreen">Koko ruutu</a>
      </div>
      <iframe
        :key="game.id"
        :src="game.src"
        :title="`${game.name} -peli`"
        class="game-frame"
      ></iframe>
    </template>
    <template v-else>
      <h2 class="map-title">Minne lähdetään?</h2>
      <PeliKartta :games="games" />
    </template>
  </div>
</template>

<script setup>
// place = paikan nimi kartalla
const games = [
  {
    id: "drooni",
    place: "Pahkalankaira",
    name: "Drooni Pahkalankairassa",
    src: "/droonipeli.html",
  },
  {
    id: "teeri",
    place: "Teerisuo",
    name: "Teerisuolta ampumaradalle",
    src: "/teeripeli.html",
  },
  {
    id: "teltta",
    place: "Teltan pystytys",
    name: "Pystytä teltta ja laita kamiina mansikaksi",
    src: "/telttapeli.html",
  },
  {
    id: "tynnyri",
    place: "Tynnyrin räjäytys",
    name: "Räjäytä tynnyri",
    src: "/tynnyripeli.html",
  },
];
// ilman valintaa näkyy kartta, valinta on osoitteessa (/pelit?peli=teltta), joten peliin voi linkittää suoraan
const route = useRoute();
const game = computed(() => games.find((g) => g.id === route.query.peli));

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
.to-map {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 0.9rem;
  border: 2px solid #3d3728;
  border-radius: 8px;
  color: #d7c6a0;
  font-weight: bold;
}
.to-map:focus-visible {
  outline: 3px solid #8fd14f;
  outline-offset: 2px;
}
.map-title {
  margin: 0 0 0.75rem;
  color: #d7c6a0;
  font-size: 1.5rem;
  font-weight: 800;
}
.fullscreen {
  color: #d7c6a0;
  font-weight: bold;
  text-decoration: underline;
}
.game-frame {
  display: block;
  width: 100%;
  height: clamp(560px, calc(100dvh - 150px), 860px);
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
  .map-title {
    padding: 0 1rem;
  }
  .game-frame {
    border-radius: 0;
  }
}
</style>
