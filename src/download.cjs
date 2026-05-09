const https = require('https');
const fs = require('fs');

const PARTY_LOGOS = {
  'DMK': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Indian_election_symbol_rising_sun.svg/200px-Indian_election_symbol_rising_sun.svg.png',
  'AIADMK': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Indian_Election_Symbol_Two_Leaves.svg/200px-Indian_Election_Symbol_Two_Leaves.svg.png',
  'BJP': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Logo_of_the_Bharatiya_Janata_Party.svg/200px-Logo_of_the_Bharatiya_Janata_Party.svg.png',
  'INC': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Indian_National_Congress_hand_logo.svg/200px-Indian_National_Congress_hand_logo.svg.png',
  'NTK': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Naam_Tamilar_Katchi_Flag.png/200px-Naam_Tamilar_Katchi_Flag.png',
  'TVK': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Indian_Election_Symbol_Whistle.png/200px-Indian_Election_Symbol_Whistle.png',
};

async function downloadBase64(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        const buffer = Buffer.concat(chunks);
        const type = url.endsWith('.png') ? 'image/png' : 'image/svg+xml';
        resolve(`data:${type};base64,${buffer.toString('base64')}`);
      });
    }).on('error', reject);
  });
}

(async () => {
  const base64Logos = {};
  for (const [party, url] of Object.entries(PARTY_LOGOS)) {
    try {
      base64Logos[party] = await downloadBase64(url);
    } catch (e) {
      console.error(e);
    }
  }
  console.log(JSON.stringify(base64Logos, null, 2));
})();
