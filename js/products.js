// Edit this list to change products. Later this will come from the database/API.
// featured: true = shows in "New arrivals" on the homepage. Extra products reuse p1-p4 images for now.
window.PRODUCTS = [
  { id: 1,  name: "The After Hours Jacket", color: "Oxblood",    price: 189, image: "images/p1.jpg", isNew: true,  featured: true,  category: "women",  sizes: ["XS","S","M","L"] },
  { id: 2,  name: "The Form Hoodie",        color: "Midnight",   price: 98,  image: "images/p2.jpg", isNew: false, featured: true,  category: "unisex", sizes: ["S","M","L","XL"] },
  { id: 3,  name: "The Drift Trouser",      color: "Slate",      price: 115, image: "images/p3.jpg", isNew: false, featured: true,  category: "men",    sizes: ["M","L","XL"] },
  { id: 4,  name: "The Studio Tee",         color: "Warm White", price: 58,  image: "images/p4.jpg", isNew: true,  featured: true,  category: "unisex", sizes: ["XS","S","M","L","XL"] },
  { id: 5,  name: "The Night Shift Coat",   color: "Charcoal",   price: 245, image: "images/p2.jpg", isNew: true,  featured: false, category: "men",    sizes: ["M","L","XL"] },
  { id: 6,  name: "The Soft Knit",          color: "Ink",        price: 125, image: "images/p4.jpg", isNew: false, featured: false, category: "women",  sizes: ["XS","S","M"] },
  { id: 7,  name: "The Cargo Pant",         color: "Stone",      price: 105, image: "images/p3.jpg", isNew: false, featured: false, category: "unisex", sizes: ["S","M","L","XL"] },
  { id: 8,  name: "The Layer Shirt",        color: "Navy",       price: 88,  image: "images/p2.jpg", isNew: false, featured: false, category: "men",    sizes: ["S","M","L"] },
  { id: 9,  name: "The Rework Bomber",      color: "Oxblood",    price: 165, image: "images/p1.jpg", isNew: true,  featured: false, category: "unisex", sizes: ["S","M","L"] },
  { id: 10, name: "The Slip Skirt",         color: "Slate",      price: 92,  image: "images/p3.jpg", isNew: false, featured: false, category: "women",  sizes: ["XS","S","M","L"] }
];
