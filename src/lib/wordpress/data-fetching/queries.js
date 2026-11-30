import { wpFetch } from '../client';
import { endpoints } from '../endpoints/endpoints';
import {
  aboutPageTransform,
  appointmentTransform,
  blogPageTransform,
  caseStudyPageTransform,
  contactTransform,
  growthTransform,
  homePageTransform,
  layoutTransform,
  legalPagesTransform,
  resourcesPageTransfrom,
  servicePageTransform,
  zonesTransform,
} from '../transformers/pageTransformer';

/**
 * Fetches trust statistics from the home page
 * @returns {Promise<Object|null>} Transformed trust stats data or null if not found
 */
export async function getTrustStats() {
  try {
    // Fetch home page data from WordPress
    const data = await wpFetch(endpoints.pageBySlug('home'), {
      next: { tags: ['wordpress-data'] },
    });
    if (!data) return null;

    // Handle both array and object responses
    const pageData = Array.isArray(data) ? data[0] : data;

    if (!pageData) return null;

    // Extract trust bar section from ACF fields
    const trustStatsData = pageData.acf_all_fields?.home_page_v2?.trust_bar_section;

    // Transform and return the trust stats
    return trustStatsData;
  } catch (error) {
    console.error(`Failed to Fetch Trust Stats: ${error}`);
    throw error;
  }
}

/**
 * Fetches the first media item associated with a parent ID.
 * @param {number} id - The parent media ID to look up.
 * @returns {Promise<Object|null>} The matching media object or null if unavailable.
 */
async function getImageByParentId(id) {
  try {
    // Validate the parent ID before querying WordPress.
    if (!Number.isInteger(id)) return null;

    // Request media records associated with the parent ID.
    const data = await wpFetch(endpoints.mediaByParentId(id), {
      next: { tags: ['wordpress-data'] },
    });
    if (!data) return null;

    // WordPress may return a single object or an array; normalize to the first item.
    const mediaData = Array.isArray(data) ? data[0] : data;
    if (!mediaData) return null;

    // Return the matched media object.
    return mediaData;
  } catch (error) {
    console.error(`Failed to Fetch Image: ${error}`);
    throw error;
  }
}

/**
 * Fetches a set of WordPress media records for the supplied image references.
 * @param {Array<{ ID: number }|number>} imageObjects - Image entries or IDs to look up.
 * @returns {Promise<Array<Object|null>>} Media objects in the same order as the input list.
 */
async function getMultipleImages(imageObjects) {
  try {
    // Normalize the incoming image references into a flat list of IDs.
    const ids = imageObjects.map((obj) => obj.ID);

    // Resolve each media ID in parallel to reduce fetch latency.
    return await Promise.all(ids.map((id) => getImageByParentId(id)));
  } catch (error) {
    console.error(`Failed to Fetch Images: ${error}`);
    throw error;
  }
}

/**
 * Fetches a custom post type (CPT) by ID from WordPress.
 * @param {number} id - The CPT ID to fetch.
 * @param {string} endpoint - The endpoint URL to query.
 * @returns {Promise<Object|null>} The matched CPT object or null if unavailable.
 */
async function getCPTById(id, endpoint) {
  // Validate the Testimonial ID.
  if (!Number.isInteger(id)) return null;

  try {
    // Fetch CPT data from the provided endpoint.
    const data = await wpFetch(endpoint, {
      next: { tags: ['wordpress-data'] },
    });
    if (!data) return null;

    // WordPress may return a single object or an array; normalize to the first item.
    const cptData = Array.isArray(data) ? data[0] : data;
    if (!cptData) return null;

    return cptData;
  } catch (error) {
    console.error(`Failed to Fetch Data: ${error}`);
    throw error;
  }
}

/**
 * Fetches multiple custom post type entries for a list of IDs or object references.
 *
 * @param {Array<number|{ ID: number }>|null} cptObjects - CPT IDs or objects to resolve.
 * @param {Function} endpoint - A factory function that receives an ID and returns an endpoint URL.
 * @returns {Promise<Array<Object|null>|null>} Matching CPT records or null if input is unavailable.
 */
async function getMultipleCPTs(cptObjects, endpoint) {
  if (!cptObjects) return null;

  if (typeof endpoint !== 'function') return null;

  try {
    // Normalize the input to a flat list of numeric IDs.
    const ids = Number.isInteger(cptObjects[0]) ? cptObjects : cptObjects.map((obj) => obj.ID);

    // Fetch each CPT record concurrently and preserve the original order.
    return await Promise.all(ids.map((id) => getCPTById(id, endpoint(id))));
  } catch (error) {
    console.error(`Failed to Fetch: ${error}`);
    throw error;
  }
}

/**
 * Fetches and prepares the homepage data model for the front end.
 *
 * @returns {Promise<Object|null>} Transformed homepage data or null when the homepage
 * is unavailable or the required sections are missing.
 */
export async function getHomePage() {
  // Fetch the homepage entry from WordPress so we can access all ACF sections.
  const data = await wpFetch(endpoints.pageBySlug('home'), {
    next: { tags: ['wordpress-data'] },
  });

  if (!data) return null;

  // Extract the nested homepage v2 data from the first page result.
  const homeData = data[0]?.acf_all_fields?.home_page_v2;

  if (!homeData) return null;

  // Grab each homepage section needed to build the final transformed response.
  const partnerData = homeData.partners_section;
  const companyData = homeData.company_logos_section;
  const globalTestimonialsData = homeData.testimonials_section?.testimonials_first_row;
  const arabicTestimonialsData = homeData.testimonials_section?.testimonials_second_row;
  const zonesData = homeData.zones_section?.zones;

  // Fetch all partner, company, images, testimonial and zone data in parallel.
  const [partnersLogos, companyLogos, globalTestimonials, arabicTestimonials, zones] =
    await Promise.all([
      getMultipleImages(partnerData?.partner_logos),
      getMultipleImages(companyData?.logos),
      getMultipleCPTs(globalTestimonialsData.testimonial_items, endpoints.testimonialById),
      getMultipleCPTs(arabicTestimonialsData.testimonial_items, endpoints.testimonialById),
      getMultipleCPTs(zonesData, endpoints.zoneById),
    ]);

  // Combine testimonial rows so client images can be resolved for both language groups.
  const allTestimonials = [...arabicTestimonials, ...globalTestimonials];

  // Convert each testimonial's client image ID into a media lookup payload.
  const imageObjects = allTestimonials
    .map((t) => t?.acf?.client_image)
    .filter(Boolean)
    .map((id) => ({ ID: id }));

  const allServices = zones
    ?.map((z) => z?.acf?.zone_services)
    .flat(Infinity)
    .filter(Boolean);

  // Fetch all testimonial images and zone service entries needed by the page transformer.
  const [rawImages, zoneServices] = await Promise.all([
    getMultipleCPTs(imageObjects, endpoints.mediaById),
    getMultipleCPTs(allServices, endpoints.serviceById),
  ]);

  // Build a lookup map keyed by media ID for quick image access during transformation.
  const imagesMap = new Map(rawImages.map((img) => [img.id, img]));
  const serviceMap = new Map(zoneServices.map((service) => [service.id, service]));

  // Transform the raw WordPress data into the final homepage payload.
  const result = homePageTransform(
    data,
    partnersLogos,
    companyLogos,
    globalTestimonials,
    arabicTestimonials,
    zones,
    imagesMap,
    serviceMap,
    'home'
  );

  return result;
}

/**
 * Fetches and prepares the about page data model for the front end.
 *
 * @returns {Promise<Object|null>} Transformed about page data or null when the about page
 * is unavailable or the required sections are missing.
 */
export async function getAboutPage() {
  const data = await wpFetch(endpoints.pageBySlug('about'), {
    next: { tags: ['wordpress-data'] },
  });

  if (!data) return null;

  const pageData = Array.isArray(data) ? data[0] : data;

  if (!pageData) return null;

  const teamData = pageData.acf_all_fields?.about_page_v2?.team_section;
  const eventsData = pageData.acf_all_fields?.about_page_v2?.events_section;

  // Fetch all trust stats, team members, event gallery data in parallel
  const [trustStats, teamMembers, eventGallery] = await Promise.all([
    getTrustStats(),
    getMultipleCPTs(teamData?.team_members, endpoints.teamMemberById),
    getMultipleCPTs(eventsData?.events_gallery, endpoints.eventById),
  ]);

  // Convert each image ID into a media lookup payload.
  const allTeamImageIds = (teamMembers || []).map((m) => m?.acf?.member_image);
  const allEventImageIds = (eventGallery || []).map((m) => m?.acf?.event_image);

  // Fetch all images.
  const uniqueImageObjects = Array.from(new Set([...allTeamImageIds, ...allEventImageIds]))
    .filter(Boolean)
    .map((id) => ({ ID: id }));

  const rawImages = await getMultipleCPTs(uniqueImageObjects, endpoints.mediaById);

  const imagesMap = new Map((rawImages || []).map((img) => [img.id, img]));

  const result = aboutPageTransform(
    data,
    trustStats,
    teamMembers,
    eventGallery,
    imagesMap,
    'about'
  );
  return result;
}

export async function getZonePage() {
  const data = await wpFetch(endpoints.pageBySlug('zones-template'), {
    next: { tags: ['wordpress-data'] },
  });

  if (!data) return null;

  const pageData = Array.isArray(data) ? data[0] : data;

  if (!pageData) return null;

  const zones = await getMultipleCPTs(pageData.acf_all_fields?.zones, endpoints.zoneById);

  const allServicesIds = (zones || [])
    .map((z) => z?.acf?.zone_services)
    .flat(Infinity)
    .filter(Boolean);

  const allFaqsIds = (zones || [])
    .map((z) => z?.acf?.zone_sections?.faqs_section?.questions)
    .flat(Infinity)
    .filter(Boolean);

  const faqsObjects = allFaqsIds.map((id) => ({ ID: id }));
  const servicesObjects = allServicesIds.map((id) => ({ ID: id }));

  const [rawFaqs, rawServices] = await Promise.all([
    getMultipleCPTs(faqsObjects, endpoints.faqById),
    getMultipleCPTs(servicesObjects, endpoints.serviceById),
  ]);

  const faqsMap = new Map((rawFaqs || []).map((faq) => [faq.id, faq]));
  const servicesMap = new Map((rawServices || []).map((service) => [service.id, service]));

  const result = zonesTransform(zones, faqsMap, servicesMap);

  return result;
}

// Fetches and transforms the contact page data from WordPress
export async function getContactPage() {
  try {
    // Fetch the contact page by slug with caching tags
    const data = await wpFetch(endpoints.pageBySlug('contact'), {
      next: { tags: ['wordpress-data'] },
    });

    if (!data) return null;

    // Handle array response by extracting first element, otherwise use data directly
    const pageData = Array.isArray(data) ? data[0] : data;
    if (!pageData) return null;

    const questions = pageData.acf_all_fields?.contact_page_v2?.faqs_section?.questions || [];

    const allFaqsIds = questions
      .map((faq) => faq.ID)
      .flat(Infinity)
      .filter(Boolean);

    const faqsObjects = allFaqsIds.map((id) => ({ ID: id }));

    const rawFaqs = await getMultipleCPTs(faqsObjects, endpoints.faqById);

    const faqsMap = new Map((rawFaqs || []).map((faq) => [faq.id, faq]));

    // Transform the page data and return the result
    const result = contactTransform(pageData, faqsMap);
    return result;
  } catch (error) {
    // Log any errors that occur during fetching
    console.error('Failed fetch contact data: ', error);
  }
}

export async function getAppointmentPage() {
  try {
    // Fetch the appointment page by slug with caching tags
    const data = await wpFetch(endpoints.pageBySlug('appointment'), {
      next: { tags: ['wordpress-data'] },
    });

    if (!data) return null;

    // Handle array response by extracting first element, otherwise use data directly
    const pageData = Array.isArray(data) ? data[0] : data;
    if (!pageData) return null;

    const questions = pageData.acf_all_fields?.appointment_page_v2?.faqs_section?.questions || [];

    const allFaqsIds = questions
      .map((faq) => faq.ID)
      .flat(Infinity)
      .filter(Boolean);

    const faqsObjects = allFaqsIds.map((id) => ({ ID: id }));

    const rawFaqs = await getMultipleCPTs(faqsObjects, endpoints.faqById);

    const faqsMap = new Map((rawFaqs || []).map((faq) => [faq.id, faq]));

    // Transform the page data and return the result
    const result = appointmentTransform(pageData, faqsMap);
    return result;
  } catch (error) {
    // Log any errors that occur during fetching
    console.error('Failed fetch appointment data: ', error);
  }
}

export async function getServicePage(slug) {
  const data = await wpFetch(endpoints.serviceBySlug(slug), {
    next: { tags: ['wordpress-data'] },
  });

  if (!data) return null;

  const pageData = Array.isArray(data) ? data[0] : data;

  if (!pageData) return null;

  const sections = pageData.acf_all_fields?.service_v2?.services_sections;
  if (!sections) return null;

  const allServicesIds = (sections.recommendation_section?.related_services || [])
    .map((s) => s?.ID)
    .flat(Infinity)
    .filter(Boolean);

  const allFaqsIds = (sections.faqs_section?.questions || [])
    .map((f) => f?.ID)
    .flat(Infinity)
    .filter(Boolean);

  let allProjectsIds;
  let projectsObjects;
  let rawProjects = [];

  if (sections.is_gallery) {
    allProjectsIds = (sections.gallery_section.gallery || [])
      ?.map((g) => g.ID)
      ?.flat(Infinity)
      ?.filter(Boolean);

    projectsObjects = allProjectsIds?.map((id) => ({ ID: id }));

    rawProjects = await getMultipleCPTs(projectsObjects, endpoints.projectById);
  }

  const faqsObjects = allFaqsIds.map((id) => ({ ID: id }));
  const servicesObjects = allServicesIds.map((id) => ({ ID: id }));

  const [rawFaqs, rawServices] = await Promise.all([
    getMultipleCPTs(faqsObjects, endpoints.faqById),
    getMultipleCPTs(servicesObjects, endpoints.serviceById),
  ]);

  const result = servicePageTransform(pageData, rawFaqs, rawServices, rawProjects);

  return result;
}

export async function getResourcePage() {
  const data = await wpFetch(endpoints.pageBySlug('resources'), {
    next: { tags: ['wordpress-data'] },
  });

  if (!data) return null;

  const pageData = Array.isArray(data) ? data[0] : data;

  if (!pageData) return null;

  const media = pageData.acf_all_fields?.media_hub;
  if (!media) return null;

  const blogsObjects = mediaIds(media?.blogs?.items);
  const videosObjects = mediaIds(media?.videos?.items);
  const podcastsObjects = mediaIds(media?.podcasts?.items);
  const blogFeaturedId = mediaId(media?.blogs?.featured[0]);
  const videoFeaturedId = mediaId(media?.videos?.featured[0]);
  const podcastFeaturedId = mediaId(media?.podcasts?.featured[0]);

  const [rawBlogs, rawVideos, rawPodcasts, rawBlogFeatured, rawVideoFeatured, rawPodcastFeatured] =
    await Promise.all([
      getMultipleCPTs(blogsObjects, endpoints.blogById),
      getMultipleCPTs(videosObjects, endpoints.videoById),
      getMultipleCPTs(podcastsObjects, endpoints.podcastById),
      getCPTById(blogFeaturedId, endpoints.blogById(blogFeaturedId)),
      getCPTById(videoFeaturedId, endpoints.videoById(videoFeaturedId)),
      getCPTById(podcastFeaturedId, endpoints.podcastById(podcastFeaturedId)),
    ]);

  const allMedia = [...rawVideos, ...rawPodcasts, rawVideoFeatured, rawPodcastFeatured];

  // Convert each testimonial's client image ID into a media lookup payload.
  const imageObjects = allMedia
    .map((m) => m?.acf?.image || m?.acf_all_fields?.image)
    .map((id) => ({ ID: id }))
    .flat(Boolean);

  const featuredBlog = Array.isArray(rawBlogFeatured) ? rawBlogFeatured : [];
  const allBlogs = [...rawBlogs, ...featuredBlog];

  // Fetch all testimonial images and zone service entries needed by the page transformer.
  const rawImages = await getMultipleCPTs(imageObjects, endpoints.mediaById);

  // Build a lookup map keyed by media ID for quick image access during transformation.
  const imagesMap = new Map(rawImages?.map((img) => [img.id, img]));

  const result = resourcesPageTransfrom(
    data,
    rawBlogs,
    rawVideos,
    rawPodcasts,
    rawBlogFeatured,
    rawVideoFeatured,
    rawPodcastFeatured,
    imagesMap
  );

  return result;
}

export async function getLayout() {
  const data = await wpFetch(endpoints.pageBySlug('layout'), {
    next: { tags: ['wordpress-data'] },
  });

  if (!data) return null;

  const layoutData = Array.isArray(data) ? data[0] : data;

  if (!data) return null;

  const zones = (await getZonePage()) || [];

  const result = layoutTransform(layoutData, zones);

  return result;
}

export async function getGrowthPage() {
  const data = await wpFetch(endpoints.pageBySlug('get-started'), {
    next: { tags: ['wordpress-data'] },
  });

  if (!data) return null;

  const pageData = Array.isArray(data) ? data[0] : data;
  if (!pageData) return null;

  // Convert each testimonial's client image ID into a media lookup payload.
  const testimonialItems = pageData.acf?.get_started?.testimonials_section?.testimonial_items;

  const allFaqsIds = (pageData.acf?.get_started?.faqs_section?.questions || [])
    .flat(Infinity)
    .filter(Boolean);

  const faqsObjects = allFaqsIds.map((id) => ({ ID: id }));

  const [trustStates, testimonials, rawFaqs] = await Promise.all([
    getTrustStats(),
    getMultipleCPTs(testimonialItems, endpoints.testimonialById),
    getMultipleCPTs(faqsObjects, endpoints.faqById),
  ]);

  // Convert each testimonial's client image ID into a media lookup payload.
  const imageObjects = testimonials
    .map((t) => t?.acf?.client_image)
    .filter(Boolean)
    .map((id) => ({ ID: id }));

  const rawImages = await getMultipleCPTs(imageObjects, endpoints.mediaById);

  // Build a lookup map keyed by media ID for quick image access during transformation.
  const imagesMap = new Map(rawImages.map((img) => [img.id, img]));

  const result = growthTransform(pageData, trustStates, rawFaqs, testimonials, imagesMap);
  return result;
}

export async function getBlogPage(slug) {
  const data = await wpFetch(endpoints.blogBySlug(slug), {
    next: { tags: ['wordpress-data'] },
  });

  if (!data) return null;

  const pageData = Array.isArray(data) ? data[0] : data;
  if (!pageData) return null;

  const pageSections = pageData.acf_all_fields?.blog_sections;
  if (!pageSections) return null;

  const relatedBlogs = pageSections.related_section?.blogs;

  const blogsObjects = relatedBlogs.filter(Boolean).map((b) => ({ ID: b.ID }));

  const rawBlogs = await getMultipleCPTs(blogsObjects, endpoints.blogById);

  const relatedImages = rawBlogs
    ?.map((b) => b.acf?.blog_sections?.states_section?.blog_image)
    ?.filter(Boolean)
    ?.map((id) => ({ ID: id }));

  const rawRelated = await getMultipleCPTs(relatedImages, endpoints.mediaById);

  const imagesMap = new Map(rawRelated?.map((b) => [b.id, b]));

  const result = blogPageTransform(pageData, rawBlogs, imagesMap);

  return result;
}

function mediaIds(items) {
  if (!items) return null;
  const ids = items
    .map((f) => f?.ID)
    .flat(Infinity)
    .filter(Boolean);

  return ids.map((id) => ({ ID: id }));
}

function mediaId(item) {
  if (!item) return null;

  return item.ID;
}

export async function getLagalPages(slug) {
  const data = await wpFetch(endpoints.pageBySlug(slug), {
    next: { tags: ['wordpress-data'] },
  });

  if (!data) return null;

  const pageData = Array.isArray(data) ? data[0] : data;
  if (!pageData) return null;

  const result = legalPagesTransform(pageData);
  return result;
}

export async function getCaseStudies() {
  const data = await wpFetch(endpoints.pageBySlug('case-studies'), {
    next: { tags: ['wordpress-data'] },
  });

  if (!data) return null;

  const pageData = Array.isArray(data) ? data[0] : data;

  if (!pageData) return null;

  const questions = pageData.acf_all_fields?.case_section?.faqs_section?.questions || [];
  const stories = pageData.acf_all_fields?.case_section?.stories_section?.stories;
  const featured = pageData.acf_all_fields?.case_section?.stories_section?.featured[0];

  const allStoriesIds = stories
    .map((s) => s.ID)
    .flat(Infinity)
    .filter(Boolean);

  const allFaqsIds = questions
    .map((faq) => faq.ID)
    .flat(Infinity)
    .filter(Boolean);

  const faqsObjects = allFaqsIds.map((id) => ({ ID: id }));
  const storiesObjects = allStoriesIds.map((id) => ({ ID: id }));

  const [rawFaqs, rawStories, rawFeatured] = await Promise.all([
    getMultipleCPTs(faqsObjects, endpoints.faqById),
    getMultipleCPTs(storiesObjects, endpoints.caseStudyById),
    getCPTById(featured?.ID, endpoints.caseStudyById(featured?.ID)),
  ]);

  const usedServices = rawStories?.map((s) => s.acf_all_fields?.fields?.used_services);

  const allUsedServicesIDs = usedServices
    ?.flat(Infinity)
    ?.map((s) => s.ID)
    ?.filter(Boolean);

  const usedServicesObjects = allUsedServicesIDs.map((id) => ({ ID: id }));

  const rawUsedServices = await getMultipleCPTs(usedServicesObjects, endpoints.serviceById);

  const storiesMap = new Map((rawStories || []).map((story) => [story.id, story]));
  const usedServicesMap = new Map((rawUsedServices || []).map((service) => [service.id, service]));

  const result = caseStudyPageTransform(
    pageData,
    rawFaqs,
    storiesMap,
    usedServicesMap,
    rawFeatured
  );

  console.log(rawFeatured);

  return result;
}
