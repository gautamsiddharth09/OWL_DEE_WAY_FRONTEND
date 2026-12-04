const announcementText = 'WELCOME TO OWL DEE WAY ✦ YOUR ONE-STOP SHOPPING DESTINATION ✦ EXPLORE FOOD, GADGETS & INTERIOR ✦ DISCOVER SOMETHING NEW EVERY DAY ✦ QUALITY PRODUCTS, BETTER EXPERIENCE ✦ SHOP SMART, LIVE BETTER ✦ YOUR FAVOURITES ARE JUST A CLICK AWAY ✦ MAKE EVERY PURCHASE SPECIAL ✦ FOOD FOR YOUR CRAVINGS ✦ GADGETS FOR YOUR LIFESTYLE ✦ INTERIOR FOR YOUR DREAM HOME ✦ HAPPY SHOPPING WITH OWL DEE WAY ✦';
const spacedAnnouncementText = announcementText.replace(/ *✦ */g, '\u00a0\u00a0\u00a0\u00a0✦\u00a0\u00a0\u00a0\u00a0');

const AnnouncementBar = () => (
  <div className="announcement-bar" role="region" aria-label="Store announcements">
    <p className="sr-only">{announcementText}</p>
    <div className="announcement-marquee" aria-hidden="true">
      <div className="announcement-track">
        <span className="announcement-copy">{spacedAnnouncementText}</span>
        <span className="announcement-copy">{spacedAnnouncementText}</span>
      </div>
    </div>
    <p className="announcement-static" aria-hidden="true">{spacedAnnouncementText}</p>
  </div>
);

export default AnnouncementBar;
