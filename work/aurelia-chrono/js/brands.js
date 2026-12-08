// Multi-Brand Real Independent Microbrand Watch Catalog (loaded via ?brand=furlanmarri | baltic | brew | aurelia)
export const WATCH_BRANDS = {
  aurelia: {
    brand: "AURELIA",
    origin: "GENÈVE",
    calibre: "CAL. A-01",
    vph: "28,800 VPH",
    bottomMark: "S W I S S   M A D E",
    eyebrow: "LIMITED EDITION • 250 PIECES WORLDWIDE",
    heroTitleHtml: "Time,<br /><em>Sculpted</em><br />in Light.",
    lead: "An architectural skeleton chronograph forged in brushed Grade 5 titanium, paired with an exposed high-beat mechanical calibre.",
    prices: { titanium: "$14,800", rosegold: "$22,400", platinum: "$26,900", emerald: "$18,500" },
  },
  furlanmarri: {
    brand: "FURLAN MARRI",
    origin: "GENÈVE",
    calibre: "CAL. FM-01",
    vph: "GPHG WINNER",
    bottomMark: "G E N E V A   D E S I G N",
    eyebrow: "INTERACTIVE 3D CONCEPT FOR FURLAN MARRI • GENEVA",
    heroTitleHtml: "Haute Horlogerie,<br /><em>Reimagined</em><br />in 3D.",
    lead: "Experience Furlan Marri's award-winning stepped lugs, sector precision, and mechanical artistry in interactive 60 FPS WebGL.",
    prices: { titanium: "$1,450", rosegold: "$1,850", platinum: "$2,450", emerald: "$1,650" },
  },
  baltic: {
    brand: "BALTIC",
    origin: "PARIS",
    calibre: "MR01 AUTO",
    vph: "MICRO-ROTOR",
    bottomMark: "A S S E M B L E D   I N   F R A N C E",
    eyebrow: "INTERACTIVE 3D CONCEPT FOR BALTIC WATCHES • PARIS",
    heroTitleHtml: "Timeless<br /><em>French</em><br />Craftsmanship.",
    lead: "Let collectors inspect Baltic's sculpted step-case, domed crystal, and intricate mechanical movement at 360° before every limited drop.",
    prices: { titanium: "$650", rosegold: "$890", platinum: "$1,150", emerald: "$780" },
  },
  brew: {
    brand: "BREW",
    origin: "NEW YORK",
    calibre: "METRIC CHRN",
    vph: "ESPRESSO TIMED",
    bottomMark: "N E W   Y O R K   D E S I G N",
    eyebrow: "INTERACTIVE 3D CONCEPT FOR BREW WATCH CO. • NYC",
    heroTitleHtml: "Industrial<br /><em>Precision</em><br />in Motion.",
    lead: "An interactive 3D product stage built for Brew Watch Co.—showcasing bold 70s-inspired geometry, tactile bevels, and chronograph craft.",
    prices: { titanium: "$450", rosegold: "$495", platinum: "$545", emerald: "$475" },
  },
};

export function getActiveWatchBrand() {
  const params = new URLSearchParams(window.location.search);
  const key = (params.get("brand") || "aurelia").toLowerCase();
  return { key: WATCH_BRANDS[key] ? key : "aurelia", data: WATCH_BRANDS[key] || WATCH_BRANDS.aurelia };
}
