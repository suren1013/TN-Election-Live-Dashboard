const https = require('https');
const parties = ['Dravida_Munnetra_Kazhagam', 'All_India_Anna_Dravida_Munnetra_Kazhagam', 'Naam_Tamilar_Katchi', 'Bharatiya_Janata_Party', 'Indian_National_Congress', 'Tamilaga_Vettri_Kazhagam'];
const options = {
  hostname: 'en.wikipedia.org',
  path: `/w/api.php?action=query&titles=${parties.join('|')}&prop=pageimages&format=json&pithumbsize=200`,
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AI-Bot'
  }
};
https.get(options, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log(JSON.stringify(JSON.parse(data).query.pages, null, 2)));
});
