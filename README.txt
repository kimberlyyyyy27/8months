8 MONTHS WITH YOU — QUICK SETUP

1. Keep index.html, style.css, and script.js in the same folder.
2. Open index.html in a browser to test the website.
3. To add music, put your own MP3 in the audio folder and name it:
   oursong.mp3
   The music button is optional. Browsers only allow playback after a user click.
4. To add a real couple photo:
   - Open index.html.
   - Find the <div class="final-photo"> section.
   - Replace the photo-placeholder div with:
     <img src="images/our-photo.jpg" alt="Our favorite photo" class="couple-photo">
   - Add this CSS rule to style.css:
     .couple-photo { width:100%; height:100%; object-fit:cover; border-radius:10px; }
   - Put your photo in images/ and name it our-photo.jpg.
5. Edit the final letter directly in index.html.
6. Edit the four reward notes in the rewards object near the top of script.js.
7. Custom colors are at the top of style.css inside :root.

GITHUB PAGES
Upload the contents of this folder to your GitHub repository (not the outer zip).
In repository Settings > Pages, choose Deploy from a branch, select main and / (root), then save.
