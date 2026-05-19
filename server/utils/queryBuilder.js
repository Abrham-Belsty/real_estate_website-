const buildPropertyQuery = (filters = {}) => {
  const {
    keyword, priceMin, priceMax, propertyType, status,
    region, city, subCity, bedroomsMin, bathroomsMin, areaMin, areaMax,
  } = filters;

  const query = {
    isDeleted: false,
    verificationStatus: 'verified',
  };

  if (keyword) query.$text = { $search: keyword };
  if (priceMin !== undefined || priceMax !== undefined) {
    query.price = {};
    if (priceMin !== undefined) query.price.$gte = Number(priceMin);
    if (priceMax !== undefined) query.price.$lte = Number(priceMax);
  }
  if (propertyType) {
    const types = Array.isArray(propertyType) ? propertyType : [propertyType];
    if (types.length > 0) query.propertyType = { $in: types };
  }
  if (status) query.status = status;
  if (region) query['location.region'] = region;
  if (city) query['location.city'] = city;
  if (subCity) query['location.subCity'] = subCity;
  if (bedroomsMin !== undefined) query.bedrooms = { $gte: Number(bedroomsMin) };
  if (bathroomsMin !== undefined) query.bathrooms = { $gte: Number(bathroomsMin) };
  if (areaMin !== undefined || areaMax !== undefined) {
    query.area = {};
    if (areaMin !== undefined) query.area.$gte = Number(areaMin);
    if (areaMax !== undefined) query.area.$lte = Number(areaMax);
  }

  return query;
};

module.exports = { buildPropertyQuery };
