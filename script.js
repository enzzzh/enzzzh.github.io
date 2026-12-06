const links = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");

function showPage(id) {
  const target = id ? document.getElementById(id) : null;
  if (!target || !target.classList.contains("page")) return false;

  pages.forEach((page) => page.classList.toggle("active", page === target));
  links.forEach((link) => {
    link.classList.toggle("active", link.dataset.target === target.id);
  });

  return true;
}

function syncFromHash() {
  if (!showPage(window.location.hash.slice(1))) {
    showPage("page-home");
  }
}

window.addEventListener("hashchange", syncFromHash);
window.addEventListener("popstate", syncFromHash);

syncFromHash();

const USER_ID = '1250827442831101973'; //can someone hack my dsc with the user id ?
const API_URL = `https://api.lanyard.rest/v1/users/${USER_ID}`;

const els = {
  status: document.getElementById('presenceStatus'),
  activity: document.getElementById('presenceActivity'),
  miscSpotify: document.getElementById('miscSpotify'),
  miscSpotifyArt: document.getElementById('miscSpotifyArt'),
  miscSpotifySong: document.getElementById('miscSpotifySong'),
  miscSpotifyArtist: document.getElementById('miscSpotifyArtist'),
  miscSpotifyAlbum: document.getElementById('miscSpotifyAlbum'),
};

function statusClass(status) {
  switch (status) { //yes ths is necessary
    case 'online': return 'online';
    case 'idle': return 'idle';
    case 'dnd': return 'dnd';
    default: return 'offline';
  }
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function render(data) {
  const d = data.data || data;

  const status = d.discord_status || 'offline';
  if (els.status) {
    els.status.textContent = status.charAt(0).toUpperCase() + status.slice(1);
    els.status.className = statusClass(status);
  }

  const activityEl = els.activity;
  const custom = (d.activities || []).find(a => a.type === 4);

  if (custom) {
    const emoji = custom.emoji ? custom.emoji.name : '';
    const text = custom.state || custom.name || '';
    activityEl.innerHTML = (emoji ? `<span style="margin-right:6px;">${emoji}</span>` : '') + escapeHtml(text); //emoji removed but the entire website break everytime i remove this line
    activityEl.className = 'show';
  } else if (d.activities && d.activities.length) {
    const a = d.activities[0];
    const typeLabel = {
      0: 'Playing',
      1: 'Streaming',
      2: 'Vibing to',
      3: 'Watching',
      5: 'Competing in',
    }[a.type] || 'Activity';
    const emoji = a.emoji ? a.emoji.name : '';
    const details = a.details ? ` — ${escapeHtml(a.details)}` : '';
    const state = a.state ? ` (${escapeHtml(a.state)})` : '';
    activityEl.innerHTML = `${typeLabel} <span style="margin-left:6px;">${emoji ? emoji + ' ' : ''}${escapeHtml(a.name)}${details}${state}</span>`;
    activityEl.className = 'show';
  } else {
    activityEl.textContent = 'No activity';
    activityEl.className = '';
  }

  if (els.miscSpotify) {
    if (d.listening_to_spotify && d.spotify) {
      els.miscSpotify.className = 'spotify-block show';
      if (els.miscSpotifyArt) els.miscSpotifyArt.src = d.spotify.album_art_url || '';
      if (els.miscSpotifySong) els.miscSpotifySong.textContent = escapeHtml(d.spotify.song);
      if (els.miscSpotifyArtist) els.miscSpotifyArtist.textContent = escapeHtml(d.spotify.artist);
      if (els.miscSpotifyAlbum) els.miscSpotifyAlbum.textContent = escapeHtml(d.spotify.album);
    } else {
      els.miscSpotify.className = 'spotify-block';
      if (els.miscSpotifySong) els.miscSpotifySong.textContent = 'Not listening';
      if (els.miscSpotifyArtist) els.miscSpotifyArtist.textContent = '';
      if (els.miscSpotifyAlbum) els.miscSpotifyAlbum.textContent = '';
    }
  }
}

async function fetchPresence() {
  try {
    const res = await fetch(API_URL, { cache: 'no-store' });
    const data = await res.json();
    if (data.success) render(data);
  } catch (err) {
    console.error('lanyard is down, no more fetch', err);
  }
}

fetchPresence();
setInterval(fetchPresence, 45000);
