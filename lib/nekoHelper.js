/*
by wisky =

https://github.com/nw4m/omnibot
https://discord.gg/JRkD2gRbzT
*/

const axios = require("axios");

const nekoEndpoints = {
  hug: "hug",
  kiss: "kiss",
  pat: "pat",
  slap: "slap",
  poke: "poke",
  tickle: "tickle",
  wink: "wink",
  blush: "blush",
  cry: "cry",
  dance: "dance",
  laugh: "laugh",
  smile: "smile",
  sleep: "sleep",
  shrug: "shrug",
  facepalm: "facepalm",
  thumbsup: "thumbsup",
  run: "run",
  eat: "feed",
  deathstare: "stare",
  cuddle: "cuddle",
  highfive: "highfive",
  handshake: "handshake",
  handhold: "handhold",
  bite: "bite",
  punch: "punch",
  kick: "kick",
  wave: "wave",
  feed: "feed",
  yeet: "yeet",
  baka: "baka",
  pout: "pout",
  smug: "smug",
  think: "think",
  bored: "bored",
  happy: "happy",
  yawn: "yawn",
  nod: "nod",
  nope: "nope",
  lurk: "lurk"
};

async function getNekoGif(action) {
  try {
    const endpoint = nekoEndpoints[action];
    if (!endpoint) return null;

    const response = await axios.get(`https://nekos.best/api/v2/${endpoint}`, { timeout: 2500 });

    if (response.data.results && response.data.results.length > 0) {
      return response.data.results[0].url;
    }
  } catch (error) {
    console.error(`Error fetching Neko GIF for ${action}:`, error.message);
  }
  return null;
}

function hasNekoEndpoint(action) {
  return Object.prototype.hasOwnProperty.call(nekoEndpoints, action);
}

module.exports = { getNekoGif, nekoEndpoints, hasNekoEndpoint };

/*
by wisky =

https://github.com/nw4m/omnibot
https://discord.gg/JRkD2gRbzT
*/
