const Property = require('../models/Property');
const { buildPropertyQuery } = require('../utils/queryBuilder');

// GET /search
exports.search = async (req, res) => {
  try {
    const {
      keyword, priceMin, priceMax, propertyType, status,
      region, city, subCity, bedroomsMin, bathroomsMin,
      areaMin, areaMax, sort = 'newest', page = 1, limit = 12,
    } = req.query;

    const query = buildPropertyQuery({
      keyword,
      priceMin,
      priceMax,
      propertyType: propertyType ? propertyType.split(',') : undefined,
      status,
      region,
      city,
      subCity,
      bedroomsMin,
      bathroomsMin,
      areaMin,
      areaMax,
    });

    // Sort options — featured always first
    const sortMap = {
      newest:     { isFeatured: -1, createdAt: -1 },
      oldest:     { isFeatured: -1, createdAt: 1 },
      price_asc:  { isFeatured: -1, price: 1 },
      price_desc: { isFeatured: -1, price: -1 },
      most_viewed:{ isFeatured: -1, viewCount: -1 },
    };
    const sortObj = sortMap[sort] || sortMap.newest;

    const pageNum  = Math.max(1, parseInt(page)  || 1);
    const limitNum = Math.min(50, parseInt(limit) || 12);
    const skip     = (pageNum - 1) * limitNum;

    const [properties, total] = await Promise.all([
      Property.find(query)
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum)
        .populate('agentId', 'name phone profilePhoto tinVerified')
        .lean(),
      Property.countDocuments(query),
    ]);

    res.json({
      properties,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
      limit: limitNum,
    });
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ message: err.message });
  }
};
