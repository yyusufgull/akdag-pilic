module.exports = async function reviews(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return res.status(503).json([]);
  try {
    const response = await fetch('https://places.googleapis.com/v1/places/ChIJA_ryF6JXyhQRFD7GqXtap_s?languageCode=tr', {
      signal: AbortSignal.timeout(6500),
      headers: {
        'X-Goog-Api-Key': key,
        'X-Goog-FieldMask': 'reviews.authorAttribution,reviews.originalText,reviews.rating'
      }
    });
    if (!response.ok) return res.status(502).json([]);
    const { reviews = [] } = await response.json();
    return res.status(200).json(reviews.map(r => ({
      author: r.authorAttribution?.displayName,
      uri: r.authorAttribution?.uri,
      text: r.originalText?.text,
      rating: r.rating
    })));
  } catch {
    return res.status(502).json([]);
  }
};
