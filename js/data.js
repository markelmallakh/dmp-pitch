// Shared project data for the header menu, search, homepage and projects pages.
window.DMP = {
  projects: [
    { id: 'linq30', n: 'Linq 30', d: 'N30 District', st: 'New launch', uses: ['Retail', 'Clinics', 'Offices'], img: 'assets/img/linq-c8d.1.jpg', hero: 'assets/img/linq-C7N.1.jpg', crop: '50% 18%',
      t: 'Retail, clinics and offices on a corner plot in the N30 District.' },
    { id: 'boulevard', n: 'The Boulevard', d: 'Downtown', st: 'Now selling', uses: ['Retail', 'Clinics', 'Offices'], img: 'assets/img/g1.jpg', hero: 'assets/img/b1.jpg', href: 'project.html',
      t: 'G+12 of retail, clinics and offices in Downtown, with a rooftop garden.' },
    { id: 'westkanyon', n: 'West Kanyon', d: 'Downtown', st: 'Now selling', uses: ['Retail', 'Clinics', 'Offices'], img: 'assets/img/ll.jpg', hero: 'assets/img/ll.jpg',
      t: 'Larger units for investors on a Downtown corner.' },
    { id: 'eastkanyon', n: 'East Kanyon', d: 'Downtown', st: 'Under construction', uses: ['Retail', 'Clinics', 'Offices'], img: 'assets/img/unnamed-file.jpg', hero: 'assets/img/22.jpg',
      t: 'A T-shaped building next to the Monorail and Masjid Misr.' },
    { id: 'grandkanyon', n: 'Grand Kanyon', d: 'Downtown', st: 'Now selling', uses: ['Retail', 'Offices'], img: 'assets/img/z.jpg', hero: 'assets/img/aa.jpg',
      t: 'The flagship corner of the Kanyon series, by the Government District.' },
    { id: 'kbc', n: 'Kanyon Business Complex', d: 'Downtown', st: 'Delivered', uses: ['Retail', 'Clinics'], img: 'assets/img/44.jpg', hero: 'assets/img/kat-1.jpg',
      t: 'The first Kanyon building: retail and clinics, delivered and open.' }
  ],
  pages: [
    { n: 'Interactive masterplan', s: 'Every project on the map', href: 'project.html#masterplan', ic: 'map' },
    { n: 'Unit types', s: 'Retail, clinics, offices, F&B', href: 'project.html#units', ic: 'grid' },
    { n: 'Payment calculator', s: 'Down payment and monthly installments', href: 'project.html#payment', ic: 'card' },
    { n: 'Book a meeting', s: 'Office visit or video call', href: 'contact.html#meet', ic: 'cal' },
    { n: 'Contact us', s: 'Sales, leasing, partnerships, customer service', href: 'contact.html', ic: 'chat' }
  ]
};
DMP.projects.forEach(p => p.href = p.href || 'project.html');
// unit-type colours (brand manual p.23): Offices deep blue, Retail earthy brown, Clinics blush beige, Residential forest green
DMP.UT = { Offices: 'offices', Retail: 'retail', Clinics: 'clinics', Residential: 'res' };
DMP.utPills = uses => `<span class="uts">${uses.map(u => `<span class="ut ut-${DMP.UT[u]} ${DMP.UT[u]}">${u}</span>`).join('')}</span>`;
