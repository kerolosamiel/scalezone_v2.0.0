import { getServicePage } from '@/lib/wordpress/data-fetching/queries';

export const formatSlugToTitle = (slug) => {
  if (slug == null) return '';

  return slug
    .split('-')
    .map((w) => `${w.charAt(0).toUpperCase()}${w.slice(1)}`)
    .join(' ');
};

export const createData = (step, zones, selectedZone) => {
  const data = {
    step: step,
    zone: formatSlugToTitle(zones[selectedZone].slug),
    services: [],
  };

  // const services = await Promise.all(
  //   zones[selectedZone].services?.items?.map((s) => getServicePage(s.slug))
  // );

  const services = zones[selectedZone].services?.items;

  services.forEach((s) =>
    data.services.push({
      service_name: s.serviceName,
      slug: s.slug,
      description: s.serviceDescription,
    })
  );

  console.log(services);
  console.log(data);

  return data;
};

export const addToLocalStorage = (zone, result) => {
  localStorage.setItem('zone', JSON.stringify(zone));
  localStorage.setItem('result', JSON.stringify(result));
};
