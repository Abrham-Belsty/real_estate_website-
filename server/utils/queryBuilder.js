const buildPropertyQuery = (filters = {}) => {
  const {
    keyword, priceMin, priceMax, propertyType, status,
    region, city, subCity, bedroomsMin, bathroomsMin, areaMin, areaMax,
  } = filters;

  const query = {
    isDeleted: false,
    verificationStatus: 'verified',
  };

  // Keyword searches: title, description, address, city, subCity, region
  if (keyword && keyword.trim()) {
    const regex = new RegExp(keyword.trim(), 'i'); // case-insensitive
    query.$or = [
      { title: regex },
      { description: regex },
      { 'location.address': regex },
      { 'location.city': regex },
      { 'location.subCity': regex },
      { 'location.region': regex },
    ];
  }

  if (priceMin !== undefined && priceMin !== '') {
    query.price = query.price || {};
    query.price.$gte = Number(priceMin);
  }
  if (priceMax !== undefined && priceMax !== '') {
    query.price = query.price || {};
    query.price.$lte = Number(priceMax);
  }

  if (propertyType) {
    const types = Array.isArray(propertyType) ? propertyType : [propertyType];
    if (types.length > 0) query.propertyType = { $in: types };
  }

  if (status) query.status = status;

  // Explicit location filters (from dropdowns) — override keyword if both set
  if (region) query['location.region'] = new RegExp(region, 'i');
  if (city) query['location.city'] = new RegExp(city, 'i');
  if (subCity) query['location.subCity'] = new RegExp(subCity, 'i');

  if (bedroomsMin !== undefined && bedroomsMin !== '') {
    query.bedrooms = { $gte: Number(bedroomsMin) };
  }
  if (bathroomsMin !== undefined && bathroomsMin !== '') {
    query.bathrooms = { $gte: Number(bathroomsMin) };
  }

  if (areaMin !== undefined && areaMin !== '') {
    query.area = query.area || {};
    query.area.$gte = Number(areaMin);
  }
  if (areaMax !== undefined && areaMax !== '') {
    query.area = query.area || {};
    query.area.$lte = Number(areaMax);
  }

  return query;
};

module.exports = { buildPropertyQuery };
