function loadNavbar(activePage) {
  $.ajax({
    url: '/messages/unread',
    method: 'GET',
    success: function(data) {
      const count = Math.min(data.count, 9);
      const badge = count > 0 ? `${count}` : '';
      renderNavbar(activePage, badge);
    },
    error: function() {
      renderNavbar(activePage, '');
    }
  });
}

function renderNavbar(activePage, badge) {
  const badgeHtml = badge ? `<span class="badge">${badge}</span>` : '';

  $('#navbar').html(`
    <nav class="navbar">
      <h1>🔥 SocialApp</h1>
      <div class="nav-links">
        <a href="/discover" ${activePage === 'discover' ? 'class="active"' : ''}>Discover</a>
        <a href="/feed" ${activePage === 'feed' ? 'class="active"' : ''}>Feed</a>
        <a href="/groups" ${activePage === 'groups' ? 'class="active"' : ''}>Groups</a>
        <a href="/search" ${activePage === 'search' ? 'class="active"' : ''}>Search</a>
        <a href="/profile" ${activePage === 'profile' ? 'class="active"' : ''}>Profile</a>
        <a href="/reels" ${activePage === 'reels' ? 'class="active"' : ''}>Reels</a>
        <a href="/chat" style="position:relative" ${activePage === 'chat' ? 'class="active"' : ''}>
          Chat ${badgeHtml}
        </a>
      </div>
    </nav>
  `);

  $('.bottom-nav').remove();

  $('body').append(`
    <div class="bottom-nav">
      <a href="/discover" ${activePage === 'discover' ? 'class="active"' : ''}>
        <span class="icon">🔥</span>
        <span>Discover</span>
      </a>
      <a href="/feed" ${activePage === 'feed' ? 'class="active"' : ''}>
        <span class="icon">🏠</span>
        <span>Feed</span>
      </a>
      <a href="/groups" ${activePage === 'groups' ? 'class="active"' : ''}>
        <span class="icon">🏘️</span>
        <span>Groups</span>
      </a>
      <a href="/search" ${activePage === 'search' ? 'class="active"' : ''}>
        <span class="icon">🔍</span>
        <span>Search</span>
      </a>
      <a href="/profile" ${activePage === 'profile' ? 'class="active"' : ''}>
        <span class="icon">👤</span>
        <span>Profile</span>
      </a>
      <a href="/reels" ${activePage === 'reels' ? 'class="active"' : ''}>
        <span class="icon">🎬</span>
        <span>Reels</span>
      </a>
      <a href="/chat" ${activePage === 'chat' ? 'class="active"' : ''} style="position:relative">
        ${badgeHtml}
        <span class="icon">💬</span>
        <span>Chat</span>
      </a>
    </div>
  `);
}