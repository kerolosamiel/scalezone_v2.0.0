import { basePageTransform } from './pageTransformer';

/**
 * Transforms an image object into a standardized format
 * @param {string|Object} imageObject - The image data (string URL or object with url/alt properties)
 * @returns {Object} Standardized image object with url and alt properties
 */
export function imageTransform(imageObject) {
  if (imageObject == null) return '';

  // If imageObject is a string, treat it as URL
  if (typeof imageObject == 'string')
    return {
      id: 0,
      url: imageObject || '',
      alt: '',
    };

  // Return normalized image object with fallbacks
  const image = {
    id: imageObject.ID || 0,
    url: imageObject.url || '',
    alt: imageObject.alt || '',
  };

  return image;
}

/**
 * Normalizes a WordPress media image object into a simple image payload.
 * Supports the common WP REST response shape where the image includes
 * source_url, guid.rendered, and alt_text fields.
 *
 * @param {Object|null} imageObject - WordPress media object or null.
 * @returns {Object|string} Standardized image object or an empty string when no image exists.
 */
export function mediaImageTransform(imageObject) {
  // Return early when no media object is provided.
  if (imageObject == null) return '';

  // Build a normalized object with a safe fallback for the image URL and alt text.
  const image = {
    id: imageObject.id || 0,
    url: imageObject.source_url || imageObject.guid?.rendered || '',
    alt: imageObject.alt_text || '',
  };

  return image;
}

/**
 * Transforms SEO meta details from page data into a standardized format
 * @param {Object} pageData - The page data object containing ACF fields
 * @returns {Object|null} Standardized meta object with title, description, keywords, and OG properties
 */
export function metaTransform(pageData) {
  // Validate page data exists
  if (!pageData) return null;

  // Validate ACF fields exist
  if (!pageData.acf_all_fields) return null;

  // Validate meta details object exists
  if (!pageData.acf_all_fields.meta_details) return null;

  const metaDetails = pageData.acf_all_fields.meta_details;

  // Extract title with fallback chain: meta_title > pageData.title > rendered title
  // And description from meta details
  const rawTitle = typeof pageData.title === 'string' ? pageData.title : pageData.title?.rendered;
  const title = metaDetails.meta_title || rawTitle || '';
  const description = metaDetails.meta_description || '';

  // Build standardized meta object with fallback values
  const meta = {
    title,
    description,
    keywords: metaDetails.meta_keywords || 'Scalezone, Amazon, Sellers',
    ogImage: metaDetails.og_image || '',
    ogTitle: metaDetails.og_title || title,
    ogDescription: metaDetails.og_description || description,
  };

  return meta;
}

export function zoneMetaTransform(pageData) {
  // Validate page data exists
  if (!pageData) return null;

  // Validate ACF fields exist
  if (!pageData.acf) return null;

  // Validate meta details object exists
  if (!pageData.acf.meta_details) return null;

  const metaDetails = pageData.acf.meta_details;

  // Extract title with fallback chain: meta_title > pageData.title > rendered title
  // And description from meta details
  const rawTitle = typeof pageData.title === 'string' ? pageData.title : pageData.title?.rendered;
  const title = metaDetails.meta_title || rawTitle || '';
  const description = metaDetails.meta_description || '';

  // Build standardized meta object with fallback values
  const meta = {
    title,
    description,
    keywords: metaDetails.meta_keywords || 'Scalezone, Amazon, Sellers',
    ogImage: metaDetails.og_image || '',
    ogTitle: metaDetails.og_title || title,
    ogDescription: metaDetails.og_description || description,
  };

  return meta;
}

/**
 * Transforms trust statistics data into a standardized format
 * @param {Object} statsData - The trust statistics object containing seller metrics
 * @returns {Object|null} Standardized trust stats object with accountManaged, positiveFeedback, teamMembers, and yearsExperience properties
 */
export function trustStatsTransform(statsData) {
  // Validate stats data exists
  if (!statsData) return null;

  // Build standardized trust stats object with fallback values
  const trustStats = {
    accountManaged: statsData.account_managed || '',
    positiveFeedback: statsData.positive_feedback || '',
    teamMembers: statsData.team_members || '',
    yearsExperience: statsData.years_experience || '',
  };

  return trustStats;
}

/**
 * Transforms a WordPress zone post object into a standardized card format
 * @param {Object} zone - The zone post object containing id, slug, and ACF fields
 * @returns {Object|null} Standardized zone card object with id, slug, zoneIcon, zoneName, and zoneServices properties, or null if invalid
 */
export function zoneCardTransform(zone, services) {
  if (Array.isArray(zone) || !zone) return null;

  const acf = zone.acf;

  if (!acf) return null;

  // Build standardized zone card object with fallback values
  const card = {
    id: zone.id || 0,
    slug: zone.slug || '',
    zoneIcon: acf.zone_icon || '',
    zoneName: acf.zone_name || 'Zone Name',
    zoneDescription: acf.short_description || '',
    zoneServices: Array.isArray(acf.zone_services)
      ? acf.zone_services?.map((s) => serviceCardTransform(services.get(s)))
      : [],
  };

  return card;
}

export function faqTransform(faq) {
  if (!faq) return null;

  const data = {
    id: faq.id || 0,
    question: typeof faq.title == 'string' ? faq.title : faq.title?.rendered || '',
    answer: faq.acf?.answer,
  };

  return data;
}

/**
 * Transforms a WordPress testimonial object into a normalized frontend payload.
 *
 * @param {Object|null} testimonial - The testimonial post object from WordPress.
 * @param {Map} imageMap - A map of media IDs to WordPress media objects.
 * @returns {Object|null} Standardized testimonial object, or null when invalid.
 */
export function testimonialTransform(testimonial, imageMap) {
  if (Array.isArray(testimonial) || !testimonial) return null;

  const acf = testimonial.acf;

  if (!acf) return null;

  // Build the normalized testimonial object with fallback values.
  const data = {
    id: testimonial.id || 0,
    date: testimonial.date || Date.now(),
    // Resolve the client image from the media map and normalize it.
    clientImage: mediaImageTransform(imageMap.get(acf.client_image)),
    clientName: acf.client_name || '',
    clientCountry: acf.client_country || '',
    feedback: acf.feedback_text || '',
    isGlobal: acf.is_global || false,
    starCounter: acf.stars_number || 5,
  };

  return data;
}

export function serviceCardTransform(service) {
  if (!service) return null;

  const acf = service.acf_all_fields;

  if (!acf) return null;

  // Build standardized Service card object with fallback values
  const card = {
    id: service.id || 0,
    slug: service.slug || '',
    serviceIcon: acf.service_v2?.service_icon || '',
    serviceName: acf.service_v2?.service_name || 'Service Name',
    serviceDescription: acf.service_v2?.short_description || '',
  };

  return card;
}

/**
 * Normalizes a WordPress team member object into a frontend-friendly payload.
 *
 * @param {Object|null} teamMember - Team member post data from WordPress.
 * @param {Map} teamImages - Map of media IDs to WordPress media objects.
 * @returns {Object|null} Standardized team member object or null when invalid.
 */
export function teamMemberTransform(teamMember, teamImages) {
  if (!teamMember) return null;

  // Resolve the member's image from the media map using the image ID.
  const memberImage = teamImages.get(teamMember.member_image);

  // Build a normalized team member object for the frontend.
  const member = {
    memberName: teamMember.member_name || '',
    memberPosition: teamMember.member_position || '',
    image: mediaImageTransform(memberImage),
  };

  return member;
}

/**
 * Transforms a WordPress event gallery object into a normalized frontend payload.
 *
 * @param {Object|null} eventGallery - Event gallery post data from WordPress.
 * @param {Map} eventImages - Map of media IDs to WordPress media objects.
 * @returns {Object|null} Standardized event gallery object or null when invalid.
 */
export function eventGalleryTransform(eventGallery, eventImages) {
  if (!eventGallery) return null;

  // Resolve the event image from the media map using the image ID.
  const eventImage = eventImages.get(eventGallery.event_image);

  // Build a normalized event gallery object for the frontend.
  const event = {
    location: eventGallery.event_location || '',
    image: mediaImageTransform(eventImage),
  };

  return event;
}

export function zoneTransform(zoneData, faqs, services) {
  if (!zoneData) return null;

  const base = basePageTransform(zoneData);

  if (!base) return null;

  const zoneSections = base.acf?.zone_sections;
  const zoneServices = base.acf?.zone_services;

  delete base.acf;
  const zone = {
    ...base,
    hero: zoneSections?.hero_section,
    services: {
      title: zoneSections?.services_section?.title ?? '',
      subtitle: zoneSections?.services_section?.subtitle ?? '',
      items: Array.isArray(zoneServices)
        ? zoneServices?.map((s) => serviceCardTransform(services.get(s)))
        : [],
    },
    whyZone: {
      title: zoneSections?.why_zone_section?.title ?? '',
      subtitle: zoneSections?.why_zone_section?.subtitle ?? '',
      firstReason: zoneSections?.why_zone_section?.first_reason ?? '',
      secondReason: zoneSections?.why_zone_section?.second_reason ?? '',
      thirdReason: zoneSections?.why_zone_section?.third_reason ?? '',
    },
    calculator: {
      title: zoneSections?.growth_calc_section?.growth_title || '',
      description: zoneSections?.growth_calc_section?.growth_description || '',
      button: zoneSections?.growth_calc_section?.growth_button?.button_text || '',
    },
    result: {
      title: zoneSections?.result_section?.title ?? '',
      subtitle: zoneSections?.result_section?.subtitle ?? '',
      card: {
        clientTag: zoneSections?.result_section?.result_card?.client_tag ?? '',
        quote: zoneSections?.result_section?.result_card?.quote ?? '',
        authorName: zoneSections?.result_section?.result_card?.author_name ?? '',
        authorRole: zoneSections?.result_section?.result_card?.author_role ?? '',
      },
    },
    cta: {
      title: zoneSections?.cta_section?.cta_title || '',
      description: zoneSections?.cta_section?.cta_description || '',
      cardTitle: zoneSections?.cta_section?.cta_second_title || '',
      button: zoneSections?.cta_section?.cta_button?.button_text || '',
    },
    faqs: {
      title: zoneSections?.faqs_section?.title || '',
      subtitle: zoneSections?.faqs_section?.subtitle || '',
      questions: (zoneSections?.faqs_section?.questions || [])
        .map((q) => faqTransform(faqs.get(q)))
        .filter(Boolean),
    },
  };

  return zone;
}

export function mediaTransform(video, images) {
  if (!video) return null;

  const result = {
    id: video.id,
    title: video.title?.rendered || '',
    date: video.date,
    image: mediaImageTransform(images.get(video.acf?.image)),
    button: video.acf?.button_text || '',
    link: video.acf?.youtube_link || '',
  };

  return result;
}

export function layoutServicesTransform(label, zones) {
  const services = {
    label: label || '',
    zones: layoutZonesTransform(zones),
  };

  return services;
}

export function layoutZonesTransform(zones) {
  if (!zones) return [];

  const zonesData = zones.map((z) => ({
    slug: z.slug || '',
    services: z.services?.items?.map((s) => ({
      id: s.id,
      slug: s.slug || '',
      name: s.serviceName || '',
    })),
  }));

  return zonesData;
}

export function blogCardTransform(blogObj, imageMap) {
  if (!blogObj) return null;

  const sections = blogObj.acf_all_fields?.blog_sections;
  if (!sections) return null;

  const blog = {
    image: imageTransform(sections.stats_section?.blog_image),
    title: sections.hero_section?.title,
    description: sections.stats_section?.description,
    date: blogObj.publish_date,
    slug: blogObj.slug,
    button: 'Read More',
  };

  return blog;
}

export function relatedBlogTransform(blogItem, imagesMap) {
  if (!blogItem) return null;

  const blogData = blogItem.acf?.blog_sections;
  if (!blogData) return null;

  const blog = {
    date: blogItem.date,
    image: mediaImageTransform(imagesMap?.get(blogData.stats_section?.blog_image)),
    title: blogData.hero_section?.title,
  };

  return blog;
}

export function storyTransform(storyData, usedServicesMap) {
  if (!storyData) return null;

  const fields = storyData.acf_all_fields?.fields;

  if (!fields) return null;

  const story = {
    zoneName: fields.zone_name,
    stat: fields.state,
    title: fields.title,
    headerDescription: fields.header_description,
    description: fields.description,
    challenge: fields.challenge,
    solve: fields.solve,
    duration: fields.duration,
    usedServices: fields.used_services?.map((s) => ({
      name: usedServicesMap?.get(s.ID)?.acf_all_fields?.service_v2?.service_name,
      slug: usedServicesMap?.get(s.ID)?.slug,
    })),
  };

  return story;
}

export function projectTransform(projectData) {
  if (!projectData) return null;

  const project = {
    id: projectData.id || 0,
    slug: projectData.slug || '',
    date: projectData.publish_date || new Date(),
    title: projectData.acf_all_fields?.project_title || '',
    image: imageTransform(projectData.acf_all_fields?.project_image),
    link: projectData.acf_all_fields?.project_link || '',
  };

  return project;
}
