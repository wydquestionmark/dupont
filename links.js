// Fill these with approved destinations. An empty entry opens the Coming soon panel.
window.galleryLinks = {
  youtube: '', tiktok: '', facebook: '', instagram: '', account: '',
  sell: '', buy: '', finance: '',
  porsche: 'http://www.porsche.com',
  ferrari: 'http://www.ferrari.com',
  lamborghini: 'https://www.lamborghini.com/en-en',
  rollsRoyce: 'https://www.rolls-roycemotorcars.com/en_US/home.html',
  mclaren: 'http://www.mclaren.com'
};

window.alternateListings = [
  ['2025 Ferrari Purosangue', 'ferrari/purosangue/2025/ZSG06VTA7S0313390/605444', '2025-ferrari-purosangue-0-1989501716'],
  ['2025 Ferrari Roma Spider', 'ferrari/roma--spider/2025/ZFF09RPA3S0320233/656885', '2025-ferrari-roma-289990-1365339790'],
  ['2025 Mercedes-Benz AMG G 63', 'mercedes-benz/amg--g--63/2025/W1NWH5AB9SX056649/656931', '2025-mercedes-benz-g-class-217900-1371631316'],
  ['2019 Aston Martin DBS Superleggera', 'aston--martin/dbs--superleggera/2019/SCFRMHAV7KGR01236/656883', '2019-aston--martin-dbs--superleggera-209950-656221497'],
  ['2020 Ferrari 488 Pista', 'ferrari/488--pista/2020/ZFF90HLA9L0254645/656906', '2020-ferrari-488--pista-1500000-541157695'],
  ['2026 Ferrari 296 GTS', 'ferrari/296--gts/2026/ZFF01SMA2T0330756/656938', '2026-ferrari-296--gts-431348-617113788']
].map(([title, path, photo]) => ({
  title,
  href: `https://www.dupontregistry.com/car/${path}?list=true`,
  src: `https://d2ujs0u2ekt0bo.cloudfront.net/cache/width_480/car/car-${path.split('/').at(-1)}/photo/${photo}.webp`
}));

window.listingMatColors = {
  "2018-porsche-911--gt2--rs-739650-1738382998.webp": "#ababab",
  "2024-lamborghini-revuelto-649991-651187791.webp": "#c1c3c5",
  "1957-mercedes-benz-300--sc-395000-34313731.webp": "#7d6c64",
  "2024-rimac-nevera-1427996-1891705025.webp": "#d4d5d7",
  "2021-ferrari-f8--tributo-469000-1567405.webp": "#babdc0",
  "2010-porsche-911--gt3-299995-1519983534.webp": "#d0d0d3",
  "2025-ferrari-purosangue-0-1989501716.webp": "#d4d4d4",
  "2025-ferrari-roma-289990-1365339790.webp": "#80817c",
  "2025-mercedes-benz-g-class-217900-1371631316.webp": "#bdaba9",
  "2019-aston--martin-dbs--superleggera-209950-656221497.webp": "#7b7a7d",
  "2020-ferrari-488--pista-1500000-541157695.webp": "#000000",
  "2026-ferrari-296--gts-431348-617113788.webp": "#d1d1d1"
};
