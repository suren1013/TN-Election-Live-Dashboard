const https = require('https');
https.get('https://commons.wikimedia.org/wiki/Special:FilePath/Indian_election_symbol_rising_sun.svg', { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
  console.log(res.statusCode, res.headers.location);
});
