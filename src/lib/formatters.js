const fallback = (value, alternative) =>
  value === null || value === undefined || value === '' ? alternative : value;

const formatMedia = (media = []) =>
  (Array.isArray(media) ? media : []).map((entry) => ({
    id: entry.id,
    type: entry.media_type || entry.type || 'image',
    previewUrl: entry.preview_url || entry.url || '',
    url: entry.url || entry.preview_url || '',
    isPrimary: !!entry.is_primary,
    createdAt: entry.created_at,
    format: entry.format,
    source: entry.source || entry.media_source || null,
  }));

const derivePrimaryImage = (media = [], fallbackUrl = '') => {
  const images = media.filter((item) => item.type === 'image');
  const primary = images.find((item) => item.isPrimary) || images[0];
  return primary?.previewUrl || fallbackUrl || '';
};

export const formatLostItem = (item = {}) => {
  const media = formatMedia(item.media);

  return {
    id: item.id,
    title: fallback(item.title, 'Untitled Lost Item'),
    description: fallback(item.description, 'No description provided.'),
    category: fallback(item.category, 'Uncategorized'),
    location: fallback(item.location_lost, 'Unknown location'),
    date: fallback(item.date_lost, 'Unknown date'),
    image_url: derivePrimaryImage(media, item.image_url),
    status: item.item_type || 'lost',
    workflowStatus: fallback(item.status, 'pending'),
    user_name: fallback(item.user_name, 'Unknown reporter'),
    user_email: fallback(item.user_email, ''),
    media,
    raw: item,
  };
};

export const formatFoundItem = (item = {}) => {
  const media = formatMedia(item.media);

  return {
    id: item.id,
    title: fallback(item.title, 'Untitled Found Item'),
    description: fallback(item.description, 'No description provided.'),
    category: fallback(item.category, 'Uncategorized'),
    location: fallback(item.location_found, 'Unknown location'),
    date: fallback(item.date_found, 'Unknown date'),
    image_url: derivePrimaryImage(media, item.image_url),
    status: item.item_type || 'found',
    workflowStatus: fallback(item.status, 'available'),
    user_name: fallback(item.finder_name, 'Unknown finder'),
    user_email: fallback(item.finder_email, ''),
    media,
    raw: item,
  };
};

export const formatClaim = (claim = {}) => {
  let details = {
    description: '',
    contact: ''
  };

  if (claim.verification_details) {
    try {
      const parsed = JSON.parse(claim.verification_details);
      if (typeof parsed === 'object' && parsed !== null) {
        details = {
          description: fallback(parsed.description, ''),
          contact: fallback(parsed.contact, '')
        };
      } else {
        details.description = String(claim.verification_details);
      }
    } catch (error) {
      details.description = String(claim.verification_details);
    }
  }

  const status = fallback(claim.status, 'pending');
  const statusLabel = status.charAt(0).toUpperCase() + status.slice(1);

  const claimMedia = formatMedia(claim.claim_media);
  const itemMedia = formatMedia(claim.item_media);
  const media = claimMedia.length > 0 ? claimMedia : itemMedia;

  return {
    id: claim.id,
    item_id: claim.item_id,
    item_type: claim.item_type,
    item_title: fallback(claim.item_title, 'Untitled Item'),
    claimer_name: fallback(claim.claimer_name, 'Unknown user'),
    claimer_id: claim.claimer_id,
    claimer_email: fallback(claim.claimer_email, ''),
    status,
    statusLabel,
    description: details.description,
    contact: details.contact,
    claimed_at: claim.claimed_at,
    created_at: claim.created_at,
    updated_at: claim.updated_at,
    media,
    claimMedia,
    itemMedia,
    raw: claim
  };
};

export const formatMediaList = formatMedia;
