const announcements = [
  'Same-day delivery',
  'Food, gadgets & home essentials',
  'Shop trusted neighbourhood stores',
];

const AnnouncementBar = () => (
  <div className="announcement-bar" role="region" aria-label="Store announcements">
    <p className="sr-only">{announcements.join('. ')}</p>
    <div className="announcement-marquee" aria-hidden="true">
      <div className="announcement-track">
        {[...announcements, ...announcements].map((announcement, index) => (
          <span key={`${announcement}-${index}`} className="announcement-copy">
            {announcement}
          </span>
        ))}
      </div>
    </div>
    <div className="announcement-static" aria-hidden="true">
      {announcements.map((announcement) => (
        <span key={announcement} className="announcement-copy">{announcement}</span>
      ))}
    </div>
  </div>
);

export default AnnouncementBar;
