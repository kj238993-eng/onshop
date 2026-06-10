/**
 * CartX Atelier (Flipkart Inspired) — Frontend State & UI Controller
 * Handles C API communication with local JS simulation fallback
 */

const API_BASE = "http://localhost:8000/api";
let currentMode = "mock"; // "c_backend" or "mock"
let currentCategory = "For You"; // Active catalog filter category
let selectedBucketIndex = 0; // Active Hash Map bucket selected for details

// Global application state
let appState = {
    operation_log: "System initialized.",
    summary: {
        coupon: "",
        discount_percent: 0.00,
        discount_amount: 0.00,
        subtotal: 0.00,
        total: 0.00
    },
    undo_stack_size: 0,
    redo_stack_size: 0,
    cart: [],
    catalog: [],
    visualizer: {
        hashmap: [],
        linked_list: [],
        undo_stack: [],
        redo_stack: []
    }
};

// ==========================================
// LOCAL DATA STRUCTURES FOR SIMULATION MODE
// ==========================================

const DEFAULT_PRODUCTS = [];

// Helper to push a product if not exists
function addProduct(p) {
    if (!DEFAULT_PRODUCTS.some(x => x.id === p.id)) {
        DEFAULT_PRODUCTS.push(p);
    }
}

// 1. STARVIELLE Men Straight Fit Mid Rise Jeans
addProduct({
    id: "p1_0", name: "STARVIELLE Men Straight Fit Mid Rise Jeans",
    description: "Premium stretchable denim, straight fit, mid rise, comfortable fit.",
    price: 400.00,
    image_url: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=400",
    category: "Fashion", rating: 4.5, discount_percent: 69
});

// 2. Berina Keratin Hair Spa
addProduct({
    id: "p3_0", name: "Berina Professional | B C H&S Keratin Hair Spa",
    description: "Deep conditioning treatment for damaged and dry hair. Bio argan formula.",
    price: 489.00,
    image_url: "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&q=80&w=400",
    category: "Beauty", rating: 4.5, discount_percent: 45
});

// 3. INDICCLUB Beige Corduroy Trousers
addProduct({
    id: "p1_1", name: "INDICCLUB Men Regular Fit Beige Corduroy Trousers",
    description: "Regular fit, premium beige corduroy cloth, soft feel, durable stitching.",
    price: 309.00,
    image_url: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&q=80&w=400",
    category: "Fashion", rating: 4.2, discount_percent: 69
});

// 4. realme P4 Lite 5G
addProduct({
    id: "p2_0", name: "realme P4 Lite 5G (Mosaic Green, 64GB)",
    description: "Segment's Only 7000mAh Battery, Ultra Bright Display 144Hz, 5G Connectivity.",
    price: 14499.00,
    image_url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=400",
    category: "Mobiles", rating: 4.6, discount_percent: 50
});

// 5. REVATAKG Manicure Kit
addProduct({
    id: "p3_1", name: "REVATAKG Stainless Steel 14 in 1 Grooming Kit",
    description: "Professional manicure set, stainless steel tools, travel case included.",
    price: 145.00,
    image_url: "https://images.unsplash.com/photo-1607006342440-b709d4367c85?auto=format&fit=crop&q=80&w=400",
    category: "Beauty", rating: 4.0, discount_percent: 85
});

// 6. MACWEAR Casual Shirt
addProduct({
    id: "p1_2", name: "MACWEAR Boys Regular Fit Solid Casual Shirt",
    description: "Boys regular fit light blue striped cotton shirt, casual button-down collar.",
    price: 259.00,
    image_url: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=80&w=400",
    category: "Fashion", rating: 4.0, discount_percent: 87
});

// 7. sarojani Flared White Skirt
addProduct({
    id: "p1_3", name: "sarojani Women Solid Flared White Skirt",
    description: "Solid tiered flared white maxi skirt, soft breathable linen.",
    price: 256.00,
    image_url: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=400",
    category: "Fashion", rating: 4.1, discount_percent: 87
});

// 8. Epson M1120 WiFi InkTank
addProduct({
    id: "p4_0", name: "Epson M1120 Single Function WiFi Monochrome InkTank",
    description: "High print yield, low-cost printing, wireless WiFi connectivity, black and white.",
    price: 14189.00,
    image_url: "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?auto=format&fit=crop&q=80&w=400",
    category: "Electronics", rating: 4.3, discount_percent: 5
});

// 9. Epson EcoTank L3260
addProduct({
    id: "p4_1", name: "Epson EcoTank L3260 Multi-function WiFi Color Ink Tank Printer",
    description: "Print, Copy & Scan. All-in-one printer, color ink tank, ink-efficient printhead, WiFi Direct.",
    price: 19000.00,
    image_url: "https://images.unsplash.com/photo-1563223552-30d01fda3ea6?auto=format&fit=crop&q=80&w=400",
    category: "Electronics", rating: 4.3, discount_percent: 5
});

// Categories list matching C backend
const categories = [
    "For You", "Fashion", "Mobiles", "Beauty", "Electronics", 
    "Home", "Appliances", "Toys", "Food & Health", "Auto Accessories", 
    "2 Wheelers", "Sports & Fitness", "Books", "Furniture"
];

const brand_names = [
    "STARVIELLE", "INDICCLUB", "MACWEAR", "Berina", "REVATAKG",
    "Epson", "Apex", "Horizon", "Apple", "Samsung", "Lumen", "Nova",
    "Canon", "Philips", "Lenovo", "Nike", "Adidas", "Dell", "Sony"
];const product_nouns = [
    // For You
    ["Running Shoes", "Keratin Hair Spa", "iPhone 15 Pro", "Desk Lamp", "Washing Machine", "Lego Creative Set", "Organic Almond Milk", "Fast Car Charger", "Electric Scooter", "Anti-slip Yoga Mat", "DSA Practice Manual", "Ergonomic Office Chair", "Wireless Earbuds", "Travel Backpack", "Sports Sunglasses"],
    // Fashion
    ["Straight Fit Jeans", "Corduroy Trousers", "Casual Solid Shirt", "Flared Skirt", "Slim Fit Denim", "Cotton Kurta", "Hooded Jacket", "Leather Belt", "Canvas Sneaker", "Running Shoes", "Denim Jacket", "Printed T-Shirt", "Chino Shorts", "Silk Saree", "Woolen Sweater"],
    // Mobiles
    ["iPhone 15 Pro", "Galaxy S24 Ultra", "Realme P4 Lite", "OnePlus 12R", "Pixel 8 Pro", "Redmi Note 13", "Vivo V30 Pro", "Moto Edge 50", "Poco X6 Pro", "Nothing Phone 2a", "Redmi 13C", "OnePlus Nord 4", "iPhone 13 Mini", "Galaxy Z Flip 5", "Pixel 7a"],
    // Beauty
    ["Keratin Hair Spa", "Manicure Grooming Kit", "Argan Hair Oil", "Matte Lipstick", "Hydrating Face Wash", "Sunscreen SPF 50", "Aloe Vera Gel", "Charcoal Scrub", "Shaving Foam", "Body Lotion", "Hair Dryer", "Face Serum", "Eye Liner", "Nail Polish", "Perfume Spray"],
    // Electronics
    ["InkTank Printer", "WiFi Printer", "Mechanical Keyboard", "Soundbar Speakers", "Curved Gaming Monitor", "Bluetooth Headset", "Noise Cancelling Earbuds", "Portable SSD 1TB", "Full HD Web Camera", "Smart Projector", "Wireless Mouse", "USB-C Hub", "Tablet Stand", "Stylus Pen", "Laptop Cooling Pad"],
    // Home
    ["Desk Lamp", "LED Smart Bulb", "Glass Water Bottle", "Ceramic Coffee Mug", "Aroma Oil Diffuser", "Throw Pillow Case", "Microfiber Towel Set", "Desk Organizer", "Metal Wall Clock", "Scented Candle Set", "Flower Vase", "Table Runner", "Wall Painting", "Storage Basket", "Door Mat"],
    // Appliances
    ["Smart Refrigerator", "Washing Machine", "Convection Microwave", "Split Air Conditioner", "Dishwasher Machine", "Air Purifier", "Electric Kettle", "Garment Steamer", "Robot Vacuum Cleaner", "Induction Cooktop", "Hand Blender", "Food Processor", "Toaster Grill", "Air Fryer", "Vacuum Cleaner"],
    // Toys
    ["Plush Teddy Bear", "Lego Creative Set", "Remote Control Car", "Superhero Action Figure", "Strategy Board Game", "Rubiks Speed Cube", "Wooden Jigsaw Puzzle", "Doctor Play Set", "Diecast Model Bike", "Building Blocks Set", "Barbie Doll", "Water Gun", "Drawing Board", "Slime Kit", "Magic Set"],
    // Food & Health
    ["Organic Almond Milk", "Antioxidant Green Tea", "Raw Forest Honey", "Whey Protein Bar", "Rolled Oats Packet", "Cold Pressed Olive Oil", "Chia Seeds Bag", "Roasted Cashews Bowl", "Dark Chocolate Bar", "Multi-Vitamin Gummies", "Apple Cider Vinegar", "Peanut Butter", "Green Tea Bags", "Premium Basmati Rice", "Himalayan Pink Salt"],
    // Auto Accessories
    ["Fast Car Charger", "Dashboard Phone Mount", "Memory Foam Cushion", "PVC Car Mat Set", "Air Purifier Spray", "Steering Wheel Cover", "Microfiber Duster", "Tire Pressure Gauge", "Car Windshield Sunshade", "Emergency Jump Starter", "Car Cleaning Gel", "GPS Tracker", "Seat Organizer", "Scratch Remover", "Microfiber Cloths"],
    // 2 Wheelers
    ["Electric Scooter", "Full Face Helmet", "Leather Riding Gloves", "Waterproof Bike Cover", "Steel Disc Lock", "LED Indicator Lights", "Scooter Foot Mat", "Mobile Holder Clamp", "Rider Knee Guards", "Rear View Mirrors", "Chain Lube Spray", "Body Cover", "Seat Cover Mesh", "Number Plate Frame", "Bike Cover Premium"],
    // Sports & Fitness
    ["Anti-slip Yoga Mat", "Hex Dumbbell Set", "Elastic Resistance Bands", "Speed Skipping Rope", "Gym Shaker Bottle", "Ab Roller Wheel", "Badminton Racket Pair", "Leather Football", "Cricket Bat Willow", "Adjustable Hand Grip", "Gym Gloves", "Ankle Weights", "Pushup Bars", "Yoga Block", "Fitness Band"],
    // Books
    ["DSA Practice Manual", "C Programming Guide", "Science Fiction Novel", "Mystery Thriller Book", "Personal Finance Bestseller", "World History Textbook", "Self-Help Handbook", "Biographical Memoir", "Classic Poetry Anthology", "Startup Business Guide", "Fiction Novel", "Python Programming", "Calculus Textbook", "English Dictionary", "Encyclopedia"],
    // Furniture
    ["Ergonomic Office Chair", "Adjustable Study Table", "Solid Wood Dining Table", "Sofa Bed Lounger", "Modular Shoe Rack", "Bean Bag Cover", "Bedside Drawer Cabinet", "Portable Laptop Desk", "Metal Clothes Rack", "Folding Step Stool", "Wooden Wardrobe", "TV Entertainment Unit", "Recliner Chair", "Plastic Chair Set", "Study Table Wood"]
];

const desc_templates = [
    "High quality materials, designed for durability and performance.",
    "Perfect blend of comfort, style, and modern aesthetics.",
    "Equipped with advanced features for standard everyday convenience.",
    "Formulated with rich ingredients to enrich your lifestyle.",
    "Cutting-edge technology delivering ultra fast performance.",
    "Adds an elegant touch of utility to your modern home setup.",
    "Energy efficient operation matching international quality standards.",
    "Child-safe materials designed to stimulate creative learning.",
    "Natural, nutrient-rich choice for health-conscious individuals.",
    "Heavy-duty build, perfect companion for long journeys.",
    "Safety certified accessories designed for maximum protection.",
    "Designed to optimize your workouts and tracking progress.",
    "Engaging content, structured layout, written by industry experts.",
    "Space saving design, sturdy frame, matches any modern interior."
];

// Programmatic generation loop
const img_ids = [
    // For You (0)
    ["photo-1542291026-7eec264c27ff", "photo-1526947425960-945c6e72858f", "photo-1511707171634-5f897ff02aa9", "photo-1507473885765-e6ed057f782c", "photo-1584622650111-993a426fbf0a", "photo-1542291026-7eec264c27ff", "photo-1553456558-aff63285bdd1", "photo-1583863788434-e58a36330cf0", "photo-1599819811279-d5ad9cccf838", "photo-1592432678016-e910b452f9a2", "photo-1544947950-fa07a98d237f", "photo-1505797149-43b0069ec26b", "photo-1590658268037-6bf12165a8df", "photo-1553062407-98eeb64c6a62", "photo-1572635196237-14b3f281503f"],
    // Fashion (1)
    ["photo-1542272604-787c3835535d", "photo-1541099649105-f69ad21f3246", "photo-1596755094514-f87e34085b2c", "photo-1583391733956-3750e0ff4e8b", "photo-1576995853123-5a10305d93c0", "photo-1610030469983-98e550d6193c", "photo-1551028719-00167b16eac5", "photo-1582966772680-860e372bb558", "photo-1595950653106-6c9ebd614d3a", "photo-1542291026-7eec264c27ff", "photo-1611312449412-6cefac5dc3e4", "photo-1521572267360-ee0c2909d518", "photo-1591195853828-11db59a44f6b", "photo-1583391733956-3750e0ff4e8b", "photo-1578932750294-f5075e85f44a"],
    // Mobiles (2)
    ["photo-1511707171634-5f897ff02aa9", "photo-1610945265064-0e34e5519bbf", "photo-1598327105666-5b89351aff97", "photo-1580910051074-3eb694886505", "photo-1565630916779-e303be97b6f5", "photo-1585060544812-6b45742d762f", "photo-1616348436168-de43ad0db179", "photo-1512941937669-90a1b58e7e9c", "photo-1546054454-aa26e2b734c7", "photo-1605236453806-6ff36851218e", "photo-1523206489230-c012c64b2b48", "photo-1592899677977-9c10ca588bbd", "photo-1510557880182-3d4d3cba35a5", "photo-1557180295-76eee20ae8aa", "photo-1562408590-e32931084e23"],
    // Beauty (3)
    ["photo-1526947425960-945c6e72858f", "photo-1526947425960-945c6e72858f", "photo-1617897903246-719242758050", "photo-1586495777744-4413f21062fa", "photo-1556228720-195a672e8a03", "photo-1598440947619-2c35fc9aa908", "photo-1564419320461-6870880221ad", "photo-1601049541289-9b1b7bbbfe19", "photo-1596462502278-27bfdc403348", "photo-1512496015851-a90fb38ba796", "photo-1522337360788-8b13dee7a37e", "photo-1612817288484-6f916006741a", "photo-1512496015851-a90fb38ba796", "photo-1535585209827-a15fcdbc4c2d", "photo-1541643600914-78b084683601"],
    // Electronics (4)
    ["photo-1612815154858-60aa4c59eaa6", "photo-1612815154858-60aa4c59eaa6", "photo-1601445638532-3c6f6c3aa1d6", "photo-1545454675-3531b543be5d", "photo-1527443224154-c4a3942d3acf", "photo-1505740420928-5e560c06d30e", "photo-1590658268037-6bf12165a8df", "photo-1544244015-0df4b3ffc6b0", "photo-1593508512255-86ab42a8e620", "photo-1535016120720-40c646be5580", "photo-1615663245857-ac93bb7c39e7", "photo-1468495244123-6c6c332eeece", "photo-1612815154858-60aa4c59eaa6", "photo-1517694712202-14dd9538aa97", "photo-1587202372775-e229f172b9d7"],
    // Home (5)
    ["photo-1507473885765-e6ed057f782c", "photo-1550985616-10810253b84d", "photo-1602143407151-7111542de6e8", "photo-1514432324607-a09d9b4aefdd", "photo-1608571423902-eed4a5ad8108", "photo-1584100936595-c0654b55a2e2", "photo-1616627561950-9f746e330187", "photo-1593079831268-3381b0db4a77", "photo-1563861826100-9cb868fdbe1c", "photo-1603006905003-be475563bc59", "photo-1578500494198-246f612d3b3d", "photo-1522771739844-6a9f6d5f14af", "photo-1513519245088-0e12902e5a38", "photo-1544005313-94ddf0286df2", "photo-1600121848594-d8644e57abab"],
    // Appliances (6)
    ["photo-1588854337236-6889d631faa8", "photo-1584622650111-993a426fbf0a", "photo-1574269909862-7e1d70bb8078", "photo-1621905251189-08b45d6a269e", "photo-1585837575652-267c041d77d4", "photo-1513151233558-d860c5398176", "photo-1576092768241-dec231879fc3", "photo-1517646287270-a5a9ca602e5c", "photo-1558317374-067fb5f30001", "photo-1584622781564-1d987f7333c1", "photo-1578643463396-0997cb5328c1", "photo-1522337360788-8b13dee7a37e", "photo-1584622781564-1d987f7333c1", "photo-1584622650111-993a426fbf0a", "photo-1558317374-067fb5f30001"],
    // Toys (7)
    ["photo-1559251606-c623743a6d76", "photo-1559251606-c623743a6d76", "photo-1581235720704-06d3acfcb36f", "photo-1534447677768-be436bb09401", "photo-1610890716171-6b1bb98ffd09", "photo-1559251606-c623743a6d76", "photo-1559251606-c623743a6d76", "photo-1516627145497-ae6968895b74", "photo-1558981806-ec527fa84c39", "photo-1560942485-b2a11cc13456", "photo-1559251606-c623743a6d76", "photo-1506784983877-45594efa4cbe", "photo-1513364776144-60967b0f800f", "photo-1533928298208-27ff66555d8d", "photo-1596464716127-f2a82984de30"],
    // Food & Health (8)
    ["photo-1553456558-aff63285bdd1", "photo-1597481499750-3e6b22637e12", "photo-1587049352846-4a222e784d38", "photo-1590080875515-8a3a8dc5735e", "photo-1586444248902-2f64eddc13df", "photo-1474979266404-7eaacbcd87c5", "photo-1579758682665-53a1a614eea6", "photo-1611080626919-7cf5a9dbab5b", "photo-1553456558-aff63285bdd1", "photo-1615485290382-441e4d049cb5", "photo-1579758682665-53a1a614eea6", "photo-1611080626919-7cf5a9dbab5b", "photo-1590080875515-8a3a8dc5735e", "photo-1586201375761-83865001e31c", "photo-1615485290382-441e4d049cb5"],
    // Auto Accessories (9)
    ["photo-1583863788434-e58a36330cf0", "photo-1552519507-da3b142c6e3d", "photo-1614850523459-c2f4c699c52e", "photo-1552519507-da3b142c6e3d", "photo-1614850523459-c2f4c699c52e", "photo-1503376780353-7e6692767b70", "photo-1583947215259-38e31be8751f", "photo-1563206767-5b18f218e8de", "photo-1502877338535-766e1452684a", "photo-1621905251189-08b45d6a269e", "photo-1605647540924-852290f6b0d5", "photo-1552519507-da3b142c6e3d", "photo-1552519507-da3b142c6e3d", "photo-1518770660439-4636190af475", "photo-1599819811279-d5ad9cccf838"],
    // 2 Wheelers (10)
    ["photo-1599819811279-d5ad9cccf838", "photo-1609630875171-b1321377ee65", "photo-1516259762381-22954d7d3ad2", "photo-1558981806-ec527fa84c39", "photo-1621905251189-08b45d6a269e", "photo-1518770660439-4636190af475", "photo-1599819811279-d5ad9cccf838", "photo-1558981806-ec527fa84c39", "photo-1516259762381-22954d7d3ad2", "photo-1558981403-c5f9899a28bc", "photo-1485965120184-e220f721d03e", "photo-1558980664-769d59546b3d", "photo-1551028719-00167b16eac5", "photo-1558980664-769d59546b3d", "photo-1558981359-219d6364c9c8"],
    // Sports & Fitness (11)
    ["photo-1592432678016-e910b452f9a2", "photo-1638536532686-d610adfc8e5c", "photo-1517838277536-f5f99be501cd", "photo-1601422407692-ec4eeec1d9b3", "photo-1593079831268-3381b0db4a77", "photo-1517838277536-f5f99be501cd", "photo-1626224583764-f87db24ac4ea", "photo-1517747614396-d21a78b850e8", "photo-1593766827228-8737b4534aa6", "photo-1601422407692-ec4eeec1d9b3", "photo-1599058917212-d750089bc07e", "photo-1592432678016-e910b452f9a2", "photo-1584735935682-2f2b69dff9d2", "photo-1571019613454-1cb2f99b2d8b", "photo-1599058917212-d750089bc07e"],
    // Books (12)
    ["photo-1544947950-fa07a98d237f", "photo-1532012197267-da84d127e765", "photo-1512820790803-83ca734da794", "photo-1543002588-bfa74002ed7e", "photo-1554774853-aae0a22c8aa4", "photo-1497633762265-9d179a990aa6", "photo-1495640388908-05fa85288e61", "photo-1506880018603-83d5b814b5a6", "photo-1481627834876-b7833e8f5570", "photo-1515378791036-0648a3ef77b2", "photo-1541963463532-d68292c34b19", "photo-1509021436665-8f07dbf5bf1d", "photo-1601662528567-526cd06f6582", "photo-1506880018603-83d5b814b5a6", "photo-1497633762265-9d179a990aa6"],
    // Furniture (13)
    ["photo-1505797149-43b0069ec26b", "photo-1518455027359-f3f8164ba6bd", "photo-1615066390971-03e4e1c36ddf", "photo-1555041469-a586c61ea9bc", "photo-1595428774223-ef52624120d2", "photo-1583847268964-b28dc8f51f92", "photo-1532372320572-cda25653a26d", "photo-1531297484001-80022131f5a1", "photo-1567538096630-e0c55bd6374c", "photo-1503602642458-232111445657", "photo-1594620302200-9a762244a156", "photo-1616486338812-3dadae4b4ace", "photo-1567538096630-e0c55bd6374c", "photo-1518455027359-f3f8164ba6bd", "photo-1586023492125-27b2c045efd7"],
];

const product_prices = [
    // For You (0)
    [2499.00, 489.00, 129900.00, 899.00, 18999.00, 1499.00, 299.00, 599.00, 89999.00, 799.00, 499.00, 8999.00, 2499.00, 1499.00, 799.00],
    // Fashion (1)
    [999.00, 1499.00, 899.00, 1299.00, 1699.00, 1999.00, 2999.00, 799.00, 1199.00, 2499.00, 2299.00, 499.00, 699.00, 4999.00, 1599.00],
    // Mobiles (2)
    [129900.00, 119999.00, 14499.00, 39999.00, 79999.00, 17999.00, 32999.00, 24999.00, 18999.00, 21999.00, 9999.00, 27999.00, 49999.00, 94999.00, 35999.00],
    // Beauty (3)
    [489.00, 349.00, 599.00, 299.00, 199.00, 450.00, 249.00, 299.00, 149.00, 399.00, 1299.00, 699.00, 199.00, 149.00, 899.00],
    // Electronics (4)
    [14189.00, 19000.00, 3499.00, 6999.00, 18999.00, 1999.00, 2499.00, 5999.00, 1499.00, 29999.00, 899.00, 1299.00, 799.00, 1199.00, 1499.00],
    // Home (5)
    [899.00, 299.00, 399.00, 249.00, 999.00, 199.00, 599.00, 449.00, 899.00, 499.00, 699.00, 349.00, 1199.00, 499.00, 199.00],
    // Appliances (6)
    [45999.00, 18999.00, 7999.00, 32999.00, 24999.00, 11999.00, 1299.00, 1999.00, 14999.00, 2199.00, 1499.00, 3499.00, 999.00, 4999.00, 8999.00],
    // Toys (7)
    [599.00, 1499.00, 2499.00, 899.00, 799.00, 299.00, 499.00, 699.00, 1199.00, 899.00, 1299.00, 399.00, 599.00, 249.00, 499.00],
    // Food & Health (8)
    [299.00, 399.00, 599.00, 199.00, 149.00, 899.00, 249.00, 349.00, 199.00, 450.00, 399.00, 299.00, 199.00, 899.00, 149.00],
    // Auto Accessories (9)
    [599.00, 399.00, 1299.00, 1499.00, 249.00, 699.00, 349.00, 299.00, 499.00, 4999.00, 199.00, 1999.00, 499.00, 349.00, 299.00],
    // 2 Wheelers (10)
    [89999.00, 1899.00, 999.00, 499.00, 349.00, 249.00, 199.00, 399.00, 899.00, 449.00, 299.00, 399.00, 249.00, 149.00, 699.00],
    // Sports & Fitness (11)
    [799.00, 2499.00, 499.00, 299.00, 349.00, 499.00, 1299.00, 899.00, 1899.00, 399.00, 449.00, 699.00, 499.00, 299.00, 1999.00],
    // Books (12)
    [499.00, 399.00, 299.00, 349.00, 450.00, 799.00, 249.00, 399.00, 199.00, 499.00, 299.00, 599.00, 899.00, 199.00, 1499.00],
    // Furniture (13)
    [8999.00, 4999.00, 18999.00, 14999.00, 2499.00, 1299.00, 3499.00, 1199.00, 1599.00, 899.00, 19999.00, 7999.00, 12999.00, 2999.00, 4500.00],
];

for (let c = 0; c < categories.length; c++) {
    const cat_name = categories[c];
    for (let i = 0; i < 15; i++) {
        const pid = `p${c}_${i}`;
        if (DEFAULT_PRODUCTS.some(x => x.id === pid)) {
            continue;
        }
        
        const brand = brand_names[(c * 3 + i) % brand_names.length];
        const noun = product_nouns[c][i];
        const desc = desc_templates[c];
        const name = `${brand} ${noun}`;
        
        const img_id = img_ids[c][i];
        let img_url;
        if (img_id.startsWith("photo-")) {
            img_url = `https://images.unsplash.com/${img_id}?auto=format&fit=crop&q=80&w=400`;
        } else {
            img_url = `https://images.unsplash.com/photo-${img_id}?auto=format&fit=crop&q=80&w=400`;
        }
        
        let base_price = product_prices[c][i];
        const rating = 4.0 + ((i + c) * 3 % 10) / 10.0;
        const discount = (i * 7 + c) % 40;
        
        addProduct({
            id: pid,
            name: name,
            description: desc,
            price: base_price,
            image_url: img_url,
            category: cat_name,
            rating: rating,
            discount_percent: discount
        });
    }
}

function hashStr(key) {
    let hashVal = 0;
    for (let i = 0; i < key.length; i++) {
        hashVal = (hashVal << 5) + key.charCodeAt(i);
    }
    return Math.abs(hashVal) % 101;
}

class TrieNode {
    constructor() {
        this.children = {};
        this.product_ids = [];
        this.is_end = false;
    }
}
class JS_Trie {
    constructor() {
        this.root = new TrieNode();
    }
    insert(word, product_id) {
        let curr = this.root;
        for (let char of word.toLowerCase()) {
            if (!curr.children[char]) {
                curr.children[char] = new TrieNode();
            }
            curr = curr.children[char];
            if (!curr.product_ids.includes(product_id)) {
                curr.product_ids.push(product_id);
            }
        }
        curr.is_end = true;
    }
    insertProduct(productName, id) {
        const delims = /[ \t\r\n.,!?\-()_@/*+]+/;
        const tokens = productName.split(delims);
        for (let t of tokens) {
            if (t.trim().length > 0) {
                this.insert(t.trim(), id);
            }
        }
    }
    searchPrefix(prefix) {
        let curr = this.root;
        for (let char of prefix.toLowerCase()) {
            if (!curr.children[char]) return [];
            curr = curr.children[char];
        }
        let results = [];
        const dfs = (node) => {
            for (let id of node.product_ids) {
                if (!results.includes(id)) results.push(id);
            }
            for (let child in node.children) {
                dfs(node.children[child]);
            }
        };
        dfs(curr);
        return results;
    }
}
const jsTrie = new JS_Trie();
DEFAULT_PRODUCTS.forEach(p => jsTrie.insertProduct(p.name, p.id));

function jsQuickSort(arr, criteria) {
    if (arr.length <= 1) return arr;
    const pivot = arr[arr.length - 1];
    const left = [];
    const right = [];
    const compare = (a, b) => {
        if (criteria === "price_asc") return a.price - b.price;
        if (criteria === "price_desc") return b.price - a.price;
        if (criteria === "name_desc") return b.name.localeCompare(a.name);
        return a.name.localeCompare(b.name);
    };
    for (let i = 0; i < arr.length - 1; i++) {
        if (compare(arr[i], pivot) <= 0) {
            left.push(arr[i]);
        } else {
            right.push(arr[i]);
        }
    }
    return [...jsQuickSort(left, criteria), pivot, ...jsQuickSort(right, criteria)];
}

let simCart = [];
let simUndoStack = [];
let simRedoStack = [];
let simCoupon = "";
let simDiscountPercent = 0.0;
let simCatalogFilter = null;
let simCatalogSort = "name_asc";

function createSimSnapshot() {
    return {
        items: simCart.map(i => ({ ...i })),
        coupon: simCoupon,
        discount_percent: simDiscountPercent
    };
}
function restoreSimSnapshot(snapshot) {
    simCart = snapshot.items.map(i => ({ ...i }));
    simCoupon = snapshot.coupon;
    simDiscountPercent = snapshot.discount_percent;
}

function executeSimAction(action, ...params) {
    let logMsg = "";
    if (action === "init") {
        simCart = [];
        simUndoStack = [];
        simRedoStack = [];
        simCoupon = "";
        simDiscountPercent = 0.0;
        logMsg = "Initialized client simulation state.";
    }
    else if (action === "add") {
        const [pid, qty] = params;
        const p = DEFAULT_PRODUCTS.find(x => x.id === pid);
        if (p) {
            simUndoStack.push(createSimSnapshot());
            simRedoStack = [];
            const existing = simCart.find(i => i.product_id === pid);
            if (existing) {
                existing.quantity += parseInt(qty);
            } else {
                simCart.push({ product_id: pid, quantity: parseInt(qty) });
            }
            logMsg = `Added ${qty} '${p.name}' to cart. Undo snapshot pushed.`;
        }
    }
    else if (action === "remove") {
        const [pid] = params;
        const p = DEFAULT_PRODUCTS.find(x => x.id === pid);
        const idx = simCart.findIndex(i => i.product_id === pid);
        if (idx !== -1) {
            simUndoStack.push(createSimSnapshot());
            simRedoStack = [];
            simCart.splice(idx, 1);
            logMsg = `Removed '${p ? p.name : pid}' from cart. Undo snapshot pushed.`;
        }
    }
    else if (action === "update") {
        const [pid, qty] = params;
        const p = DEFAULT_PRODUCTS.find(x => x.id === pid);
        const existing = simCart.find(i => i.product_id === pid);
        if (existing) {
            simUndoStack.push(createSimSnapshot());
            simRedoStack = [];
            if (qty <= 0) {
                simCart = simCart.filter(i => i.product_id !== pid);
                logMsg = `Removed '${p ? p.name : pid}' due to zero quantity.`;
            } else {
                existing.quantity = parseInt(qty);
                logMsg = `Updated '${p ? p.name : pid}' quantity to ${qty}.`;
            }
        }
    }
    else if (action === "clear") {
        if (simCart.length > 0) {
            simUndoStack.push(createSimSnapshot());
            simRedoStack = [];
            simCart = [];
            logMsg = "Cleared cart. Undo snapshot pushed.";
        } else {
            logMsg = "Cart is already empty.";
        }
    }
    else if (action === "undo") {
        if (simUndoStack.length > 0) {
            simRedoStack.push(createSimSnapshot());
            const snap = simUndoStack.pop();
            restoreSimSnapshot(snap);
            logMsg = "Undid last action. Restored snapshot from Undo Stack.";
        } else {
            logMsg = "Undo stack is empty!";
        }
    }
    else if (action === "redo") {
        if (simRedoStack.length > 0) {
            simUndoStack.push(createSimSnapshot());
            const snap = simRedoStack.pop();
            restoreSimSnapshot(snap);
            logMsg = "Redid action. Restored snapshot from Redo Stack.";
        } else {
            logMsg = "Redo stack is empty!";
        }
    }
    else if (action === "coupon") {
        const [code] = params;
        simUndoStack.push(createSimSnapshot());
        simRedoStack = [];
        if (code === "DISCOUNT10") {
            simCoupon = "DISCOUNT10";
            simDiscountPercent = 10.0;
            logMsg = "Applied coupon 'DISCOUNT10' (10% off).";
        } else if (code === "DISCOUNT20") {
            simCoupon = "DISCOUNT20";
            simDiscountPercent = 20.0;
            logMsg = "Applied coupon 'DISCOUNT20' (20% off).";
        } else if (code === "WELCOME50") {
            simCoupon = "WELCOME50";
            simDiscountPercent = 50.0;
            logMsg = "Applied coupon 'WELCOME50' (50% off).";
        } else if (code === "CLEAR" || !code) {
            simCoupon = "";
            simDiscountPercent = 0.0;
            logMsg = "Removed coupon.";
        } else {
            simUndoStack.pop();
            logMsg = `Invalid coupon code '${code}'.`;
        }
    }
    else if (action === "search") {
        const [q] = params;
        simCatalogFilter = q && q.trim() ? q.trim() : null;
        logMsg = q ? `Trie searched prefix '${q}'.` : "Reset search filter.";
    }
    else if (action === "sort") {
        const [by] = params;
        simCatalogSort = by;
        logMsg = `Sorted catalog by C-like Quick Sort: '${by}'.`;
    }

    let filteredCatalog = DEFAULT_PRODUCTS;
    if (simCatalogFilter) {
        const matchingIds = jsTrie.searchPrefix(simCatalogFilter);
        filteredCatalog = DEFAULT_PRODUCTS.filter(p => matchingIds.includes(p.id));
    }
    filteredCatalog = jsQuickSort(filteredCatalog, simCatalogSort);

    let subtotal = 0.0;
    const cartItemsMapped = simCart.map(item => {
        const p = DEFAULT_PRODUCTS.find(x => x.id === item.product_id);
        const itemSubtotal = p ? p.price * item.quantity : 0;
        subtotal += itemSubtotal;
        return {
            product_id: item.product_id,
            quantity: item.quantity,
            name: p ? p.name : "Unknown",
            price: p ? p.price : 0,
            image_url: p ? p.image_url : ""
        };
    });
    const discountAmount = subtotal * (simDiscountPercent / 100.0);
    const total = subtotal - discountAmount;

    const hashBuckets = Array.from({ length: 101 }, (_, idx) => ({
        bucket_index: idx,
        chain: []
    }));
    DEFAULT_PRODUCTS.forEach(p => {
        const bucket = hashStr(p.id);
        if (hashBuckets[bucket]) {
            hashBuckets[bucket].chain.push(p.id);
        }
    });

    const listVisualizer = simCart.map((item, idx) => ({
        product_id: item.product_id,
        prev_ptr: idx > 0 ? simCart[idx - 1].product_id : "NULL",
        next_ptr: idx < simCart.length - 1 ? simCart[idx + 1].product_id : "NULL"
    }));

    appState = {
        operation_log: logMsg,
        summary: {
            coupon: simCoupon,
            discount_percent: simDiscountPercent,
            discount_amount: discountAmount,
            subtotal: subtotal,
            total: total
        },
        undo_stack_size: simUndoStack.length,
        redo_stack_size: simRedoStack.length,
        cart: cartItemsMapped,
        catalog: filteredCatalog,
        visualizer: {
            hashmap: hashBuckets,
            linked_list: listVisualizer,
            undo_stack: [...simUndoStack].reverse(),
            redo_stack: [...simRedoStack].reverse()
        }
    };
    renderUI();
}

// ==========================================
// API CLIENT IMPLEMENTATION
// ==========================================

async function apiRequest(endpoint, method = "GET", body = null) {
    const options = {
        method: method,
        headers: { "Content-Type": "application/json" }
    };
    if (body) options.body = JSON.stringify(body);
    const response = await fetch(`${API_BASE}${endpoint}`, options);
    if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
    return await response.json();
}

async function updateStateFromBackend(endpoint, method = "GET", body = null) {
    if (currentMode === "mock") {
        let action = "state";
        let params = [];
        if (endpoint.startsWith("/cart/add")) {
            action = "add";
            params = [body.productId, body.quantity];
        } else if (endpoint.startsWith("/cart/remove")) {
            action = "remove";
            params = [body.productId];
        } else if (endpoint.startsWith("/cart/update")) {
            action = "update";
            params = [body.productId, body.quantity];
        } else if (endpoint.startsWith("/cart/clear")) {
            action = "clear";
        } else if (endpoint.startsWith("/cart/undo")) {
            action = "undo";
        } else if (endpoint.startsWith("/cart/redo")) {
            action = "redo";
        } else if (endpoint.startsWith("/cart/coupon")) {
            action = "coupon";
            params = [body.code];
        } else if (endpoint.startsWith("/catalog/search")) {
            action = "search";
            const urlParams = new URLSearchParams(endpoint.split("?")[1]);
            params = [urlParams.get("q")];
        } else if (endpoint.startsWith("/catalog/sort")) {
            action = "sort";
            const urlParams = new URLSearchParams(endpoint.split("?")[1]);
            params = [urlParams.get("by")];
        }
        executeSimAction(action, ...params);
        return;
    }

    try {
        const state = await apiRequest(endpoint, method, body);
        appState = state;
        renderUI();
    } catch (err) {
        console.warn("Backend request failed, falling back to local simulation.", err);
        switchToMockMode("C backend API connection lost. Switched to Simulation Mode.");
    }
}

function switchToMockMode(reasonMsg) {
    currentMode = "mock";
    const badge = document.getElementById("api-status");
    if (badge) badge.className = "api-status-badge offline";
    const badgeText = document.getElementById("api-status-text");
    if (badgeText) badgeText.innerText = "C Backend: Offline (Mocking)";
    
    logTerminal(`[System] ${reasonMsg}`, "error-line");
    
    simCart = appState.cart.map(i => ({ product_id: i.product_id, quantity: i.quantity }));
    simCoupon = appState.summary.coupon;
    simDiscountPercent = appState.summary.discount_percent;
    simUndoStack = [];
    simRedoStack = [];
    
    executeSimAction("state");
}

async function checkBackendConnection() {
    try {
        const state = await apiRequest("/state");
        currentMode = "c_backend";
        
        const badge = document.getElementById("api-status");
        if (badge) badge.className = "api-status-badge online";
        const badgeText = document.getElementById("api-status-text");
        if (badgeText) badgeText.innerText = "C Backend: Online (Live C)";
        
        logTerminal("[System] Connected to C backend HTTP bridge server.", "success-line");
        appState = state;
        renderUI();
    } catch (err) {
        switchToMockMode("C backend offline. Running in JavaScript simulation mode.");
    }
}

// ==========================================
// UI RENDERING CONTROLLER (FLIPKART STYLE)
// ==========================================

function logTerminal(text, type = "c-line") {
    const logsContainer = document.getElementById("terminal-logs");
    if (!logsContainer) return;
    const line = document.createElement("div");
    line.className = `terminal-line ${type}`;
    const time = new Date().toLocaleTimeString();
    line.innerText = `[${time}] ${text}`;
    logsContainer.appendChild(line);
    logsContainer.scrollTop = logsContainer.scrollHeight;
}

function renderUI() {
    if (appState.operation_log) {
        const lineClass = appState.operation_log.startsWith("Error") ? "error-line" : "c-line";
        logTerminal(`[C Backend] ${appState.operation_log}`, lineClass);
    }
    
    // Filter by Category first (client side logic for clean UX)
    let displayCatalog = appState.catalog;
    const searchInput = document.getElementById("search-input");
    const searchVal = searchInput ? searchInput.value.trim() : "";
    if (!searchVal && currentCategory !== "All") {
        displayCatalog = appState.catalog.filter(p => p.category === currentCategory);
    }

    // Render Catalog Grid
    const catalogGrid = document.getElementById("catalog-grid");
    catalogGrid.innerHTML = "";
    document.getElementById("catalog-count").innerText = `${displayCatalog.length} Items`;
    
    if (displayCatalog.length === 0) {
        catalogGrid.innerHTML = `<div class="empty-cart-message"><p>No items found in this category.</p></div>`;
    } else {
        displayCatalog.forEach(product => {
            const discPercent = product.discount_percent || 0;
            const originalPrice = discPercent > 0 ? (product.price / (1 - discPercent / 100)) : product.price;
            
            const card = document.createElement("div");
            card.className = "product-card";
            card.innerHTML = `
                <div class="product-img-wrapper">
                    <img src="${product.image_url}" alt="${product.name}">
                    ${discPercent > 0 ? `<div class="product-badge-discount">${discPercent}% OFF</div>` : ''}
                </div>
                <div class="product-info">
                    <span class="product-category-tag">${product.category}</span>
                    <h3>${product.name}</h3>
                    
                    <div class="product-rating-row">
                        <span class="rating-badge">${product.rating.toFixed(1)} ★</span>
                        <span class="assured-badge">CartX Assured</span>
                    </div>
                    
                    <p class="product-desc">${product.description}</p>
                    
                    <div class="product-footer">
                        <div class="price-container">
                            <span class="product-price">₹${product.price.toFixed(2)}</span>
                            ${discPercent > 0 ? `<span class="product-original-price">₹${originalPrice.toFixed(0)}</span>` : ''}
                        </div>
                        <button class="btn-add-cart">Add to Cart</button>
                    </div>
                </div>
            `;
            
            // Add click listener to the Add to Cart button inside card
            card.querySelector(".btn-add-cart").addEventListener("click", (e) => {
                e.stopPropagation(); // Avoid opening PDP view
                addToCart(product.id, 1);
            });
            
            // Click on product card opens detailed PDP view
            card.addEventListener("click", () => {
                showProductDetail(product.id);
            });
            
            catalogGrid.appendChild(card);
        });
    }

    // Render Cart items
    const cartItemsContainer = document.getElementById("cart-items");
    cartItemsContainer.innerHTML = "";
    
    if (appState.cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart-message">
                <span class="cart-icon-empty">🛒</span>
                <p>Your cart is empty.</p>
            </div>
        `;
    } else {
        appState.cart.forEach(item => {
            const row = document.createElement("div");
            row.className = "cart-item-row";
            row.innerHTML = `
                <img class="cart-item-img" src="${item.image_url}" alt="${item.name}">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <span class="cart-item-price">₹${item.price.toFixed(2)}</span>
                </div>
                <div class="cart-item-qty-controls">
                    <button class="qty-btn" onclick="updateQty('${item.product_id}', ${item.quantity - 1})">-</button>
                    <span class="qty-val">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQty('${item.product_id}', ${item.quantity + 1})">+</button>
                </div>
                <button class="btn-remove-item" onclick="removeFromCart('${item.product_id}')">×</button>
            `;
            cartItemsContainer.appendChild(row);
        });
    }

    // Render calculations summary
    document.getElementById("summary-subtotal").innerText = `₹${appState.summary.subtotal.toFixed(2)}`;
    document.getElementById("summary-total").innerText = `₹${appState.summary.total.toFixed(2)}`;
    
    const discRow = document.getElementById("summary-discount-row");
    if (appState.summary.discount_percent > 0) {
        discRow.style.display = "flex";
        document.getElementById("summary-discount-percent").innerText = appState.summary.discount_percent.toFixed(0);
        document.getElementById("summary-discount-amount").innerText = `-₹${appState.summary.discount_amount.toFixed(2)}`;
    } else {
        discRow.style.display = "none";
    }

    const couponPill = document.getElementById("active-coupon-pill");
    if (appState.summary.coupon) {
        couponPill.style.display = "flex";
        document.getElementById("coupon-pill-text").innerText = appState.summary.coupon;
        document.getElementById("coupon-input").value = "";
    } else {
        couponPill.style.display = "none";
    }

    const undoBtn = document.getElementById("btn-undo");
    undoBtn.disabled = appState.undo_stack_size === 0;
    document.getElementById("undo-size").innerText = appState.undo_stack_size;

    const redoBtn = document.getElementById("btn-redo");
    redoBtn.disabled = appState.redo_stack_size === 0;
    document.getElementById("redo-size").innerText = appState.redo_stack_size;

    // Update cart badge quantity in top header
    const badge = document.getElementById("cart-badge-qty");
    if (badge) {
        let totalQty = appState.cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.innerText = totalQty;
    }

    // Update Visualizer
    renderVisualizer();
}

function renderVisualizer() {
    // A. Cart Doubly Linked List Viz
    const listContainer = document.getElementById("list-viz-container");
    listContainer.innerHTML = "";
    const cartNodes = appState.visualizer.linked_list;
    
    if (cartNodes.length === 0) {
        listContainer.innerHTML = `<div class="stack-empty-text">Cart Linked List is empty. Node pointers will render here.</div>`;
    } else {
        cartNodes.forEach((node, index) => {
            const nodeDiv = document.createElement("div");
            nodeDiv.className = "list-node-card";
            
            let markers = "";
            if (index === 0) markers += `<span class="node-label-head">H</span>`;
            if (index === cartNodes.length - 1) markers += `<span class="node-label-tail">T</span>`;
            
            nodeDiv.innerHTML = `
                ${markers}
                <div class="node-ptr-sec prev">${node.prev_ptr}</div>
                <div class="node-data-sec">
                    <span>${node.product_id}</span>
                    <span class="badge" style="background:rgba(40, 116, 240, 0.1); color:#2874f0; border-color:rgba(40, 116, 240, 0.2)">node</span>
                </div>
                <div class="node-ptr-sec next">${node.next_ptr}</div>
            `;
            listContainer.appendChild(nodeDiv);
            
            if (index < cartNodes.length - 1) {
                const arrow = document.createElement("div");
                arrow.className = "node-link-arrow";
                arrow.innerText = "⇅";
                listContainer.appendChild(arrow);
            }
        });
    }

    // B. HashMap Catalog Viz
    const hashContainer = document.getElementById("hash-viz-container");
    hashContainer.innerHTML = "";
    const mapBuckets = appState.visualizer.hashmap;
    
    if (mapBuckets && mapBuckets.length > 0) {
        // Render compact grid of bucket blocks
        const gridDiv = document.createElement("div");
        gridDiv.className = "hash-buckets-grid";
        
        mapBuckets.forEach(bucket => {
            const block = document.createElement("div");
            block.className = "bucket-block";
            if (bucket.chain.length > 0) {
                block.classList.add("has-items");
            }
            if (bucket.bucket_index === selectedBucketIndex) {
                block.classList.add("active-bucket");
            }
            block.innerText = bucket.bucket_index;
            
            // Set bucket active and update chain details on click
            block.addEventListener("click", () => {
                selectedBucketIndex = bucket.bucket_index;
                renderVisualizer();
            });
            
            gridDiv.appendChild(block);
        });
        hashContainer.appendChild(gridDiv);
        
        // Render detailed collision chain box below the grid
        const detailsBox = document.createElement("div");
        detailsBox.className = "bucket-chain-details-box";
        
        const selBucket = mapBuckets[selectedBucketIndex] || { bucket_index: selectedBucketIndex, chain: [] };
        
        const detailsTitle = document.createElement("div");
        detailsTitle.className = "bucket-details-title";
        detailsTitle.innerText = `Bucket #${selectedBucketIndex} Chain Details (${selBucket.chain.length} keys):`;
        detailsBox.appendChild(detailsTitle);
        
        const chainNodesDiv = document.createElement("div");
        chainNodesDiv.className = "visual-chain-nodes";
        
        if (selBucket.chain.length === 0) {
            chainNodesDiv.innerHTML = `<span class="bucket-empty-text">NULL</span>`;
        } else {
            selBucket.chain.forEach((key, kIdx) => {
                const node = document.createElement("span");
                node.className = "chain-node";
                node.innerText = key;
                chainNodesDiv.appendChild(node);
                
                const arrow = document.createElement("span");
                arrow.className = "chain-arrow";
                arrow.innerText = " → ";
                chainNodesDiv.appendChild(arrow);
            });
            const nullNode = document.createElement("span");
            nullNode.className = "bucket-empty-text";
            nullNode.innerText = "NULL";
            chainNodesDiv.appendChild(nullNode);
        }
        detailsBox.appendChild(chainNodesDiv);
        hashContainer.appendChild(detailsBox);
    }

    // C. Stacks History Viz
    const undoViz = document.getElementById("undo-stack-viz");
    const redoViz = document.getElementById("redo-stack-viz");
    
    undoViz.innerHTML = "";
    redoViz.innerHTML = "";
    
    const undoStack = appState.visualizer.undo_stack;
    const redoStack = appState.visualizer.redo_stack;
    
    if (!undoStack || undoStack.length === 0) {
        undoViz.innerHTML = `<div class="stack-empty-text">Undo Stack empty</div>`;
    } else {
        undoStack.forEach((frame, idx) => {
            const elem = document.createElement("div");
            elem.className = "stack-element";
            const itemsSummary = frame.items.length > 0
                ? frame.items.map(i => `${i.id}(${i.qty})`).join(", ")
                : "Empty Cart";
                
            elem.innerHTML = `
                <div class="stack-elem-header">
                    <span>Frame #${undoStack.length - idx}</span>
                    <span>${frame.coupon ? frame.coupon : "No Coupon"}</span>
                </div>
                <div class="stack-elem-items">${itemsSummary}</div>
            `;
            undoViz.appendChild(elem);
        });
    }

    if (!redoStack || redoStack.length === 0) {
        redoViz.innerHTML = `<div class="stack-empty-text">Redo Stack empty</div>`;
    } else {
        redoStack.forEach((frame, idx) => {
            const elem = document.createElement("div");
            elem.className = "stack-element";
            const itemsSummary = frame.items.length > 0
                ? frame.items.map(i => `${i.id}(${i.qty})`).join(", ")
                : "Empty Cart";
                
            elem.innerHTML = `
                <div class="stack-elem-header">
                    <span>Frame #${redoStack.length - idx}</span>
                    <span>${frame.coupon ? frame.coupon : "No Coupon"}</span>
                </div>
                <div class="stack-elem-items">${itemsSummary}</div>
            `;
            redoViz.appendChild(elem);
        });
    }
}

// ==========================================
// INTERACTIVE API DISPATCH ACTIONS
// ==========================================

window.addToCart = function(productId, quantity = 1) {
    updateStateFromBackend("/cart/add", "POST", { productId, quantity });
};

window.removeFromCart = function(productId) {
    updateStateFromBackend("/cart/remove", "POST", { productId });
};

window.updateQty = function(productId, quantity) {
    updateStateFromBackend("/cart/update", "POST", { productId, quantity });
};

window.selectCategory = function(category, element) {
    currentCategory = category;
    
    // Toggle active category tab styling
    document.querySelectorAll(".category-pill").forEach(el => {
        el.classList.remove("active");
    });
    element.classList.add("active");
    
    // Trigger visual log
    logTerminal(`[System] Filtered catalog category to: '${category}'`, "system-line");
    renderUI();
};

// ==========================================
// SETUP TAB BUTTON CLICK INTERACTION
// ==========================================

document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        
        const tabId = btn.getAttribute("data-tab");
        document.querySelectorAll(".tab-content").forEach(tc => tc.classList.remove("active"));
        document.getElementById(tabId).classList.add("active");
    });
});

// ==========================================
// EVENT LISTENERS & SETUP
// ==========================================

document.getElementById("btn-undo").addEventListener("click", () => {
    updateStateFromBackend("/cart/undo", "POST");
});

document.getElementById("btn-redo").addEventListener("click", () => {
    updateStateFromBackend("/cart/redo", "POST");
});

document.getElementById("btn-clear-cart").addEventListener("click", () => {
    updateStateFromBackend("/cart/clear", "POST");
});

document.getElementById("btn-apply-coupon").addEventListener("click", () => {
    const val = document.getElementById("coupon-input").value.trim().toUpperCase();
    if (val) {
        updateStateFromBackend("/cart/coupon", "POST", { code: val });
    }
});

document.getElementById("btn-remove-coupon").addEventListener("click", () => {
    updateStateFromBackend("/cart/coupon", "POST", { code: "CLEAR" });
});

document.getElementById("btn-checkout").addEventListener("click", () => {
    openCheckoutModal();
});

let searchDebounce = null;
document.getElementById("search-input").addEventListener("input", (e) => {
    clearTimeout(searchDebounce);
    const queryVal = e.target.value;
    searchDebounce = setTimeout(() => {
        updateStateFromBackend(`/catalog/search?q=${encodeURIComponent(queryVal)}`);
    }, 150);
});

document.getElementById("sort-select").addEventListener("change", (e) => {
    const val = e.target.value;
    updateStateFromBackend(`/catalog/sort?by=${val}`);
});

// ==========================================
// PRODUCT DETAIL PAGE (PDP) CONTROLLERS & DATA
// ==========================================

function getSpecifications(product) {
    const specs = [
        { name: "Brand", value: product.name.split(" ")[0] },
        { name: "Model Name", value: product.name }
    ];
    
    if (product.category === "Fashion") {
        specs.push({ name: "Fabric", value: product.name.includes("Corduroy") ? "Corduroy" : (product.name.includes("Jeans") ? "Stretchable Denim" : "Premium Cotton") });
        specs.push({ name: "Fit", value: product.name.includes("Straight") ? "Straight Fit" : "Regular Fit" });
        specs.push({ name: "Occasion", value: "Casual Wear" });
    } else if (product.category === "Mobiles") {
        specs.push({ name: "Operating System", value: product.name.includes("iPhone") ? "iOS 17" : "Android 14" });
        specs.push({ name: "Primary Camera", value: product.name.includes("Ultra") ? "200MP + 50MP + 12MP" : "48MP + 12MP + 12MP" });
        specs.push({ name: "Secondary Camera", value: "12MP Front Camera" });
        specs.push({ name: "Battery Capacity", value: "5000 mAh" });
    } else if (product.category === "Beauty") {
        specs.push({ name: "Form", value: product.name.includes("Oil") ? "Oil" : (product.name.includes("Kit") ? "Stainless Steel Tools" : "Cream/Spa") });
        specs.push({ name: "Applied For", value: "Hair care, Grooming, Skin hydration" });
        specs.push({ name: "Organic", value: "Yes" });
    } else if (product.category === "Electronics") {
        specs.push({ name: "Connectivity Technology", value: product.name.includes("WiFi") ? "Wi-Fi, USB, Ethernet" : "USB Type-C, Bluetooth" });
        specs.push({ name: "Compatible Devices", value: "Laptops, Desktops, Smartphones" });
        specs.push({ name: "Warranty Summary", value: "1 Year Domestic Warranty" });
    } else if (product.category === "Home" || product.category === "Furniture") {
        specs.push({ name: "Primary Material", value: "Solid Wood / High-grade ABS" });
        specs.push({ name: "Assembly Required", value: "Pre-assembled / Simple DIY" });
    } else if (product.category === "Appliances") {
        specs.push({ name: "Energy Rating", value: "5 Star" });
        specs.push({ name: "Voltage", value: "220-240 V" });
    } else if (product.category === "Books") {
        specs.push({ name: "Language", value: "English" });
        specs.push({ name: "Pages", value: "348 Pages" });
        specs.push({ name: "Binding", value: "Paperback" });
    } else {
        specs.push({ name: "Type", value: "Standard Retail Grade" });
        specs.push({ name: "Warranty", value: "1 Year Manufacturer Warranty" });
    }
    
    return specs;
}

window.showProductDetail = function(productId) {
    const product = appState.catalog.find(p => p.id === productId);
    if (!product) return;
    
    document.getElementById("dashboard-view").style.display = "none";
    document.getElementById("pdp-view").style.display = "grid";
    
    document.getElementById("pdp-breadcrumbs").innerText = `Home / ${product.category} / ${product.name}`;
    document.getElementById("pdp-title").innerText = product.name;
    document.getElementById("pdp-rating").innerText = `${product.rating.toFixed(1)} ★`;
    
    const reviewsHash = Math.abs(hashStr(productId));
    const ratingsCount = (reviewsHash * 357 % 8000) + 120;
    const reviewsCount = Math.floor(ratingsCount * 0.15) + 12;
    document.getElementById("pdp-reviews-count").innerText = `${ratingsCount.toLocaleString()} Ratings & ${reviewsCount.toLocaleString()} Reviews`;
    
    const discPercent = product.discount_percent || 0;
    const originalPrice = discPercent > 0 ? (product.price / (1 - discPercent / 100)) : product.price;
    
    document.getElementById("pdp-price").innerText = `₹${product.price.toFixed(2)}`;
    
    if (discPercent > 0) {
        document.getElementById("pdp-original-price").style.display = "inline";
        document.getElementById("pdp-original-price").innerText = `₹${originalPrice.toFixed(0)}`;
        document.getElementById("pdp-discount-percent").style.display = "inline";
        document.getElementById("pdp-discount-percent").innerText = `↓ ${discPercent}% OFF`;
    } else {
        document.getElementById("pdp-original-price").style.display = "none";
        document.getElementById("pdp-discount-percent").style.display = "none";
    }
    
    const pdpThumbs = document.getElementById("pdp-thumbs");
    pdpThumbs.innerHTML = "";
    
    const imageVariations = [
        product.image_url,
        product.image_url + "&flip=h",
        product.image_url.includes("&fit=crop") 
            ? product.image_url.replace("&fit=crop", "&fit=crop&crop=focalpoint&fp-z=1.6") 
            : product.image_url + "&fit=crop&crop=focalpoint&fp-z=1.6"
    ];
    
    imageVariations.forEach((url, index) => {
        const thumbImg = document.createElement("img");
        thumbImg.className = `pdp-thumb-item ${index === 0 ? 'active' : ''}`;
        thumbImg.src = url;
        thumbImg.alt = `${product.name} View ${index + 1}`;
        
        thumbImg.addEventListener("click", () => {
            document.querySelectorAll(".pdp-thumb-item").forEach(t => t.classList.remove("active"));
            thumbImg.classList.add("active");
            document.getElementById("pdp-main-img").src = url;
        });
        
        pdpThumbs.appendChild(thumbImg);
    });
    
    document.getElementById("pdp-main-img").src = product.image_url;
    
    const specsTable = document.getElementById("pdp-specs-table");
    specsTable.innerHTML = "";
    const specs = getSpecifications(product);
    specs.forEach(s => {
        const row = document.createElement("div");
        row.className = "spec-row";
        row.innerHTML = `
            <div class="spec-name">${s.name}</div>
            <div class="spec-value">${s.value}</div>
        `;
        specsTable.appendChild(row);
    });
    
    const addCartBtn = document.getElementById("pdp-btn-add-cart");
    const buyBtn = document.getElementById("pdp-btn-buy");
    
    const newAddCart = addCartBtn.cloneNode(true);
    addCartBtn.parentNode.replaceChild(newAddCart, addCartBtn);
    
    const newBuy = buyBtn.cloneNode(true);
    buyBtn.parentNode.replaceChild(newBuy, buyBtn);
    
    newAddCart.addEventListener("click", () => {
        addToCart(product.id, 1);
        logTerminal(`[PDP] Clicked Add to Cart for '${product.name}'.`, "system-line");
    });
    
    newBuy.addEventListener("click", () => {
        addToCart(product.id, 1);
        logTerminal(`[PDP] Clicked Buy Now. Direct checkout for '${product.name}'.`, "success-line");
        setTimeout(() => {
            document.getElementById("btn-checkout").click();
        }, 100);
    });
    
    logTerminal(`[System] Opened product detail view for: '${product.name}'`, "system-line");
};

window.closeProductDetail = function() {
    document.getElementById("dashboard-view").style.display = "grid";
    document.getElementById("pdp-view").style.display = "none";
    logTerminal(`[System] Returned to catalog dashboard.`, "system-line");
};

window.toggleCartDrawer = function() {
    const cartDrawer = document.getElementById("cart-drawer");
    const overlay = document.getElementById("drawer-overlay");
    const vizDrawer = document.getElementById("visualizer-panel");
    
    // Close other drawer first
    vizDrawer.classList.remove("active");
    
    // Toggle active state
    cartDrawer.classList.toggle("active");
    
    // Show overlay if cart drawer is now active
    if (cartDrawer.classList.contains("active")) {
        overlay.classList.add("active");
    } else {
        overlay.classList.remove("active");
    }
};

window.toggleVisualizerDrawer = function() {
    const vizDrawer = document.getElementById("visualizer-panel");
    const overlay = document.getElementById("drawer-overlay");
    const cartDrawer = document.getElementById("cart-drawer");
    
    // Close other drawer first
    cartDrawer.classList.remove("active");
    
    // Toggle active state
    vizDrawer.classList.toggle("active");
    
    // Show overlay if viz drawer is now active
    if (vizDrawer.classList.contains("active")) {
        overlay.classList.add("active");
    } else {
        overlay.classList.remove("active");
    }
};

window.closeAllDrawers = function() {
    document.getElementById("cart-drawer").classList.remove("active");
    document.getElementById("visualizer-panel").classList.remove("active");
    document.getElementById("drawer-overlay").classList.remove("active");
};

window.addEventListener("DOMContentLoaded", () => {
    checkBackendConnection();
    
    // Delivery Location selector click handler
    const locSelector = document.querySelector(".location-selector");
    if (locSelector) {
        locSelector.addEventListener("click", () => {
            const loc = prompt("Enter ZIP code or City for delivery:");
            if (loc && loc.trim() !== "") {
                const locTextEl = document.querySelector(".location-selector .loc-text");
                if (locTextEl) {
                    locTextEl.innerHTML = `Deliver to: <strong>${loc.trim()}</strong> <span class="loc-link">Change</span>`;
                    logTerminal(`[System] Delivery location updated to: ${loc.trim()}`, "system-line");
                }
            }
        });
    }
});

// Checkout controllers
window.openCheckoutModal = function() {
    if (appState.cart.length === 0) {
        logTerminal("[Checkout] Cannot checkout: Cart is empty.", "error-line");
        alert("Your cart is empty! Please add products before checking out.");
        return;
    }
    // Set total price in modal
    document.getElementById("checkout-total-val").innerText = appState.summary.total.toFixed(2);
    
    // Close cart drawer
    closeAllDrawers();
    
    // Show modal overlay
    document.getElementById("checkout-modal").style.display = "flex";
    
    // Reset forms and show step 1
    goToAddressStep();
};

window.closeCheckoutModal = function() {
    document.getElementById("checkout-modal").style.display = "none";
};

window.goToAddressStep = function() {
    document.getElementById("checkout-step-1").style.display = "flex";
    document.getElementById("checkout-step-2").style.display = "none";
    document.getElementById("checkout-step-3").style.display = "none";
    
    document.getElementById("step-ind-1").className = "step-indicator active";
    document.getElementById("step-line-1").className = "step-line";
    document.getElementById("step-ind-2").className = "step-indicator";
    document.getElementById("step-line-2").className = "step-line";
    document.getElementById("step-ind-3").className = "step-indicator";
};

window.goToPaymentStep = function() {
    const name = document.getElementById("ship-name").value.trim();
    const addr = document.getElementById("ship-address").value.trim();
    const city = document.getElementById("ship-city").value.trim();
    const pin = document.getElementById("ship-pin").value.trim();
    
    if (!name || !addr || !city || !pin) {
        alert("Please fill all shipping details!");
        return;
    }
    
    document.getElementById("checkout-step-1").style.display = "none";
    document.getElementById("checkout-step-2").style.display = "flex";
    document.getElementById("checkout-step-3").style.display = "none";
    
    document.getElementById("step-ind-1").className = "step-indicator complete";
    document.getElementById("step-line-1").className = "step-line active";
    document.getElementById("step-ind-2").className = "step-indicator active";
    document.getElementById("step-line-2").className = "step-line";
    document.getElementById("step-ind-3").className = "step-indicator";
};

window.completeOrder = function() {
    const orderId = "ORD-" + Math.floor(10000000 + Math.random() * 90000000);
    const finalTotal = appState.summary.total.toFixed(2);
    
    document.getElementById("success-order-id").innerText = orderId;
    document.getElementById("success-total-paid").innerText = "₹" + finalTotal;
    
    document.getElementById("checkout-step-1").style.display = "none";
    document.getElementById("checkout-step-2").style.display = "none";
    document.getElementById("checkout-step-3").style.display = "flex";
    
    document.getElementById("step-ind-1").className = "step-indicator complete";
    document.getElementById("step-line-1").className = "step-line complete";
    document.getElementById("step-ind-2").className = "step-indicator complete";
    document.getElementById("step-line-2").className = "step-line complete";
    document.getElementById("step-ind-3").className = "step-indicator complete active";
    
    logTerminal(`[Checkout] Order ${orderId} placed successfully. Total paid: ₹${finalTotal}`, "success-line");
    
    updateStateFromBackend("/cart/clear", "POST");
};

window.finishCheckoutProcess = function() {
    closeCheckoutModal();
    document.getElementById("shipping-form").reset();
};
