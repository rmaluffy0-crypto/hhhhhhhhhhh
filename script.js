/**
 * High-End Discord Presence Profile
 * Advanced Lanyard API Integration
 * Inspired by guns.lol / slat.bio
 * 
 * IMPORTANT NOTES:
 * - Banner and Avatar Decoration data may not be available in Lanyard API
 * - Lanyard API primarily provides presence/activity data
 * - For full profile data (banner, decoration), you may need:
 *   1. Discord API with bot token (server-side)
 *   2. Or ensure your Discord account has banner/decoration set
 *   3. Check browser console for detailed logging
 */

// ============================================
// Configuration
// ============================================

const USER_ID = "348679714677850114"; // Replace with your Discord User ID

// ============================================
// Manual Profile Override Configuration
// ============================================
/**
 * Manual profile configuration object
 * 
 * This configuration allows you to override Lanyard API data with custom values.
 * When enabled, manual values take precedence over Lanyard data.
 * 
 * @type {Object}
 * @property {Object} banner - Banner configuration
 * @property {string} banner.id - Banner hash from Discord CDN (e.g., "1a2a19097a92e1966f3f4f52efd7aa70")
 * @property {boolean} banner.enabled - Enable/disable manual banner override
 * 
 * @property {Object} decoration - Avatar decoration configuration
 * @property {string|null} decoration.id - Decoration preset ID from Discord
 * @property {boolean} decoration.enabled - Enable/disable manual decoration override
 * 
 * @property {Object} user - User display information
 * @property {string} user.displayName - Global/display name (shown as main title with pixelated style)
 * @property {string} user.username - Username (shown with @ prefix next to display name)
 * @property {boolean} user.enabled - Enable/disable manual user data override
 * 
 * @example
 * // To use Lanyard data instead of manual values, set enabled to false:
 * banner: { id: "...", enabled: false }
 * 
 * // To use manual values, set enabled to true and provide the values:
 * user: { displayName: "!   LUFFY", username: "h1vw", enabled: true }
 */
const MANUAL_PROFILE_CONFIG = {
  // Banner configuration
  banner: {
    id: "1a2a19097a92e1966f3f4f52efd7aa70", // Banner hash from Discord CDN
    enabled: true // Set to false to use Lanyard banner data
  },
  
  // Avatar decoration configuration
  decoration: {
    id: null, // Decoration preset ID
    enabled: false // Set to true to use manual decoration
  },
  
  // Display name and username override
  user: {
    displayName: "!LUFFY", // Global/display name (shown as main title)
    username: "h1vw", // Username (shown with @ prefix)
    enabled: true // Set to false to use Lanyard user data
  }
};

// Status color mapping
const STATUS_COLORS = {
  online: '#43b581',
  idle: '#faa61a',
  dnd: '#f04747',
  offline: '#747f8d'
};

// Discord badge icons mapping
const DISCORD_BADGES = [
  { flag: 1, name: 'Discord Staff', icon: '5e74e9b61934fc1f67c65515d1f839cc' },
  { flag: 2, name: 'Partnered Server Owner', icon: '3f9748e53446a137a052f3454e2de41e' },
  { flag: 4, name: 'HypeSquad Events', icon: 'bf01d1073931f921909045f3a4dc510' },
  { flag: 8, name: 'Bug Hunter Level 1', icon: '2717692c7dca7289b35297c40d579667' },
  { flag: 64, name: 'HypeSquad Bravery', icon: '8a88d63823d8a71e9f4dfaf36e3a5ea' },
  { flag: 128, name: 'HypeSquad Brilliance', icon: '011940fd013da3f7fb926e4a1aa41192' },
  { flag: 256, name: 'HypeSquad Balance', icon: '3aa41de486fa12454c3761e8e223442e' },
  { flag: 512, name: 'Early Supporter', icon: '70607867684c742e65b919f36ceef43' },
  { flag: 16384, name: 'Verified Bot Developer', icon: '6df5892e0f35b051f8b61eace34f4967' },
  { flag: 131072, name: 'Active Developer', icon: '6bdc42827a38498929a4920da12695d' },
  { flag: 262144, name: 'Certified Moderator', icon: 'fee1624003e2fee35cb398e125dc479' },
  { flag: 8388608, name: 'Quest', icon: '51040c70d4f20a921ad6674ff86fc95c' },
  { flag: 16777216, name: 'Orbs', icon: '83d8a1eb09a8d64e59233eec5d4d5c2d' }
];

// Country flag emoji mapping (common countries)
const COUNTRY_FLAGS = {
  'US': '🇺🇸', 'GB': '🇬🇧', 'CA': '🇨🇦', 'AU': '🇦🇺',
  'DE': '🇩🇪', 'FR': '🇫🇷', 'IT': '🇮🇹', 'ES': '🇪🇸',
  'NL': '🇳🇱', 'BR': '🇧🇷', 'JP': '🇯🇵', 'KR': '🇰🇷',
  'CN': '🇨🇳', 'IN': '🇮🇳', 'RU': '🇷🇺', 'MX': '🇲🇽',
  'MA': '🇲🇦', 'EG': '🇪🇬', 'SA': '🇸🇦', 'AE': '🇦🇪',
  'TR': '🇹🇷', 'PL': '🇵🇱', 'SE': '🇸🇪', 'NO': '🇳🇴'
};

// ============================================
// Utility Functions
// ============================================

/**
 * Format time in seconds to MM:SS or HH:MM:SS
 */
function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${minutes}:${String(secs).padStart(2, '0')}`;
}

/**
 * Get elapsed time from timestamps
 */
function getElapsedTime(timestamps) {
  if (!timestamps || !timestamps.start) return 0;
  const start = new Date(timestamps.start).getTime();
  const now = Date.now();
  return Math.floor((now - start) / 1000);
}

/**
 * Get total duration for Spotify
 */
function getSpotifyDuration(timestamps) {
  if (!timestamps || !timestamps.start || !timestamps.end) return 0;
  const start = new Date(timestamps.start).getTime();
  const end = new Date(timestamps.end).getTime();
  return Math.floor((end - start) / 1000);
}

/**
 * Calculate Spotify progress percentage
 */
function getSpotifyProgress(timestamps) {
  if (!timestamps || !timestamps.start || !timestamps.end) return 0;
  const start = new Date(timestamps.start).getTime();
  const end = new Date(timestamps.end).getTime();
  const now = Date.now();
  const total = end - start;
  const elapsed = now - start;
  return Math.min(100, Math.max(0, (elapsed / total) * 100));
}

/**
 * Get country flag emoji from country code
 */
function getCountryFlag(countryCode) {
  if (!countryCode) return '';
  return COUNTRY_FLAGS[countryCode.toUpperCase()] || '';
}

// ============================================
// Update Functions
// ============================================

/**
 * Try to detect banner by attempting to load it from Discord CDN
 * This is a workaround when Lanyard doesn't provide banner data
 */
async function tryDetectBanner(userId, bannerEl) {
  if (!bannerEl) return;
  
  console.log('🔍 Attempting to detect banner for user:', userId);
  
  // Try common banner hash patterns (this is a workaround)
  // In reality, we need the actual banner hash from Discord API
  // But we can try a few common patterns or use a proxy service
  
  // Alternative: Use a CORS proxy to fetch from Discord API
  // Example: https://cors-anywhere.herokuapp.com/https://discord.com/api/v10/users/${userId}
  // But this requires the user to have a Discord bot token or use a public proxy
  
  // For now, we'll rely on Lanyard data
  // If banner is not in Lanyard, you'll need to:
  // 1. Use Discord API with bot token (server-side)
  // 2. Or manually set banner URL in configuration
}

/**
 * Update user avatar with decoration support
 */
function updateAvatar(data) {
  const avatarEl = document.getElementById('avatar');
  const avatarWrapper = document.querySelector('.avatar-wrapper');
  if (!avatarEl || !avatarWrapper) return;
  
  let avatarId = data.discord_user.avatar;
  const userId = data.discord_user.id;
  
  // If avatar is an object, extract the ID
  if (avatarId && typeof avatarId === 'object') {
    avatarId = avatarId.id || avatarId.asset;
  }
  
  // Update avatar image
  if (avatarId) {
    // Check if avatar is animated (gif)
    const isAnimated = avatarId.startsWith('a_');
    const extension = isAnimated ? 'gif' : 'png';
    const avatarUrl = `https://cdn.discordapp.com/avatars/${userId}/${avatarId}.${extension}?size=256`;
    
    console.log('Loading avatar from:', avatarUrl);
    
    avatarEl.onload = () => {
      console.log('Avatar loaded successfully');
    };
    
    avatarEl.onerror = () => {
      console.warn('Avatar failed to load, using default');
      const discriminator = data.discord_user.discriminator || '0';
      avatarEl.src = `https://cdn.discordapp.com/embed/avatars/${discriminator % 5}.png`;
    };
    
    avatarEl.src = avatarUrl;
  } else {
    const discriminator = data.discord_user.discriminator || '0';
    avatarEl.src = `https://cdn.discordapp.com/embed/avatars/${discriminator % 5}.png`;
  }
  
  // Update avatar decoration if available
  updateAvatarDecoration(data, avatarWrapper);
  
  // Update banner if available
  updateBanner(data);
  
  console.log('Avatar updated:', {
    avatarId: avatarId,
    userId: userId,
    hasDecoration: !!(data.discord_user.avatar_decoration || data.discord_user.decoration_data)
  });
}

/**
 * Update avatar decoration (Discord profile decorations)
 */
async function updateAvatarDecoration(data, avatarWrapper) {
  if (!avatarWrapper) return;
  
  const decorationEl = avatarWrapper.querySelector('.avatar-decoration-overlay');
  const userId = data.discord_user.id;
  
  // Remove existing decoration
  if (decorationEl) {
    decorationEl.remove();
  }
  
  // Check for avatar decoration in different possible formats
  let avatarDecoration = data.discord_user.avatar_decoration;
  
  // If avatar_decoration is an object, extract the asset
  if (avatarDecoration && typeof avatarDecoration === 'object') {
    avatarDecoration = avatarDecoration.asset || avatarDecoration.id || avatarDecoration;
  }
  
  // Also check for decoration_data
  if (!avatarDecoration && data.discord_user.decoration_data) {
    avatarDecoration = data.discord_user.decoration_data.asset || data.discord_user.decoration_data.id;
  }
  
  // Check in kv (key-value store) - Lanyard sometimes stores data here
  if (!avatarDecoration && data.kv) {
    avatarDecoration = data.kv.avatar_decoration || data.kv.decoration || data.kv.decoration_id;
    if (avatarDecoration) {
      console.log('Found decoration in kv:', avatarDecoration);
    }
  }
  
  // Also check all properties of discord_user for decoration
  if (!avatarDecoration) {
    const discordUser = data.discord_user;
    for (const key in discordUser) {
      if (key.toLowerCase().includes('decoration') || key.toLowerCase().includes('decor')) {
        console.log(`Found potential decoration field: ${key} =`, discordUser[key]);
        avatarDecoration = discordUser[key];
        if (typeof avatarDecoration === 'object') {
          avatarDecoration = avatarDecoration.asset || avatarDecoration.id || avatarDecoration;
        }
        break;
      }
    }
  }
  
  // Use manual decoration if configured and not found in data
  if (!avatarDecoration && MANUAL_PROFILE_CONFIG.decoration.enabled && MANUAL_PROFILE_CONFIG.decoration.id) {
    console.log('Using manual decoration ID from configuration');
    avatarDecoration = MANUAL_PROFILE_CONFIG.decoration.id;
  }
  
  // Add new decoration if available
  if (avatarDecoration) {
    console.log('🎨 Found avatar decoration:', avatarDecoration);
    const decorationImg = document.createElement('img');
    decorationImg.className = 'avatar-decoration-overlay';
    
    // Try different URL formats for decorations (using higher resolution for better quality)
    const decorationUrls = [
      `https://cdn.discordapp.com/avatar-decoration-presets/${avatarDecoration}.png?size=512`,
      `https://cdn.discordapp.com/avatar-decorations/${userId}/${avatarDecoration}.png?size=512`,
      `https://cdn.discordapp.com/avatar-decorations/${avatarDecoration}.png?size=512`,
      `https://cdn.discordapp.com/avatar-decoration-presets/${avatarDecoration}.png?size=256`,
      `https://cdn.discordapp.com/avatar-decorations/${userId}/${avatarDecoration}.png?size=256`,
      `https://cdn.discordapp.com/avatar-decoration-presets/${avatarDecoration}.png`
    ];
    
    let currentUrlIndex = 0;
    
    decorationImg.onload = () => {
      console.log('✅ Avatar decoration loaded successfully from:', decorationImg.src);
    };
    
    decorationImg.onerror = () => {
      // Try next URL format
      currentUrlIndex++;
      if (currentUrlIndex < decorationUrls.length) {
        console.log(`🔄 Trying decoration URL ${currentUrlIndex + 1}/${decorationUrls.length}:`, decorationUrls[currentUrlIndex]);
        decorationImg.src = decorationUrls[currentUrlIndex];
      } else {
        console.warn('❌ Failed to load avatar decoration from all URL formats');
        decorationImg.remove();
      }
    };
    
    decorationImg.src = decorationUrls[0];
    decorationImg.alt = 'Avatar Decoration';
    avatarWrapper.appendChild(decorationImg);
  } else {
    console.log('ℹ️ No avatar decoration found in Lanyard data');
    console.log('💡 Note: Lanyard API may not include decoration data. You may need to fetch it from Discord API directly.');
  }
}

/**
 * Update profile banner from Lanyard/Discord data
 */
function updateBanner(data) {
  const bannerEl = document.getElementById('profile-banner');
  if (!bannerEl) {
    console.warn('Banner element not found');
    return;
  }
  
  const userId = data.discord_user.id;
  let bannerId = data.discord_user.banner;
  const bannerColor = data.discord_user.banner_color;
  
  console.log('📋 Banner data from Lanyard:', {
    userId: userId,
    bannerId: bannerId,
    bannerColor: bannerColor,
    bannerType: typeof bannerId,
    fullDiscordUser: data.discord_user
  });
  
  // Reset banner styles
  bannerEl.style.backgroundImage = '';
  bannerEl.style.backgroundSize = '';
  bannerEl.style.backgroundPosition = '';
  bannerEl.style.background = '';
  
  // If banner is an object, extract the ID
  if (bannerId && typeof bannerId === 'object') {
    bannerId = bannerId.id || bannerId.asset || bannerId;
    console.log('Extracted banner ID from object:', bannerId);
  }
  
  // Also check in kv (key-value store) - Lanyard sometimes stores data here
  if (!bannerId && data.kv) {
    bannerId = data.kv.banner || data.kv.banner_id;
    if (bannerId) {
      console.log('Found banner in kv:', bannerId);
    }
  }
  
  // Use manual banner if configured and not found in data
  if (!bannerId && MANUAL_PROFILE_CONFIG.banner.enabled && MANUAL_PROFILE_CONFIG.banner.id) {
    console.log('Using manual banner ID from configuration');
    bannerId = MANUAL_PROFILE_CONFIG.banner.id;
  }
  
  if (bannerId && typeof bannerId === 'string' && bannerId.length > 0) {
    // Check if banner is animated (gif)
    const isAnimated = bannerId.startsWith('a_');
    // Try webp first (Discord's default), then png, then gif for animated
    const extensions = isAnimated ? ['gif', 'webp'] : ['webp', 'png'];
    
    // Try multiple sizes for better quality
    const bannerSizes = [1024, 600, 512];
    let currentSizeIndex = 0;
    let currentExtensionIndex = 0;
    
    const tryLoadBanner = (size, extension) => {
      const bannerUrl = `https://cdn.discordapp.com/banners/${userId}/${bannerId}.${extension}?size=${size}`;
      console.log(`🖼️ Loading banner from: ${bannerUrl}`);
      
      // Create image to test if it loads
      const testImg = new Image();
      testImg.crossOrigin = 'anonymous';
      
      testImg.onload = () => {
        console.log(`✅ Banner loaded successfully (size: ${size}, format: ${extension})`);
        bannerEl.style.backgroundImage = `url(${bannerUrl})`;
        bannerEl.style.backgroundSize = 'cover';
        bannerEl.style.backgroundPosition = 'center';
        bannerEl.style.backgroundRepeat = 'no-repeat';
        // Reduce overlay opacity if banner loads successfully
        const overlay = bannerEl.querySelector('.banner-overlay');
        if (overlay) {
          overlay.style.opacity = '0.2';
        }
      };
      
      testImg.onerror = () => {
        // Try next extension format
        currentExtensionIndex++;
        if (currentExtensionIndex < extensions.length) {
          console.log(`🔄 Trying banner format ${extensions[currentExtensionIndex]}...`);
          tryLoadBanner(size, extensions[currentExtensionIndex]);
        } else {
          // Try next size with first extension
          currentExtensionIndex = 0;
          currentSizeIndex++;
          if (currentSizeIndex < bannerSizes.length) {
            console.log(`🔄 Trying banner size ${bannerSizes[currentSizeIndex]}...`);
            tryLoadBanner(bannerSizes[currentSizeIndex], extensions[0]);
          } else {
            console.warn('❌ Banner failed to load with all sizes and formats, trying fallback');
            // Fallback to banner color or default
            if (bannerColor) {
              let color = bannerColor;
              if (typeof bannerColor === 'number') {
                color = '#' + bannerColor.toString(16).padStart(6, '0');
              }
              bannerEl.style.background = color;
              console.log('Using banner color:', color);
            } else {
              bannerEl.style.background = 'linear-gradient(135deg, #5865f2 0%, #9333ea 50%, #1db954 100%)';
              console.log('Using default gradient');
            }
          }
        }
      };
      
      testImg.src = bannerUrl;
    };
    
    tryLoadBanner(bannerSizes[0], extensions[0]);
  } else if (bannerColor) {
    // Use banner color if available
    console.log('Using banner color (no banner image):', bannerColor);
    // Convert hex color to CSS format if needed
    let color = bannerColor;
    if (typeof bannerColor === 'number') {
      color = '#' + bannerColor.toString(16).padStart(6, '0');
    }
    bannerEl.style.background = color;
  } else {
    // Default gradient based on user's accent color or default
    const accentColor = data.discord_user.accent_color;
    if (accentColor) {
      // Convert hex to RGB for gradient
      const hex = typeof accentColor === 'number' 
        ? accentColor.toString(16).padStart(6, '0')
        : accentColor.replace('#', '');
      const r = parseInt(hex.substr(0, 2), 16);
      const g = parseInt(hex.substr(2, 2), 16);
      const b = parseInt(hex.substr(4, 2), 16);
      bannerEl.style.background = `linear-gradient(135deg, rgba(${r}, ${g}, ${b}, 0.8) 0%, rgba(${r}, ${g}, ${b}, 0.6) 50%, rgba(${r}, ${g}, ${b}, 0.4) 100%)`;
      console.log('Using accent color for banner:', `rgb(${r}, ${g}, ${b})`);
    } else {
      bannerEl.style.background = 'linear-gradient(135deg, #5865f2 0%, #9333ea 50%, #1db954 100%)';
      console.log('Using default gradient for banner');
    }
  }
}

/**
 * Update username and global name
 * @param {Object} data - Lanyard API response data
 */
function updateUserInfo(data) {
  // Get DOM elements
  const usernameEl = document.getElementById('username');
  const globalNameEl = document.getElementById('global-name');
  const globalNameInlineEl = document.getElementById('global-name-inline');
  const profileLinkEl = document.getElementById('profile-link');
  const signalLinkEl = document.getElementById('signal-link');
  
  // Determine display name and username (manual override or Lanyard data or default)
  let displayName = '';
  let username = '';
  
  if (MANUAL_PROFILE_CONFIG.user.enabled) {
    // Use manual config
    displayName = MANUAL_PROFILE_CONFIG.user.displayName || 'User';
    username = MANUAL_PROFILE_CONFIG.user.username || 'user';
  } else if (data && data.discord_user) {
    // Use Lanyard data
    displayName = data.discord_user.global_name || data.discord_user.username || 'User';
    username = data.discord_user.username || 'user';
  } else {
    // Use defaults
    displayName = 'User';
    username = 'user';
  }
  
  // Update display name (main title)
  if (usernameEl) {
    usernameEl.textContent = displayName;
  } else {
    console.warn('Username element not found');
  }
  
  // Update inline username (next to display name)
  if (globalNameInlineEl) {
    globalNameInlineEl.textContent = `@${username}`;
    globalNameInlineEl.style.display = 'inline';
  }
  
  // Update legacy global-name element (for backward compatibility)
  if (globalNameEl) {
    globalNameEl.textContent = `@${username}`;
    globalNameEl.style.display = 'block';
  }
  
  // Update profile link
  if (profileLinkEl) {
    profileLinkEl.textContent = 'https://s1ad.xyz/';
    profileLinkEl.href = 'https://s1ad.xyz/';
  }
  
  // Update signal link
  if (signalLinkEl) {
    signalLinkEl.textContent = 'https://s1ad.xyz/';
    signalLinkEl.href = 'https://s1ad.xyz/';
  }
  
  // Log update for debugging
  if (MANUAL_PROFILE_CONFIG.user.enabled) {
    console.log('✅ User info updated with manual configuration:', {
      displayName,
      username
    });
  }
}

/**
 * Update location
 */
function updateLocation(data) {
  const locationEl = document.getElementById('location');
  if (locationEl) {
    locationEl.style.display = 'none';
  }
}

/**
 * Update custom status
 */
function updateCustomStatus(data) {
  const customStatusEl = document.getElementById('custom-status');
  const customActivity = data.activities?.find(a => a.type === 4);
  
  if (customStatusEl) {
    // Always show the status element
    customStatusEl.style.display = 'block';
    
    if (customActivity) {
      // Build status text with emoji if available
      let statusText = '';
      
      // Add emoji if present
      if (customActivity.emoji) {
        if (customActivity.emoji.id) {
          // Custom emoji - use Discord CDN
          const emojiUrl = `https://cdn.discordapp.com/emojis/${customActivity.emoji.id}.${customActivity.emoji.animated ? 'gif' : 'png'}`;
          statusText = `<img src="${emojiUrl}" alt="${customActivity.emoji.name || ''}" style="width: 20px; height: 20px; vertical-align: middle; margin-right: 6px; display: inline-block;">`;
        } else if (customActivity.emoji.name) {
          // Unicode emoji
          statusText = customActivity.emoji.name + ' ';
        }
      }
      
      // Add state text if available
      if (customActivity.state) {
        statusText += customActivity.state;
      }
      
      // Update element - show Discord status if available, otherwise keep default
      if (statusText.trim()) {
        customStatusEl.innerHTML = statusText;
      } else {
        // If custom activity exists but no text, keep default
        customStatusEl.textContent = 'All animals are equal but some animals are more equal than others';
      }
    } else {
      // Default text if no custom status from Discord
      customStatusEl.textContent = 'All animals are equal but some animals are more equal than others';
    }
  }
}

/**
 * Update status indicator
 */
function updateStatus(data) {
  const statusEl = document.getElementById('status-indicator');
  const status = data.discord_status || 'offline';
  
  // Remove all status classes
  statusEl.classList.remove('online', 'idle', 'dnd', 'offline');
  
  // Add current status class
  statusEl.classList.add(status);
  
  // Update color
  statusEl.style.background = STATUS_COLORS[status] || STATUS_COLORS.offline;
}

/**
 * Update badges (inline next to username)
 */
function updateBadges(data) {
  const badgesContainer = document.getElementById('badges-inline');
  badgesContainer.innerHTML = '';
  
  const flags = data.discord_user?.public_flags || 0;
  
  // Add Nitro badge if user has premium
  const premiumType = data.discord_user.premium_type;
  if (premiumType && premiumType > 0) {
    const nitroBadge = document.createElement('img');
    nitroBadge.className = 'badge-inline';
    nitroBadge.src = premiumType === 2 
      ? 'https://cdn.discordapp.com/badge-icons/dd43c3f0b3ae83e8b5c68482c6c8229e.png'
      : 'https://cdn.discordapp.com/badge-icons/fee62c6d9fe26ddfca8e6f65b3a3b4d3.png';
    nitroBadge.alt = premiumType === 2 ? 'Nitro' : 'Nitro Classic';
    nitroBadge.title = premiumType === 2 ? 'Nitro' : 'Nitro Classic';
    nitroBadge.onerror = () => nitroBadge.style.display = 'none';
    badgesContainer.appendChild(nitroBadge);
  }
  
  // Add Quest badge
  const questBadge = document.createElement('img');
  questBadge.className = 'badge-inline';
  questBadge.src = 'https://cdn.discordapp.com/badge-icons/7d9ae358c8c5e118768335dbe68b4fb8.png';
  questBadge.alt = 'Quest';
  questBadge.title = 'Quest';
  questBadge.onerror = () => questBadge.style.display = 'none';
  badgesContainer.appendChild(questBadge);
  
  // Add Orbs badge
  const orbsBadge = document.createElement('img');
  orbsBadge.className = 'badge-inline';
  orbsBadge.src = 'https://cdn.discordapp.com/badge-icons/83d8a1eb09a8d64e59233eec5d4d5c2d.png';
  orbsBadge.alt = 'Orbs';
  orbsBadge.title = 'Orbs';
  orbsBadge.onerror = () => orbsBadge.style.display = 'none';
  badgesContainer.appendChild(orbsBadge);
  
  // Add badges that user actually has
  DISCORD_BADGES.forEach(({ flag, name, icon }) => {
    if (flags & flag) {
      const badge = document.createElement('img');
      badge.className = 'badge-inline';
      badge.src = `https://cdn.discordapp.com/badge-icons/${icon}.png`;
      badge.alt = name;
      badge.title = name;
      badge.onerror = () => badge.style.display = 'none';
      badgesContainer.appendChild(badge);
    }
  });
}

/**
 * Update Spotify card using Lanyard data.spotify (Discord Spotify Rich Presence)
 * Uses data.spotify from Lanyard API, not data.activities
 */
function updateSpotify(data) {
  // Update current track card (merged with recently played)
  const currentTrackCard = document.getElementById('current-track-card');
  const currentTrackTitle = document.getElementById('current-track-title');
  const currentTrackArtist = document.getElementById('current-track-artist');
  const currentTrackAlbumCover = document.getElementById('current-track-album-cover');
  const historySeparator = document.getElementById('history-separator');
  
  // Use data.spotify from Lanyard API (not activities)
  const spotify = data.spotify;
  
  if (!spotify || !spotify.song) {
    // Hide current track card if no Spotify activity
    if (currentTrackCard) {
      currentTrackCard.style.display = 'none';
    }
    if (historySeparator) {
      historySeparator.style.display = 'none';
    }
    if (window.spotifyInterval) {
      clearInterval(window.spotifyInterval);
      window.spotifyInterval = null;
    }
    return;
  }
  
  // Show current track card
  if (currentTrackCard) {
    currentTrackCard.style.display = 'flex';
    
    // Add click handler to open track on Spotify
    if (spotify.track_id) {
      currentTrackCard.onclick = () => {
        window.open(`https://open.spotify.com/track/${spotify.track_id}`, '_blank');
      };
      currentTrackCard.style.cursor = 'pointer';
    }
  }
  
  // Show history separator if there are saved tracks
  const savedTracks = loadRecentlyPlayedTracks();
  if (historySeparator && savedTracks.length > 0) {
    historySeparator.style.display = 'flex';
  }
  
  // Update album cover
  if (currentTrackAlbumCover && spotify.album_art_url) {
    currentTrackAlbumCover.src = spotify.album_art_url;
    currentTrackAlbumCover.onerror = () => {
      currentTrackAlbumCover.src = 'https://via.placeholder.com/80/1a1a1a/ffffff?text=♪';
    };
  }
  
  // Update song title
  if (currentTrackTitle) {
    currentTrackTitle.textContent = spotify.song;
  }
  
  // Update artist name
  if (currentTrackArtist) {
    currentTrackArtist.textContent = spotify.artist || 'Unknown Artist';
  }
}

/**
 * Update Spotify progress bar and time using spotify.timestamps.start and end
 * Calculates live progress based on current time
 */
function updateSpotifyProgressLive(timestamps) {
  if (!timestamps || !timestamps.start || !timestamps.end) return;
  
  const progressBar = document.getElementById('spotify-progress-bar');
  const elapsedEl = document.getElementById('spotify-elapsed');
  const totalEl = document.getElementById('spotify-total');
  
  // Check if elements exist before updating
  if (!progressBar || !elapsedEl || !totalEl) return;
  
  const now = Date.now();
  const start = timestamps.start;
  const end = timestamps.end;
  
  // Calculate elapsed time (current time - start time)
  const elapsed = Math.max(0, Math.floor((now - start) / 1000));
  
  // Calculate total duration (end time - start time)
  const total = Math.max(0, Math.floor((end - start) / 1000));
  
  // Calculate progress percentage (0-100)
  const progress = total > 0 ? Math.min(100, Math.max(0, (elapsed / total) * 100)) : 0;
  
  // Update progress bar width
  progressBar.style.width = `${progress}%`;
  
  // Update time displays
  elapsedEl.textContent = formatTime(elapsed);
  totalEl.textContent = formatTime(total);
}

/**
 * Save recently played tracks to localStorage
 * @param {Array} tracks - Array of track objects
 */
function saveRecentlyPlayedTracks(tracks) {
  try {
    const tracksToSave = tracks.slice(0, 20); // Save up to 20 tracks
    localStorage.setItem('recentlyPlayedTracks', JSON.stringify(tracksToSave));
    console.log('✅ Saved recently played tracks to localStorage:', tracksToSave.length);
  } catch (error) {
    console.warn('❌ Failed to save tracks to localStorage:', error);
  }
}

/**
 * Load recently played tracks from localStorage
 * @returns {Array} Array of track objects
 */
function loadRecentlyPlayedTracks() {
  try {
    const saved = localStorage.getItem('recentlyPlayedTracks');
    if (saved) {
      const tracks = JSON.parse(saved);
      console.log('✅ Loaded recently played tracks from localStorage:', tracks.length);
      return tracks;
    }
  } catch (error) {
    console.warn('❌ Failed to load tracks from localStorage:', error);
  }
  return [];
}

/**
 * Load and display saved recently played tracks on page load
 */
function loadSavedRecentlyPlayedTracks() {
  const scrollContainer = document.getElementById('recently-played-scroll');
  if (!scrollContainer) return;
  
  const savedTracks = loadRecentlyPlayedTracks();
  
  if (savedTracks.length > 0) {
    // Clear container
    scrollContainer.innerHTML = '';
    
    // Render saved tracks (limit to 10 for display)
    savedTracks.slice(0, 10).forEach(track => {
      const trackElement = createRecentlyPlayedTrack(track);
      scrollContainer.appendChild(trackElement);
    });
    
    console.log('✅ Displayed saved recently played tracks:', savedTracks.length);
  }
}

/**
 * Check if two tracks are the same
 * @param {Object} track1 - First track
 * @param {Object} track2 - Second track
 * @returns {boolean} True if tracks are the same
 */
function isSameTrack(track1, track2) {
  // Compare by name and artist, or by spotifyUrl if available
  if (track1.spotifyUrl && track2.spotifyUrl) {
    return track1.spotifyUrl === track2.spotifyUrl;
  }
  return track1.name === track2.name && track1.artist === track2.artist;
}

/**
 * Update Recently Played section
 * Uses Lanyard data.spotify or fetches from Spotify Web API
 * Saves tracks to localStorage for persistence
 */
async function updateRecentlyPlayed(data) {
  const scrollContainer = document.getElementById('recently-played-scroll');
  if (!scrollContainer) return;
  
  // Load saved tracks from localStorage
  let tracks = loadRecentlyPlayedTracks();
  
  // Get current Spotify track from Lanyard
  let currentTrack = null;
  let currentTrackId = null;
  if (data.spotify && data.spotify.song) {
    currentTrack = {
      name: data.spotify.song,
      artist: data.spotify.artist,
      albumArt: data.spotify.album_art_url,
      spotifyUrl: data.spotify.track_id 
        ? `https://open.spotify.com/track/${data.spotify.track_id}`
        : null,
      timestamp: Date.now() // Add timestamp for sorting
    };
    currentTrackId = data.spotify.track_id;
  }
  
  // Option 2: Try to fetch from Spotify Web API if token is available
  const spotifyToken = window.SPOTIFY_ACCESS_TOKEN;
  if (spotifyToken && !currentTrack) {
    try {
      const apiTracks = await fetchSpotifyRecentlyPlayed(spotifyToken);
      if (apiTracks.length > 0) {
        // Use the first track from API as current
        currentTrack = {
          ...apiTracks[0],
          timestamp: Date.now()
        };
      }
    } catch (error) {
      console.warn('Failed to fetch from Spotify API, using Lanyard data:', error);
    }
  }
  
  // If we have a current track, add it to the list (avoid duplicates)
  if (currentTrack) {
    // Check if this track already exists in the list
    const existingIndex = tracks.findIndex(t => isSameTrack(t, currentTrack));
    
    if (existingIndex !== -1) {
      // Update existing track with latest data and timestamp
      tracks[existingIndex] = { ...currentTrack, timestamp: Date.now() };
    } else {
      // Add new track at the beginning
      tracks.unshift(currentTrack);
    }
    
    // Sort by timestamp (newest first) and limit to 20
    tracks = tracks
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
      .slice(0, 20);
    
    // Save updated tracks to localStorage
    saveRecentlyPlayedTracks(tracks);
  }
  
  // Clear container
  scrollContainer.innerHTML = '';
  
  // Filter out current track from history list (to avoid duplication)
  const historyTracks = tracks.filter(track => {
    if (currentTrackId && track.spotifyUrl) {
      return !track.spotifyUrl.includes(currentTrackId);
    }
    if (currentTrack) {
      return !(track.name === currentTrack.name && track.artist === currentTrack.artist);
    }
    return true;
  });
  
  // Show empty state if no history tracks
  if (historyTracks.length === 0) {
    scrollContainer.innerHTML = `
      <div class="recently-played-empty">
        No recently played tracks available
      </div>
    `;
    return;
  }
  
  // Render history tracks (limit to 10 for display)
  historyTracks.slice(0, 10).forEach(track => {
    const trackElement = createRecentlyPlayedTrack(track);
    scrollContainer.appendChild(trackElement);
  });
}

/**
 * Create a recently played track element
 */
function createRecentlyPlayedTrack(track) {
  const trackDiv = document.createElement('div');
  trackDiv.className = 'recently-played-track';
  
  const coverDiv = document.createElement('div');
  coverDiv.className = 'recently-played-cover';
  
  const img = document.createElement('img');
  img.src = track.albumArt || 'https://via.placeholder.com/160/1a1a1a/ffffff?text=♪';
  img.alt = track.name;
  img.onerror = () => {
    img.src = 'https://via.placeholder.com/160/1a1a1a/ffffff?text=♪';
  };
  
  const badgeDiv = document.createElement('div');
  badgeDiv.className = 'recently-played-spotify-badge';
  badgeDiv.innerHTML = `
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.84-.179-.84-.66 0-.36.24-.66.54-.779 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.242 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.559.3z"/>
    </svg>
  `;
  
  coverDiv.appendChild(img);
  coverDiv.appendChild(badgeDiv);
  
  const infoDiv = document.createElement('div');
  infoDiv.className = 'recently-played-info';
  
  const trackName = document.createElement('p');
  trackName.className = 'recently-played-track-name';
  trackName.textContent = track.name || 'Unknown Track';
  
  const artistName = document.createElement('p');
  artistName.className = 'recently-played-artist-name';
  artistName.textContent = track.artist || 'Unknown Artist';
  
  infoDiv.appendChild(trackName);
  infoDiv.appendChild(artistName);
  
  trackDiv.appendChild(coverDiv);
  trackDiv.appendChild(infoDiv);
  
  // Add click handler to open on Spotify
  if (track.spotifyUrl) {
    trackDiv.onclick = () => {
      window.open(track.spotifyUrl, '_blank');
    };
  }
  
  return trackDiv;
}

/**
 * Fetch recently played tracks from Spotify Web API
 * Note: Requires Spotify API access token
 */
async function fetchSpotifyRecentlyPlayed(accessToken) {
  try {
    const response = await fetch('https://api.spotify.com/v1/me/player/recently-played?limit=10', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    
    if (!response.ok) {
      throw new Error(`Spotify API error: ${response.status}`);
    }
    
    const data = await response.json();
    return data.items.map(item => ({
      name: item.track.name,
      artist: item.track.artists[0]?.name || 'Unknown Artist',
      albumArt: item.track.album.images[0]?.url || '',
      spotifyUrl: item.track.external_urls.spotify
    }));
  } catch (error) {
    console.warn('Failed to fetch Spotify recently played:', error);
    return [];
  }
}

/**
 * Update game/application activity card (Play With Me)
 */
function updateGameActivity(data) {
  const gameCard = document.getElementById('game-card');
  if (!gameCard) return; // Exit if card doesn't exist
  
  const gameActivity = data.activities?.find(a => 
    a.type === 0 && a.name !== 'Spotify'
  );
  
  if (gameActivity) {
    // Show game card
    gameCard.style.display = 'block';
    
    // Update username
    const username = data.discord_user.username;
    const discriminator = data.discord_user.discriminator;
    const playUsername = document.getElementById('play-username');
    if (playUsername) {
      playUsername.textContent = discriminator && discriminator !== '0' 
        ? `${username}#${discriminator}` 
        : username;
    }
    
    // Update game title
    const gameTitleEl = document.getElementById('game-title');
    if (gameTitleEl) {
      gameTitleEl.textContent = gameActivity.name || 'Unknown Application';
    }
    
    // Extract rank and ELO from details/state
    const details = gameActivity.details || '';
    const state = gameActivity.state || '';
    const fullText = `${details} ${state}`.toLowerCase();
    
    // Try to extract rank
    const rankMatch = fullText.match(/(immortal|radiant|diamond|platinum|gold|silver|bronze|iron)\s*(\d+)?/i);
    if (rankMatch) {
      const rankText = rankMatch[0].toUpperCase();
      const rankEl = document.getElementById('game-rank');
      if (rankEl) {
        rankEl.textContent = rankText;
      }
    } else {
      // Default rank
      const rankEl = document.getElementById('game-rank');
      if (rankEl) {
        rankEl.textContent = 'IMMORTAL 1';
      }
    }
    
    // Try to extract RR
    const rrMatch = fullText.match(/(\d+)\s*rr/i) || details.match(/(\d+)\s*rr/i) || state.match(/(\d+)\s*rr/i);
    if (rrMatch) {
      const rrEl = document.getElementById('rank-rr');
      if (rrEl) {
        rrEl.textContent = `${rrMatch[1]} RR`;
      }
    } else {
      const rrEl = document.getElementById('rank-rr');
      if (rrEl) {
        rrEl.textContent = '45 RR';
      }
    }
    
    // Try to extract ELO
    const eloMatch = fullText.match(/elo[:\s]*(\d+)/i) || details.match(/(\d{4,5})/);
    if (eloMatch) {
      const eloEl = document.getElementById('game-elo');
      if (eloEl) {
        eloEl.textContent = eloMatch[1];
      }
    } else {
      const eloEl = document.getElementById('game-elo');
      if (eloEl) {
        eloEl.textContent = '2145';
      }
    }
    
    // Update game icon
    const gameIcon = document.getElementById('game-icon');
    if (gameIcon && gameActivity.assets && gameActivity.assets.small_image) {
      const imageKey = gameActivity.assets.small_image;
      const imageUrl = imageKey.startsWith('mp:external/')
        ? imageKey.replace('mp:external/', 'https://media.discordapp.net/external/')
        : `https://cdn.discordapp.com/app-assets/${gameActivity.application_id}/${imageKey}.png`;
      const iconImg = document.createElement('img');
      iconImg.src = imageUrl;
      iconImg.style.width = '100%';
      iconImg.style.height = '100%';
      iconImg.style.objectFit = 'cover';
      iconImg.style.borderRadius = '50%';
      iconImg.onerror = () => {
        gameIcon.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 12c0 .83-.67 1.5-1.5 1.5s-1.5-.67-1.5-1.5.67-1.5 1.5-1.5 1.5.67 1.5 1.5zm4-4c0 .83-.67 1.5-1.5 1.5S18 8.83 18 8s.67-1.5 1.5-1.5S21 7.17 21 8zm-5-1.5c0 .83-.67 1.5-1.5 1.5s-1.5-.67-1.5-1.5.67-1.5 1.5-1.5 1.5.67 1.5 1.5zM6.5 8c0 .83-.67 1.5-1.5 1.5S3.5 8.83 3.5 8 4.17 6.5 5 6.5 6.5 7.17 6.5 8zm-1 4c0 .83-.67 1.5-1.5 1.5S2 12.83 2 12s.67-1.5 1.5-1.5S5 11.17 5 12zm7.5-2c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm0 10c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z"/></svg>';
      };
      gameIcon.innerHTML = '';
      gameIcon.appendChild(iconImg);
    }
    
    // Copy username button
    const copyBtn = document.getElementById('copy-username-btn');
    if (copyBtn) {
      copyBtn.onclick = () => {
        const text = playUsername.textContent;
        navigator.clipboard.writeText(text).then(() => {
          copyBtn.style.color = '#1db954';
          setTimeout(() => {
            copyBtn.style.color = '';
          }, 1000);
        });
      };
    }
  } else {
    gameCard.style.display = 'none';
  }
}

/**
 * Update social links
 */
function updateSocialLinks(data) {
  const discordLink = document.getElementById('discord-link');
  const userId = data.discord_user.id;
  if (discordLink) {
    discordLink.href = `https://discord.com/users/${userId}`;
  }
  
  // Update other social links here
  // Example:
  // const githubLink = document.querySelector('.social-link[title="GitHub"]');
  // if (githubLink) githubLink.href = 'https://github.com/yourusername';
  
  // const twitchLink = document.querySelector('.social-link[title="Twitch"]');
  // if (twitchLink) twitchLink.href = 'https://twitch.tv/yourusername';
}

/**
 * Update connections section with icon-only buttons
 */
function updateConnections(data) {
  const connectionsGrid = document.getElementById('connections-grid');
  if (!connectionsGrid) return;
  
  // Clear existing connections
  connectionsGrid.innerHTML = '';
  
  // Define connections with their icons and links
  const connections = [
    {
      name: 'Discord',
      icon: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/discord.svg',
      url: `https://discord.com/users/${data.discord_user?.id || ''}`
    },
    {
      name: 'GitHub',
      icon: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/github.svg',
      url: 'https://github.com'
    },
    {
      name: 'Spotify',
      icon: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/spotify.svg',
      url: 'https://open.spotify.com/user/31sghljdnyet2uzu2vqqxpc2brhu?si=c65dababea564a41'
    },
    {
      name: 'TikTok',
      icon: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/tiktok.svg',
      url: 'https://tiktok.com'
    },
    {
      name: 'Instagram',
      icon: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/instagram.svg',
      url: 'https://instagram.com'
    },
    {
      name: 'X',
      icon: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/x.svg',
      url: 'https://x.com'
    }
  ];
  
  // Create connection cards
  connections.forEach(connection => {
    const card = document.createElement('a');
    card.className = 'connection-card';
    card.href = connection.url;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    card.title = connection.name;
    
    const icon = document.createElement('img');
    icon.className = 'connection-icon';
    icon.src = connection.icon;
    icon.alt = connection.name;
    icon.onerror = () => {
      // Fallback to SVG if icon fails to load
      icon.style.display = 'none';
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('width', '24');
      svg.setAttribute('height', '24');
      svg.style.fill = 'currentColor';
      svg.style.color = '#ffffff';
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z');
      svg.appendChild(path);
      card.appendChild(svg);
    };
    
    card.appendChild(icon);
    connectionsGrid.appendChild(card);
  });
}

/**
 * Update profile activity card (inside profile card - ACTIVITIES section)
 */
function updateProfileActivity(data) {
  const activityCard = document.getElementById('profile-activity-card');
  const activitiesSection = document.getElementById('profile-activities-section');
  const activityNameEl = document.getElementById('profile-activity-name');
  const activityDetailsEl = document.getElementById('profile-activity-details');
  const activityStateEl = document.getElementById('profile-activity-state');
  const activityIconEl = document.getElementById('profile-activity-icon');
  const activityIconOverlayEl = document.getElementById('profile-activity-icon-overlay');
  
  // Check if there are any activities
  let hasActivity = false;
  let vsCodeActivity = null;
  
  if (data && data.activities && Array.isArray(data.activities) && data.activities.length > 0) {
    // Find VS Code activity or any activity
    vsCodeActivity = data.activities.find(a => 
      a.type === 0 && 
      a.name && 
      (a.name === 'Visual Studio Code' || a.name.includes('Visual Studio') || a.name.includes('Code'))
    );
    
    // If no VS Code, try to find any activity
    if (!vsCodeActivity) {
      vsCodeActivity = data.activities.find(a => a.type === 0 && a.name);
    }
    
    hasActivity = !!vsCodeActivity;
  }
  
  // Show or hide activities section based on activity existence
  if (activitiesSection) {
    activitiesSection.style.display = hasActivity ? 'block' : 'none';
  }
  
  if (!hasActivity || !vsCodeActivity) {
    // Hide activity card if no activity
    if (activityCard) {
      activityCard.style.display = 'none';
    }
    return;
  }
  
  // Show activity card
  if (activityCard) {
    activityCard.style.display = 'flex';
  }
  
  // Get activity data
  const activityName = vsCodeActivity.name || 'Visual Studio Code';
  const activityDetails = vsCodeActivity.details || '';
  const activityState = vsCodeActivity.state || '';
  const hasWorkspaceState = activityState && activityState.toLowerCase().includes('workspace');
    
  // Update with real data
  if (activityNameEl) {
    activityNameEl.textContent = activityName;
  }
  
  if (activityDetailsEl) {
    if (activityDetails) {
      activityDetailsEl.textContent = activityDetails;
      activityDetailsEl.style.display = 'block';
    } else {
      activityDetailsEl.style.display = 'none';
    }
  }
  
  if (activityStateEl) {
    if (activityState) {
      activityStateEl.textContent = activityState;
      activityStateEl.style.display = hasWorkspaceState ? 'flex' : 'none';
    } else {
      activityStateEl.style.display = 'none';
    }
  }
  
  // Update icon with real data
  if (activityIconEl && vsCodeActivity.assets && vsCodeActivity.assets.large_image) {
      const imageKey = vsCodeActivity.assets.large_image;
      let imageUrl = '';
      
      if (imageKey.startsWith('mp:external/')) {
        imageUrl = imageKey.replace('mp:external/', 'https://media.discordapp.net/external/');
      } else if (vsCodeActivity.application_id) {
        imageUrl = `https://cdn.discordapp.com/app-assets/${vsCodeActivity.application_id}/${imageKey}.png`;
      } else {
        imageUrl = `https://cdn.discordapp.com/app-assets/383226320970055681/${imageKey}.png`;
      }
      
      const iconImg = document.createElement('img');
      iconImg.src = imageUrl;
      iconImg.alt = 'Visual Studio Code';
      iconImg.style.width = '100%';
      iconImg.style.height = '100%';
      iconImg.style.objectFit = 'cover';
      iconImg.style.borderRadius = '12px';
      
      iconImg.onload = () => {
        console.log('✅ Profile activity icon loaded from Discord CDN:', imageUrl);
      };
      
      iconImg.onerror = () => {
        console.warn('⚠️ Failed to load profile activity icon from Discord CDN, using fallback');
        activityIconEl.innerHTML = `
          <svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M126.73 18.11l-20.88-15.6a10.37 10.37 0 0 0-12.73.84L38.92 47.5 15.3 30.7a3.33 3.33 0 0 0-4.24 5.1l25.2 19.44L11.06 74.8a3.33 3.33 0 0 0 0 5.23l25.2 19.44L11.06 119.9a3.33 3.33 0 0 0 4.24 5.1l23.62-16.8 54.2 44.15a10.34 10.34 0 0 0 12.73.84l20.88-15.6a10.34 10.34 0 0 0 3.82-11.5l-9.2-40.48 9.2-40.48a10.34 10.34 0 0 0-3.82-11.5z" fill="#007ACC"/>
          </svg>
        `;
      };
      
      activityIconEl.innerHTML = '';
      activityIconEl.appendChild(iconImg);
      
    // Small overlay icon - Show cube icon if workspace state exists
    if (activityIconOverlayEl) {
      // Check if there's a workspace state or small_image
      const hasSmallImage = vsCodeActivity.assets && vsCodeActivity.assets.small_image;
      
      // Always clear first
      activityIconOverlayEl.innerHTML = '';
      
      if (hasSmallImage) {
        // Use small_image if available
        const smallImageKey = vsCodeActivity.assets.small_image;
        let smallImageUrl = '';
        
        if (smallImageKey.startsWith('mp:external/')) {
          smallImageUrl = smallImageKey.replace('mp:external/', 'https://media.discordapp.net/external/');
        } else if (vsCodeActivity.application_id) {
          smallImageUrl = `https://cdn.discordapp.com/app-assets/${vsCodeActivity.application_id}/${smallImageKey}.png`;
        }
        
        if (smallImageUrl) {
          const overlayImg = document.createElement('img');
          overlayImg.src = smallImageUrl;
          overlayImg.alt = '';
          overlayImg.style.width = '100%';
          overlayImg.style.height = '100%';
          overlayImg.style.objectFit = 'cover';
          overlayImg.style.borderRadius = '4px';
          
          activityIconOverlayEl.appendChild(overlayImg);
          activityIconOverlayEl.style.display = 'flex';
        } else if (hasWorkspaceState) {
          // Show cube icon if workspace state exists but no small_image
          activityIconOverlayEl.style.display = 'flex';
        } else {
          activityIconOverlayEl.style.display = 'none';
        }
      } else if (hasWorkspaceState) {
        // Show cube icon if workspace state exists (using CSS ::before)
        activityIconOverlayEl.style.display = 'flex';
      } else {
        activityIconOverlayEl.style.display = 'none';
      }
    }
  } else if (activityIconEl) {
    // Fallback if no assets - use default VS Code icon
    activityIconEl.innerHTML = `
      <svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M126.73 18.11l-20.88-15.6a10.37 10.37 0 0 0-12.73.84L38.92 47.5 15.3 30.7a3.33 3.33 0 0 0-4.24 5.1l25.2 19.44L11.06 74.8a3.33 3.33 0 0 0 0 5.23l25.2 19.44L11.06 119.9a3.33 3.33 0 0 0 4.24 5.1l23.62-16.8 54.2 44.15a10.34 10.34 0 0 0 12.73.84l20.88-15.6a10.34 10.34 0 0 0 3.82-11.5l-9.2-40.48 9.2-40.48a10.34 10.34 0 0 0-3.82-11.5z" fill="#007ACC"/>
      </svg>
    `;
    // Show cube icon if workspace state exists
    if (activityIconOverlayEl && hasWorkspaceState) {
      activityIconOverlayEl.style.display = 'flex';
    } else if (activityIconOverlayEl) {
      activityIconOverlayEl.style.display = 'none';
    }
  }
}

/* Removed unused updateCurrentlyPlaying, showVSCodeActivity, showSpotifyActivity, showGameActivity functions */


/**
 * Add 3D tilt effect to profile card
 */
function initTiltEffect() {
  const card = document.getElementById('profile-card');
  if (!card) return;
  
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = (y - centerY) / 20;
    const rotateY = (centerX - x) / 20;
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });
  
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
  });
}

// ============================================
// Main Load Function
// ============================================

let lanyardSocket = null;
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 5;

/**
 * Update all UI components with Lanyard data
 */
function updateAllComponents(data) {
  // Always update user info, even if data is incomplete
  updateUserInfo(data);
  
  if (!data || !data.discord_user) {
    console.warn('Invalid data structure from Lanyard - using defaults');
    // Set default avatar and status
    const avatarEl = document.getElementById('avatar');
    if (avatarEl && !avatarEl.src) {
      avatarEl.src = 'https://cdn.discordapp.com/embed/avatars/0.png';
    }
    const statusEl = document.getElementById('status-indicator');
    if (statusEl) {
      statusEl.classList.add('offline');
    }
    return;
  }
  
  // Log detailed data for debugging
  console.log('📊 Lanyard Data Structure:', {
    userId: data.discord_user.id,
    username: data.discord_user.username,
    hasAvatar: !!data.discord_user.avatar,
    avatar: data.discord_user.avatar,
    hasBanner: !!data.discord_user.banner,
    banner: data.discord_user.banner,
    bannerColor: data.discord_user.banner_color,
    hasDecoration: !!(data.discord_user.avatar_decoration || data.discord_user.decoration_data),
    avatar_decoration: data.discord_user.avatar_decoration,
    decoration_data: data.discord_user.decoration_data,
    accentColor: data.discord_user.accent_color,
    fullDiscordUser: data.discord_user
  });
  
  // Update avatar first (includes decoration and banner)
  updateAvatar(data);
  
  // Update other components (user info already updated at start of function)
  updateLocation(data);
  // updateCustomStatus(data); // Disabled - Discord status removed
  updateStatus(data);
  updateBadges(data);
  updateSpotify(data);
  // updateGameActivity(data); // Disabled - Game card removed
  updateSocialLinks(data);
  updateConnections(data);
  updateRecentlyPlayed(data);
  updateProfileActivity(data);
  
  // Remove loading state
  const profileCard = document.getElementById('profile-card');
  if (profileCard) {
    profileCard.classList.remove('loading');
  }
  
  console.log('✅ All components updated from Lanyard data');
}

/**
 * Fetch Discord user data directly from Discord API (for banner and decoration)
 * Note: This requires CORS proxy or server-side implementation
 */
async function fetchDiscordUserData(userId) {
  try {
    // Try to fetch from Discord API via CORS proxy
    // Note: Discord API requires authentication, so this might not work directly
    // You may need to implement this server-side or use a proxy
    
    // For now, we'll rely on Lanyard data
    // If Lanyard doesn't provide banner/decoration, we can't fetch them directly
    // due to CORS restrictions
    
    console.log('Discord API direct fetch not available (CORS restrictions)');
    return null;
  } catch (error) {
    console.warn('Failed to fetch Discord user data:', error);
    return null;
  }
}

/**
 * Fetch and update Discord presence data via REST API
 */
async function loadPresence() {
  try {
    console.log(`🔍 Fetching Lanyard data for user: ${USER_ID}`);
    const startTime = performance.now();
    
    const response = await fetch(`https://api.lanyard.rest/v1/users/${USER_ID}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      cache: 'no-cache'
    });
    
    const fetchTime = performance.now() - startTime;
    console.log(`⏱️ Lanyard API response time: ${fetchTime.toFixed(2)}ms`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    if (!result.success) {
      console.error('❌ Lanyard API returned unsuccessful response:', result);
      if (result.error) {
        console.error('Error details:', result.error);
      }
      return;
    }
    
    const { data } = result;
    
    if (!data) {
      console.error('❌ No data received from Lanyard API');
      return;
    }
    
    // Log full data structure for debugging
    console.log('📦 Full Lanyard Response:', result);
    console.log('👤 Discord User Object:', data.discord_user);
    console.log('🔑 All Keys in discord_user:', Object.keys(data.discord_user || {}));
    console.log('📋 All Keys in data:', Object.keys(data || {}));
    
    // Check if banner/decoration exist in data
    if (data.discord_user) {
      console.log('📊 Banner & Decoration Check:');
      console.log('  - Banner exists:', !!data.discord_user.banner, 'Value:', data.discord_user.banner);
      console.log('  - Banner color exists:', !!data.discord_user.banner_color, 'Value:', data.discord_user.banner_color);
      console.log('  - Avatar decoration exists:', !!data.discord_user.avatar_decoration, 'Value:', data.discord_user.avatar_decoration);
      console.log('  - Decoration data exists:', !!data.discord_user.decoration_data, 'Value:', data.discord_user.decoration_data);
      console.log('  - Accent color:', data.discord_user.accent_color);
      
      // Check kv store
      if (data.kv) {
        console.log('  - KV store keys:', Object.keys(data.kv));
        console.log('  - KV store:', data.kv);
      }
      
      // Check activities
      if (data.activities && data.activities.length > 0) {
        console.log('  - Activities count:', data.activities.length);
        data.activities.forEach((activity, index) => {
          console.log(`    Activity ${index + 1}:`, activity.name, activity.type);
        });
      }
    }
    
    updateAllComponents(data);
    
    // If banner/decoration not found, show helpful message
    if (data.discord_user && !data.discord_user.banner && !data.discord_user.banner_color) {
      console.warn('⚠️ Banner not found in Lanyard data. Lanyard API may not include banner information.');
      console.info('💡 Solution: Use Discord API directly with bot token (requires server-side implementation)');
      console.info('💡 Or configure MANUAL_PROFILE_CONFIG.banner in script.js if you know your banner hash');
    }
    
    if (data.discord_user && !data.discord_user.avatar_decoration && !data.discord_user.decoration_data) {
      console.warn('⚠️ Avatar decoration not found in Lanyard data.');
      console.info('💡 Solution: Use Discord API directly with bot token (requires server-side implementation)');
      console.info('💡 Or configure MANUAL_PROFILE_CONFIG.decoration in script.js if you know your decoration ID');
    }
    
    console.log('✅ Lanyard data loaded successfully');
    
  } catch (error) {
    console.error('❌ Error loading Discord presence:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    
    // Show error state - use default values instead of "Error Loading"
    const usernameEl = document.getElementById('username');
    if (usernameEl && usernameEl.textContent === 'Loading...') {
      // Use manual config if available, otherwise show default
      if (MANUAL_PROFILE_CONFIG.user.enabled && MANUAL_PROFILE_CONFIG.user.displayName) {
        usernameEl.textContent = MANUAL_PROFILE_CONFIG.user.displayName;
      } else {
        usernameEl.textContent = 'User';
      }
    }
    
    // Retry after 5 seconds
    console.log('🔄 Retrying in 5 seconds...');
    setTimeout(loadPresence, 5000);
  }
}

/**
 * Connect to Lanyard WebSocket for real-time updates
 */
function connectLanyardWebSocket() {
  if (lanyardSocket && lanyardSocket.readyState === WebSocket.OPEN) {
    return; // Already connected
  }
  
  try {
    lanyardSocket = new WebSocket('wss://api.lanyard.rest/socket');
    
    lanyardSocket.onopen = () => {
      console.log('✅ Connected to Lanyard WebSocket');
      reconnectAttempts = 0;
      
      // Wait a bit before subscribing to ensure connection is stable
      setTimeout(() => {
        // Subscribe to user presence
        const subscribeMessage = {
          op: 2,
          d: {
            subscribe_to_id: USER_ID
          }
        };
        console.log('📡 Subscribing to user:', USER_ID);
        lanyardSocket.send(JSON.stringify(subscribeMessage));
      }, 100);
    };
    
    lanyardSocket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        
        console.log('📨 Lanyard WebSocket message:', message);
        
        if (message.op === 1) {
          // Heartbeat - respond with op 1
          console.log('💓 Lanyard heartbeat received');
          if (lanyardSocket && lanyardSocket.readyState === WebSocket.OPEN) {
            lanyardSocket.send(JSON.stringify({ op: 1 }));
          }
        } else if (message.op === 0) {
          // Event (presence update)
          if (message.t === 'INIT_STATE' || message.t === 'PRESENCE_UPDATE') {
            const data = message.d;
            if (data) {
              console.log('🔄 Updating from Lanyard WebSocket:', message.t);
              updateAllComponents(data);
            }
          }
        } else if (message.op === 2) {
          // Hello message - contains heartbeat_interval
          console.log('👋 Lanyard hello received');
          if (message.d && message.d.heartbeat_interval) {
            const heartbeatInterval = message.d.heartbeat_interval;
            console.log(`💓 Heartbeat interval: ${heartbeatInterval}ms`);
            
            // Set up heartbeat
            setInterval(() => {
              if (lanyardSocket && lanyardSocket.readyState === WebSocket.OPEN) {
                lanyardSocket.send(JSON.stringify({ op: 1 }));
              }
            }, heartbeatInterval);
          }
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };
    
    lanyardSocket.onerror = (error) => {
      console.error('Lanyard WebSocket error:', error);
    };
    
    lanyardSocket.onclose = () => {
      console.log('Lanyard WebSocket disconnected');
      lanyardSocket = null;
      
      // Attempt to reconnect
      if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
        reconnectAttempts++;
        const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), 30000);
        console.log(`Reconnecting to Lanyard in ${delay}ms... (attempt ${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})`);
        setTimeout(connectLanyardWebSocket, delay);
      } else {
        console.log('Max reconnection attempts reached. Falling back to REST API.');
        // Fall back to REST API polling
        setInterval(loadPresence, 10000);
      }
    };
    
  } catch (error) {
    console.error('Error connecting to Lanyard WebSocket:', error);
    // Fall back to REST API
    setInterval(loadPresence, 10000);
  }
}

// ============================================
// Initialize
// ============================================

// Initialize tilt effect
/**
 * Fetch Spotify album cover image and set as background-image
 */
async function fetchSpotifyAlbumCover(albumUrl, imageContainer) {
  if (!imageContainer) return;
  
  // Try using oEmbed API with CORS proxy if needed
  const tryLoadCover = async () => {
    try {
      // Method 1: Direct oEmbed API call
      const oembedUrl = `https://embed.spotify.com/oembed/?url=${encodeURIComponent(albumUrl)}`;
      const response = await fetch(oembedUrl, {
        method: 'GET',
        mode: 'cors',
        headers: {
          'Accept': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.thumbnail_url) {
          // Get larger version (640x640) for better quality
          let coverUrl = data.thumbnail_url;
          // Replace size in URL if present, or append size parameter
          if (coverUrl.includes('/image/')) {
            // Extract image hash and use larger size
            coverUrl = coverUrl.replace(/\/\d+x\d+\./, '/640x640.');
          }
          
          console.log('Loading album cover from:', coverUrl);
          // Set background-image using url() wrapper
          imageContainer.style.backgroundImage = `url(${coverUrl})`;
          
          // Test if image loads
          const testImg = new Image();
          testImg.onload = () => {
            console.log('✅ Album cover loaded successfully');
          };
          testImg.onerror = () => {
            // Try original thumbnail if large size fails
            if (coverUrl !== data.thumbnail_url) {
              console.log('Large size failed, trying thumbnail...');
              imageContainer.style.backgroundImage = `url(${data.thumbnail_url})`;
            } else {
              console.warn('Failed to load album cover, using placeholder');
              imageContainer.style.backgroundImage = `url(https://via.placeholder.com/640x640/1db954/ffffff?text=3ich+Green)`;
            }
          };
          testImg.src = coverUrl;
          return true;
        }
      }
    } catch (error) {
      console.warn('oEmbed fetch failed:', error);
      return false;
    }
    return false;
  };
  
  // Try loading the cover
  const loaded = await tryLoadCover();
  
  // If oEmbed fails, use a styled placeholder
  if (!loaded) {
    console.warn('Using placeholder image for album cover');
    imageContainer.style.backgroundImage = `url(https://via.placeholder.com/640x640/1db954/ffffff?text=3ich+Green)`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initTiltEffect();
  
  // Load saved recently played tracks on page load
  loadSavedRecentlyPlayedTracks();
  
  // Load movie image for suggestions
  const movieImage = document.getElementById('movie-image');
  if (movieImage) {
    // Try multiple image sources for The Batman
    const movieImageSources = [
      'https://image.tmdb.org/t/p/w500/b0PlSFdDwbyK0cf5RxwDpaOJQvQ.jpg',
      'https://www.themoviedb.org/t/p/w500/b0PlSFdDwbyK0cf5RxwDpaOJQvQ.jpg',
      'https://m.media-amazon.com/images/M/MV5BM2MyNTAwZGEtNTAxNC00ODVjLTgzZjUtYmU0YjAzNmQyZDEwXkEyXkFqcGdeQXVyNDc2NTg3NzA@._V1_FMjpg_UX1000_.jpg'
    ];
    
    let currentIndex = 0;
    const tryLoadImage = () => {
      if (currentIndex < movieImageSources.length) {
        const img = new Image();
        img.onload = () => {
          movieImage.src = movieImageSources[currentIndex];
          console.log('✅ Movie image loaded successfully');
        };
        img.onerror = () => {
          currentIndex++;
          tryLoadImage();
        };
        img.src = movieImageSources[currentIndex];
      } else {
        console.warn('All movie image sources failed, using placeholder');
        movieImage.src = 'https://via.placeholder.com/300x400/1a1a1a/ffffff?text=The+Batman';
      }
    };
    tryLoadImage();
  }
  
  // Fetch Spotify album cover for suggestions
  const albumImageEl = document.getElementById('album-suggestion-image');
  if (albumImageEl) {
    // Use direct album cover image URL
    const albumCoverUrl = 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/d7/fa/91/d7fa919f-c10b-8abe-b1d5-43a4ff73677d/artwork.jpg/592x592bb.webp';
    
    // Try multiple image sources
    const albumImageSources = [
      albumCoverUrl,
      'https://i.scdn.co/image/ab67616d0000b273d7fa919fc10b8abeb1d543a4',
      'https://via.placeholder.com/640x640/1db954/ffffff?text=3ich+Green'
    ];
    
    let currentIndex = 0;
    const tryLoadImage = () => {
      if (currentIndex < albumImageSources.length) {
        const img = new Image();
        img.onload = () => {
          albumImageEl.src = albumImageSources[currentIndex];
      console.log('✅ Album cover loaded successfully');
    };
        img.onerror = () => {
          currentIndex++;
          tryLoadImage();
        };
        img.src = albumImageSources[currentIndex];
      } else {
        console.warn('All album image sources failed, using placeholder');
        albumImageEl.src = 'https://via.placeholder.com/640x640/1db954/ffffff?text=3ich+Green';
      }
    };
    tryLoadImage();
  }
  
  // Load TV show image for suggestions
  const tvImage = document.getElementById('tv-image');
  if (tvImage) {
    // Try multiple image sources for Breaking Bad
    const tvImageSources = [
      'https://image.tmdb.org/t/p/w500/ggFHVNu6YYI5L9pCfOacjizRGt.jpg',
      'https://www.themoviedb.org/t/p/w500/ggFHVNu6YYI5L9pCfOacjizRGt.jpg',
      'https://m.media-amazon.com/images/M/MV5BMTJiMzgwZTktYzZhZC00YzhhLWEzZDUtMGM2NTE4MzQ4NGFmXkEyXkFqcGdeQW1pYnF5YW1p._V1_.jpg'
    ];
    
    let currentIndex = 0;
    const tryLoadImage = () => {
      if (currentIndex < tvImageSources.length) {
        const img = new Image();
        img.onload = () => {
          tvImage.src = tvImageSources[currentIndex];
          console.log('✅ TV show image loaded successfully');
        };
        img.onerror = () => {
          currentIndex++;
          tryLoadImage();
        };
        img.src = tvImageSources[currentIndex];
      } else {
        console.warn('All TV show image sources failed, using placeholder');
        tvImage.src = 'https://via.placeholder.com/300x400/1a1a1a/ffffff?text=Breaking+Bad';
      }
    };
    tryLoadImage();
  }
  
  // Initialize username with manual config or default
  const usernameEl = document.getElementById('username');
  if (usernameEl && !usernameEl.textContent) {
    if (MANUAL_PROFILE_CONFIG.user.enabled && MANUAL_PROFILE_CONFIG.user.displayName) {
      usernameEl.textContent = MANUAL_PROFILE_CONFIG.user.displayName;
    } else {
      usernameEl.textContent = 'User';
    }
  }
  
  // Initialize global name
  const globalNameInlineEl = document.getElementById('global-name-inline');
  if (globalNameInlineEl) {
    const username = MANUAL_PROFILE_CONFIG.user.enabled && MANUAL_PROFILE_CONFIG.user.username
      ? MANUAL_PROFILE_CONFIG.user.username
      : 'user';
    globalNameInlineEl.textContent = `@${username}`;
  }
  
  // Add loading state
  const profileCard = document.getElementById('profile-card');
  if (profileCard) {
    profileCard.classList.add('loading');
  }
  
  // Try WebSocket first, fall back to REST API
  if (typeof WebSocket !== 'undefined') {
    connectLanyardWebSocket();
    // Also do initial REST API call for immediate data
    loadPresence();
  } else {
    // WebSocket not supported, use REST API polling
    loadPresence();
    setInterval(loadPresence, 5000);
  }
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  if (lanyardSocket) {
    lanyardSocket.close();
  }
});
