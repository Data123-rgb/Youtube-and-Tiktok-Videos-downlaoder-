const express = require('express');
const bodyParser = require('body-parser');
const ytdl = require('@distube/ytdl-core');
const path = require('path');
const cors = require('cors');
const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.static(__dirname));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Serve YouTube downloader page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Serve TikTok downloader page
app.get('/tiktok', (req, res) => {
  res.sendFile(path.join(__dirname, 'page2.html'));
});

// Handle YouTube video download
app.post('/download', async (req, res) => {
  try {
    const videoURL = req.body.url;
    const requestedQuality = req.body.quality || 'highest';

    if (!ytdl.validateURL(videoURL)) {
      return res.status(400).json({ error: 'Invalid YouTube URL' });
    }

    // Get video info
    const info = await ytdl.getInfo(videoURL);
    const title = info.videoDetails.title.replace(/[^\w\s]/gi, '');

    // Determine quality settings
    let qualityOptions = { filter: 'audioandvideo' };
    
    if (requestedQuality === 'highest') {
      qualityOptions.quality = 'highest';
    } else {
      // Map quality to ytdl format
      const qualityMap = {
        '1080': 'highestvideo[height<=1080]',
        '720': 'highestvideo[height<=720]',
        '480': 'highestvideo[height<=480]',
        '320': 'highestvideo[height<=320]'
      };
      
      qualityOptions.quality = qualityMap[requestedQuality] || 'highest';
    }
    res.header('Content-Disposition', `attachment; filename="${title}.mp4"`);
    res.header('Content-Type', 'video/mp4');

    ytdl(videoURL, { 
      ...qualityOptions
    }).pipe(res);

  } catch (error) {
    console.error('YouTube download error:', error);
    res.status(500).json({ error: 'Failed to download video' });
  }
});

// Handle TikTok video info (for demonstration - actual TikTok downloading requires more complex setup)
app.post('/tiktok-download', async (req, res) => {
  try {
    const videoURL = req.body.url;

    if (!videoURL.includes('tiktok.com')) {
      return res.status(400).json({ error: 'Invalid TikTok URL' });
    }

    // Note: This is a simplified example. Real TikTok downloading requires
    // specialized libraries and may face rate limiting/blocking issues
    res.json({ 
      message: 'TikTok download functionality would be implemented here',
      url: videoURL,
      note: 'This requires specialized TikTok scraping libraries and may face restrictions'
    });

  } catch (error) {
    console.error('TikTok download error:', error);
    res.status(500).json({ error: 'Failed to process TikTok video' });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
  console.log(`YouTube Downloader: http://localhost:${port}`);
  console.log(`TikTok Downloader: http://localhost:${port}/tiktok`);
});