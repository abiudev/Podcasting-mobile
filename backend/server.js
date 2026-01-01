const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');
const crypto = require('crypto');

const authRoutes = require('./routes/auth');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());


app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});


app.use('/api/auth', authRoutes);

const apiRouter = express.Router();


let spotifyToken = null;
let tokenExpiry = 0;

async function getSpotifyToken() {
    const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET } = process.env;
    if (spotifyToken && Date.now() < tokenExpiry) return spotifyToken;
    try {
        const auth = Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString('base64');
        const response = await axios({
            method: 'post',
            url: 'https://accounts.spotify.com/api/token',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Authorization': `Basic ${auth}` },
            data: 'grant_type=client_credentials',
        });
        spotifyToken = response.data.access_token;
        tokenExpiry = Date.now() + (response.data.expires_in * 1000) - 60000;
        return spotifyToken;
    } catch (error) {
        console.error('Error fetching Spotify token:', error.message);
        throw new Error('Failed to fetch Spotify token');
    }
}


apiRouter.get('/spotify/search', async (req, res) => {
    const { q, type, market, limit } = req.query;
    try {
        const token = await getSpotifyToken();
        const response = await axios.get('https://api.spotify.com/v1/search', {
            headers: { Authorization: `Bearer ${token}` },
            params: { q, type, market, limit: limit || 10 },
        });
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Search failed' });
    }
});

apiRouter.get('/spotify/shows', async (req, res) => {
    const { ids } = req.query;
    try {
        const token = await getSpotifyToken();
        const response = await axios.get(`https://api.spotify.com/v1/shows`, {
            headers: { Authorization: `Bearer ${token}` },
            params: { ids, market: 'US' },
        });
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Fetch shows failed' });
    }
});

apiRouter.get('/spotify/episodes', async (req, res) => {
    const { id, limit } = req.query;
    try {
        const token = await getSpotifyToken();
        const response = await axios.get(`https://api.spotify.com/v1/shows/${id}/episodes`, {
            headers: { Authorization: `Bearer ${token}` },
            params: { market: 'US', limit: limit || 10 },
        });
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Fetch episodes failed' });
    }
});


apiRouter.get('/podcasts/trending', async (req, res) => {
    const { PDCI_API_KEY, PDCI_SECRET_KEY } = process.env;

    if (!PDCI_API_KEY || !PDCI_SECRET_KEY) {
        return res.status(500).json({ error: 'Missing Podcast Index Credentials' });
    }

    const authDate = Math.floor(Date.now() / 1000);
    const authString = `${PDCI_API_KEY}${PDCI_SECRET_KEY}${authDate}`;
    const authHeader = crypto.createHash('sha1').update(authString).digest('hex');
    try {
        const response = await axios.get('https://api.podcastindex.org/api/1.0/podcasts/trending', {
            headers: { 'User-Agent': 'Podcastify', 'X-Auth-Date': authDate, 'X-Auth-Key': PDCI_API_KEY, 'Authorization': authHeader },
        });
        res.json(response.data);
    } catch (error) {
        console.error('Error fetching trending podcasts:', error.message);
        res.status(500).json({ error: 'Fetch trending failed' });
    }
});

apiRouter.get('/podcasts/categories', async (req, res) => {
    console.log('Backend: /podcasts/categories HIT');
    const { PDCI_API_KEY, PDCI_SECRET_KEY } = process.env;
    const authDate = Math.floor(Date.now() / 1000);
    const authString = `${PDCI_API_KEY}${PDCI_SECRET_KEY}${authDate}`;
    const authHeader = crypto.createHash('sha1').update(authString).digest('hex');
    try {
        const response = await axios.get('https://api.podcastindex.org/api/1.0/categories/list', {
            headers: { 'User-Agent': 'Podcastify', 'X-Auth-Date': authDate, 'X-Auth-Key': PDCI_API_KEY, 'Authorization': authHeader },
        });
        res.json(response.data);
    } catch (error) {
        console.error('Error fetching categories:', error.message);
        res.status(500).json({ error: 'Fetch categories failed' });
    }
});


apiRouter.get('/categories/list', async (req, res) => {
    console.log('Backend: /categories/list (alias) HIT');
    const { PDCI_API_KEY, PDCI_SECRET_KEY } = process.env;
    const authDate = Math.floor(Date.now() / 1000);
    const authString = `${PDCI_API_KEY}${PDCI_SECRET_KEY}${authDate}`;
    const authHeader = crypto.createHash('sha1').update(authString).digest('hex');
    try {
        const response = await axios.get('https://api.podcastindex.org/api/1.0/categories/list', {
            headers: { 'User-Agent': 'Podcastify', 'X-Auth-Date': authDate, 'X-Auth-Key': PDCI_API_KEY, 'Authorization': authHeader },
        });
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Fetch categories failed' });
    }
});

apiRouter.get('/podcasts/by-category', async (req, res) => {
    const { id, max } = req.query;
    console.log(`Backend: /podcasts/by-category HIT for Category: ${id}`);
    const { PDCI_API_KEY, PDCI_SECRET_KEY } = process.env;
    const authDate = Math.floor(Date.now() / 1000);
    const authString = `${PDCI_API_KEY}${PDCI_SECRET_KEY}${authDate}`;
    const authHeader = crypto.createHash('sha1').update(authString).digest('hex');
    try {
        
        const response = await axios.get(`https://api.podcastindex.org/api/1.0/podcasts/bycategory`, {
            headers: { 'User-Agent': 'Podcastify', 'X-Auth-Date': authDate, 'X-Auth-Key': PDCI_API_KEY, 'Authorization': authHeader },
            params: { cat: id, max: max || 100, pretty: true }, 
        });
        console.log(`Successfully fetched ${response.data.feeds?.length || 0} podcasts for category: ${id}`);
        res.json(response.data);
    } catch (error) {
        console.error('Error fetching podcasts by category:', error.message);
        if (error.response) {
            console.error('PDCI Error Response Status:', error.response.status);
            console.error('PDCI Error Data:', JSON.stringify(error.response.data));
        }
        res.status(500).json({ error: 'Fetch by category failed', detail: error.message });
    }
});

apiRouter.get('/podcasts/episodes', async (req, res) => {
    const { id, url, max } = req.query;
    const { PDCI_API_KEY, PDCI_SECRET_KEY } = process.env;
    console.log(`Resolving episodes for ID: ${id}, URL: ${url}`);

    if (id) {
        const authDate = Math.floor(Date.now() / 1000);
        const authString = `${PDCI_API_KEY}${PDCI_SECRET_KEY}${authDate}`;
        const authHeader = crypto.createHash('sha1').update(authString).digest('hex');
        try {
            const response = await axios.get(`https://api.podcastindex.org/api/1.0/episodes/byfeedid`, {
                headers: { 'User-Agent': 'Podcastify', 'X-Auth-Date': authDate, 'X-Auth-Key': PDCI_API_KEY, 'Authorization': authHeader },
                params: { id, max: max || 20, pretty: true },
            });
            if (response.data.items?.length > 0) {
                console.log(`Found ${response.data.items.length} episodes via PDCI API`);
                return res.json(response.data);
            }
        } catch (e) { console.error('PDCI API Error:', e.message); }
    }

    if (url) {
        try {
            console.log('Falling back to RSS parsing for:', url);
            const rssResponse = await axios.get(url, { headers: { 'User-Agent': 'Podcastify/1.0' } });
            const xml = rssResponse.data;
            
            
            const items = xml.split('<item>');
            if (items.length > 1) {
                
                const firstItem = items[1].split('</item>')[0];
                
                
                const enclosureMatch = firstItem.match(/<enclosure[^>]+url\s*=\s*["']([^"']+)["']/i);
                const titleMatch = firstItem.match(/<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/i);
                
                if (enclosureMatch) {
                    const ep = {
                        id: `rss-${Date.now()}`,
                        title: titleMatch ? titleMatch[1].trim() : 'Latest Episode',
                        enclosureUrl: enclosureMatch[1],
                        audio: enclosureMatch[1]
                    };
                    console.log('Successfully extracted episode:', ep.title);
                    console.log('Enclosure URL:', ep.enclosureUrl);
                    return res.json({ items: [ep] });
                } else {
                    console.warn('No <enclosure> found in first <item>');
                }
            } else {
                console.warn('No <item> tags found in RSS content');
            }
        } catch (error) {
            console.error('RSS Fallback Error:', error.message);
            if (error.response) console.error('RSS Response Status:', error.response.status);
        }
    }
    res.status(404).json({ error: 'No episodes found', items: [] });
});

app.use('/api', apiRouter);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
