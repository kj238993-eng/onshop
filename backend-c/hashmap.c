#include "hashmap.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

HashMap* create_hashmap() {
    HashMap* map = (HashMap*)malloc(sizeof(HashMap));
    if (!map) return NULL;
    for (int i = 0; i < HASH_MAP_SIZE; i++) {
        map->buckets[i] = NULL;
    }
    return map;
}

void free_hashmap(HashMap* map) {
    if (!map) return;
    for (int i = 0; i < HASH_MAP_SIZE; i++) {
        HashMapNode* curr = map->buckets[i];
        while (curr) {
            HashMapNode* temp = curr;
            curr = curr->next;
            free(temp);
        }
    }
    free(map);
}

unsigned int hash(const char* key) {
    unsigned int hash_val = 0;
    while (*key) {
        hash_val = (hash_val << 5) + *key++;
    }
    return hash_val % HASH_MAP_SIZE;
}

void hashmap_put(HashMap* map, const char* key, Product value) {
    if (!map || !key) return;
    unsigned int bucket = hash(key);
    
    HashMapNode* curr = map->buckets[bucket];
    while (curr) {
        if (strcmp(curr->key, key) == 0) {
            curr->value = value;
            return;
        }
        curr = curr->next;
    }
    
    HashMapNode* new_node = (HashMapNode*)malloc(sizeof(HashMapNode));
    if (!new_node) return;
    
    strncpy(new_node->key, key, sizeof(new_node->key) - 1);
    new_node->key[sizeof(new_node->key) - 1] = '\0';
    new_node->value = value;
    new_node->next = map->buckets[bucket];
    map->buckets[bucket] = new_node;
}

Product* hashmap_get(HashMap* map, const char* key) {
    if (!map || !key) return NULL;
    unsigned int bucket = hash(key);
    
    HashMapNode* curr = map->buckets[bucket];
    while (curr) {
        if (strcmp(curr->key, key) == 0) {
            return &(curr->value);
        }
        curr = curr->next;
    }
    return NULL;
}

int hashmap_remove(HashMap* map, const char* key) {
    if (!map || !key) return 0;
    unsigned int bucket = hash(key);
    
    HashMapNode* curr = map->buckets[bucket];
    HashMapNode* prev = NULL;
    
    while (curr) {
        if (strcmp(curr->key, key) == 0) {
            if (prev) {
                prev->next = curr->next;
            } else {
                map->buckets[bucket] = curr->next;
            }
            free(curr);
            return 1;
        }
        prev = curr;
        curr = curr->next;
    }
    return 0;
}

void populate_default_products(HashMap* map) {
    // Categories list (matching the screenshots):
    const char* categories[] = {
        "For You", "Fashion", "Mobiles", "Beauty", "Electronics", 
        "Home", "Appliances", "Toys", "Food & Health", "Auto Accessories", 
        "2 Wheelers", "Sports & Fitness", "Books", "Furniture"
    };
    int cat_count = 14;
    int items_per_cat = 15;
    
    // Product data templates to programmatically generate 210 products
    const char* brand_names[] = {
        "STARVIELLE", "INDICCLUB", "MACWEAR", "Berina", "REVATAKG",
        "Epson", "Apex", "Horizon", "Apple", "Samsung", "Lumen", "Nova",
        "Canon", "Philips", "Lenovo", "Nike", "Adidas", "Dell", "Sony"
    };
    int brands_len = 19;

    const char* product_nouns[14][15] = {
        // For You (Mix)
        {"Running Shoes", "Keratin Hair Spa", "iPhone 15 Pro", "Desk Lamp", "Washing Machine", "Lego Creative Set", "Organic Almond Milk", "Fast Car Charger", "Electric Scooter", "Anti-slip Yoga Mat", "DSA Practice Manual", "Ergonomic Office Chair", "Wireless Earbuds", "Travel Backpack", "Sports Sunglasses"},
        // Fashion
        {"Straight Fit Jeans", "Corduroy Trousers", "Casual Solid Shirt", "Flared Skirt", "Slim Fit Denim", "Cotton Kurta", "Hooded Jacket", "Leather Belt", "Canvas Sneaker", "Running Shoes", "Denim Jacket", "Printed T-Shirt", "Chino Shorts", "Silk Saree", "Woolen Sweater"},
        // Mobiles
        {"iPhone 15 Pro", "Galaxy S24 Ultra", "Realme P4 Lite", "OnePlus 12R", "Pixel 8 Pro", "Redmi Note 13", "Vivo V30 Pro", "Moto Edge 50", "Poco X6 Pro", "Nothing Phone 2a", "Redmi 13C", "OnePlus Nord 4", "iPhone 13 Mini", "Galaxy Z Flip 5", "Pixel 7a"},
        // Beauty
        {"Keratin Hair Spa", "Manicure Grooming Kit", "Argan Hair Oil", "Matte Lipstick", "Hydrating Face Wash", "Sunscreen SPF 50", "Aloe Vera Gel", "Charcoal Scrub", "Shaving Foam", "Body Lotion", "Hair Dryer", "Face Serum", "Eye Liner", "Nail Polish", "Perfume Spray"},
        // Electronics
        {"InkTank Printer", "WiFi Printer", "Mechanical Keyboard", "Soundbar Speakers", "Curved Gaming Monitor", "Bluetooth Headset", "Noise Cancelling Earbuds", "Portable SSD 1TB", "Full HD Web Camera", "Smart Projector", "Wireless Mouse", "USB-C Hub", "Tablet Stand", "Stylus Pen", "Laptop Cooling Pad"},
        // Home
        {"Desk Lamp", "LED Smart Bulb", "Glass Water Bottle", "Ceramic Coffee Mug", "Aroma Oil Diffuser", "Throw Pillow Case", "Microfiber Towel Set", "Desk Organizer", "Metal Wall Clock", "Scented Candle Set", "Flower Vase", "Table Runner", "Wall Painting", "Storage Basket", "Door Mat"},
        // Appliances
        {"Smart Refrigerator", "Washing Machine", "Convection Microwave", "Split Air Conditioner", "Dishwasher Machine", "Air Purifier", "Electric Kettle", "Garment Steamer", "Robot Vacuum Cleaner", "Induction Cooktop", "Hand Blender", "Food Processor", "Toaster Grill", "Air Fryer", "Vacuum Cleaner"},
        // Toys
        {"Plush Teddy Bear", "Lego Creative Set", "Remote Control Car", "Superhero Action Figure", "Strategy Board Game", "Rubiks Speed Cube", "Wooden Jigsaw Puzzle", "Doctor Play Set", "Diecast Model Bike", "Building Blocks Set", "Barbie Doll", "Water Gun", "Drawing Board", "Slime Kit", "Magic Set"},
        // Food & Health
        {"Organic Almond Milk", "Antioxidant Green Tea", "Raw Forest Honey", "Whey Protein Bar", "Rolled Oats Packet", "Cold Pressed Olive Oil", "Chia Seeds Bag", "Roasted Cashews Bowl", "Dark Chocolate Bar", "Multi-Vitamin Gummies", "Apple Cider Vinegar", "Peanut Butter", "Green Tea Bags", "Premium Basmati Rice", "Himalayan Pink Salt"},
        // Auto Accessories
        {"Fast Car Charger", "Dashboard Phone Mount", "Memory Foam Cushion", "PVC Car Mat Set", "Air Purifier Spray", "Steering Wheel Cover", "Microfiber Duster", "Tire Pressure Gauge", "Car Windshield Sunshade", "Emergency Jump Starter", "Car Cleaning Gel", "GPS Tracker", "Seat Organizer", "Scratch Remover", "Microfiber Cloths"},
        // 2 Wheelers
        {"Electric Scooter", "Full Face Helmet", "Leather Riding Gloves", "Waterproof Bike Cover", "Steel Disc Lock", "LED Indicator Lights", "Scooter Foot Mat", "Mobile Holder Clamp", "Rider Knee Guards", "Rear View Mirrors", "Chain Lube Spray", "Body Cover", "Seat Cover Mesh", "Number Plate Frame", "Bike Cover Premium"},
        // Sports & Fitness
        {"Anti-slip Yoga Mat", "Hex Dumbbell Set", "Elastic Resistance Bands", "Speed Skipping Rope", "Gym Shaker Bottle", "Ab Roller Wheel", "Badminton Racket Pair", "Leather Football", "Cricket Bat Willow", "Adjustable Hand Grip", "Gym Gloves", "Ankle Weights", "Pushup Bars", "Yoga Block", "Fitness Band"},
        // Books
        {"DSA Practice Manual", "C Programming Guide", "Science Fiction Novel", "Mystery Thriller Book", "Personal Finance Bestseller", "World History Textbook", "Self-Help Handbook", "Biographical Memoir", "Classic Poetry Anthology", "Startup Business Guide", "Fiction Novel", "Python Programming", "Calculus Textbook", "English Dictionary", "Encyclopedia"},
        // Furniture
        {"Ergonomic Office Chair", "Adjustable Study Table", "Solid Wood Dining Table", "Sofa Bed Lounger", "Modular Shoe Rack", "Bean Bag Cover", "Bedside Drawer Cabinet", "Portable Laptop Desk", "Metal Clothes Rack", "Folding Step Stool", "Wooden Wardrobe", "TV Entertainment Unit", "Recliner Chair", "Plastic Chair Set", "Study Table Wood"}
    };

    // Descriptions per category
    const char* desc_templates[] = {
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
    };

    // Unsplash category photos to make it look professional
    const char* img_categories[] = {
        "shopping", "fashion", "iphone", "beauty", "electronics",
        "home", "appliances", "toys", "food", "car",
        "motorcycle", "fitness", "book", "furniture"
    };

    // Load exact products first to match user's screenshots!
    // 1. STARVIELLE Men Straight Fit Mid Rise Jeans
    Product starvielle_jeans = {
        "p1_0", "STARVIELLE Men Straight Fit Mid Rise Jeans",
        "Premium stretchable denim, straight fit, mid rise, comfortable fit.",
        400.00,
        "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=400",
        "Fashion", 4.5, 69
    };
    hashmap_put(map, starvielle_jeans.id, starvielle_jeans);

    // 2. Berina Keratin Hair Spa
    Product berina_hair = {
        "p3_0", "Berina Professional | B C H&S Keratin Hair Spa",
        "Deep conditioning treatment for damaged and dry hair. Bio argan formula.",
        489.00,
        "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&q=80&w=400",
        "Beauty", 4.5, 45
    };
    hashmap_put(map, berina_hair.id, berina_hair);

    // 3. INDICCLUB Beige Corduroy Trousers
    Product indicclub_pants = {
        "p1_1", "INDICCLUB Men Regular Fit Beige Corduroy Trousers",
        "Regular fit, premium beige corduroy cloth, soft feel, durable stitching.",
        309.00,
        "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&q=80&w=400",
        "Fashion", 4.2, 69
    };
    hashmap_put(map, indicclub_pants.id, indicclub_pants);

    // 4. realme P4 Lite 5G
    Product realme_phone = {
        "p2_0", "realme P4 Lite 5G (Mosaic Green, 64GB)",
        "Segment's Only 7000mAh Battery, Ultra Bright Display 144Hz, 5G Connectivity.",
        14499.00,
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=400",
        "Mobiles", 4.6, 50
    };
    hashmap_put(map, realme_phone.id, realme_phone);

    // 5. REVATAKG Manicure Kit
    Product revatakg_kit = {
        "p3_1", "REVATAKG Stainless Steel 14 in 1 Grooming Kit",
        "Professional manicure set, stainless steel tools, travel case included.",
        145.00,
        "https://images.unsplash.com/photo-1607006342440-b709d4367c85?auto=format&fit=crop&q=80&w=400",
        "Beauty", 4.0, 85
    };
    hashmap_put(map, revatakg_kit.id, revatakg_kit);

    // 6. MACWEAR Casual Shirt
    Product macwear_shirt = {
        "p1_2", "MACWEAR Boys Regular Fit Solid Casual Shirt",
        "Boys regular fit light blue striped cotton shirt, casual button-down collar.",
        259.00,
        "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=80&w=400",
        "Fashion", 4.0, 87
    };
    hashmap_put(map, macwear_shirt.id, macwear_shirt);

    // 7. sarojani Flared White Skirt
    Product sarojani_skirt = {
        "p1_3", "sarojani Women Solid Flared White Skirt",
        "Solid tiered flared white maxi skirt, soft breathable linen.",
        256.00,
        "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=400",
        "Fashion", 4.1, 87
    };
    hashmap_put(map, sarojani_skirt.id, sarojani_skirt);

    // 8. Epson M1120 WiFi InkTank
    Product epson_m1120 = {
        "p4_0", "Epson M1120 Single Function WiFi Monochrome InkTank",
        "High print yield, low-cost printing, wireless WiFi connectivity, black and white.",
        14189.00,
        "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?auto=format&fit=crop&q=80&w=400",
        "Electronics", 4.3, 5
    };
    hashmap_put(map, epson_m1120.id, epson_m1120);

    // 9. Epson EcoTank L3260 (Color Printer PDP example)
    Product epson_l3260 = {
        "p4_1", "Epson EcoTank L3260 Multi-function WiFi Color Ink Tank Printer",
        "Print, Copy & Scan. All-in-one printer, color ink tank, ink-efficient printhead, WiFi Direct.",
        19000.00,
        "https://images.unsplash.com/photo-1563223552-30d01fda3ea6?auto=format&fit=crop&q=80&w=400",
        "Electronics", 4.3, 5
    };
    hashmap_put(map, epson_l3260.id, epson_l3260);

    // Let's generate all the remaining items (15 items per category)
    const char* img_ids[14][15] = {
        // For You (0)
        {"photo-1542291026-7eec264c27ff", "photo-1526947425960-945c6e72858f", "photo-1511707171634-5f897ff02aa9", "photo-1507473885765-e6ed057f782c", "photo-1584622650111-993a426fbf0a", "photo-1542291026-7eec264c27ff", "photo-1553456558-aff63285bdd1", "photo-1583863788434-e58a36330cf0", "photo-1599819811279-d5ad9cccf838", "photo-1592432678016-e910b452f9a2", "photo-1544947950-fa07a98d237f", "photo-1505797149-43b0069ec26b", "photo-1590658268037-6bf12165a8df", "photo-1553062407-98eeb64c6a62", "photo-1572635196237-14b3f281503f"},
        // Fashion (1)
        {"photo-1542272604-787c3835535d", "photo-1541099649105-f69ad21f3246", "photo-1596755094514-f87e34085b2c", "photo-1583391733956-3750e0ff4e8b", "photo-1576995853123-5a10305d93c0", "photo-1610030469983-98e550d6193c", "photo-1551028719-00167b16eac5", "photo-1582966772680-860e372bb558", "photo-1595950653106-6c9ebd614d3a", "photo-1542291026-7eec264c27ff", "photo-1611312449412-6cefac5dc3e4", "photo-1521572267360-ee0c2909d518", "photo-1591195853828-11db59a44f6b", "photo-1583391733956-3750e0ff4e8b", "photo-1578932750294-f5075e85f44a"},
        // Mobiles (2)
        {"photo-1511707171634-5f897ff02aa9", "photo-1610945265064-0e34e5519bbf", "photo-1598327105666-5b89351aff97", "photo-1580910051074-3eb694886505", "photo-1565630916779-e303be97b6f5", "photo-1585060544812-6b45742d762f", "photo-1616348436168-de43ad0db179", "photo-1512941937669-90a1b58e7e9c", "photo-1546054454-aa26e2b734c7", "photo-1605236453806-6ff36851218e", "photo-1523206489230-c012c64b2b48", "photo-1592899677977-9c10ca588bbd", "photo-1510557880182-3d4d3cba35a5", "photo-1557180295-76eee20ae8aa", "photo-1562408590-e32931084e23"},
        // Beauty (3)
        {"photo-1526947425960-945c6e72858f", "photo-1526947425960-945c6e72858f", "photo-1617897903246-719242758050", "photo-1586495777744-4413f21062fa", "photo-1556228720-195a672e8a03", "photo-1598440947619-2c35fc9aa908", "photo-1564419320461-6870880221ad", "photo-1601049541289-9b1b7bbbfe19", "photo-1596462502278-27bfdc403348", "photo-1512496015851-a90fb38ba796", "photo-1522337360788-8b13dee7a37e", "photo-1612817288484-6f916006741a", "photo-1512496015851-a90fb38ba796", "photo-1535585209827-a15fcdbc4c2d", "photo-1541643600914-78b084683601"},
        // Electronics (4)
        {"photo-1612815154858-60aa4c59eaa6", "photo-1612815154858-60aa4c59eaa6", "photo-1601445638532-3c6f6c3aa1d6", "photo-1545454675-3531b543be5d", "photo-1527443224154-c4a3942d3acf", "photo-1505740420928-5e560c06d30e", "photo-1590658268037-6bf12165a8df", "photo-1544244015-0df4b3ffc6b0", "photo-1593508512255-86ab42a8e620", "photo-1535016120720-40c646be5580", "photo-1615663245857-ac93bb7c39e7", "photo-1468495244123-6c6c332eeece", "photo-1612815154858-60aa4c59eaa6", "photo-1517694712202-14dd9538aa97", "photo-1587202372775-e229f172b9d7"},
        // Home (5)
        {"photo-1507473885765-e6ed057f782c", "photo-1550985616-10810253b84d", "photo-1602143407151-7111542de6e8", "photo-1514432324607-a09d9b4aefdd", "photo-1608571423902-eed4a5ad8108", "photo-1584100936595-c0654b55a2e2", "photo-1616627561950-9f746e330187", "photo-1593079831268-3381b0db4a77", "photo-1563861826100-9cb868fdbe1c", "photo-1603006905003-be475563bc59", "photo-1578500494198-246f612d3b3d", "photo-1522771739844-6a9f6d5f14af", "photo-1513519245088-0e12902e5a38", "photo-1544005313-94ddf0286df2", "photo-1600121848594-d8644e57abab"},
        // Appliances (6)
        {"photo-1588854337236-6889d631faa8", "photo-1584622650111-993a426fbf0a", "photo-1574269909862-7e1d70bb8078", "photo-1621905251189-08b45d6a269e", "photo-1585837575652-267c041d77d4", "photo-1513151233558-d860c5398176", "photo-1576092768241-dec231879fc3", "photo-1517646287270-a5a9ca602e5c", "photo-1558317374-067fb5f30001", "photo-1584622781564-1d987f7333c1", "photo-1578643463396-0997cb5328c1", "photo-1522337360788-8b13dee7a37e", "photo-1584622781564-1d987f7333c1", "photo-1584622650111-993a426fbf0a", "photo-1558317374-067fb5f30001"},
        // Toys (7)
        {"photo-1559251606-c623743a6d76", "photo-1559251606-c623743a6d76", "photo-1581235720704-06d3acfcb36f", "photo-1534447677768-be436bb09401", "photo-1610890716171-6b1bb98ffd09", "photo-1559251606-c623743a6d76", "photo-1559251606-c623743a6d76", "photo-1516627145497-ae6968895b74", "photo-1558981806-ec527fa84c39", "photo-1560942485-b2a11cc13456", "photo-1559251606-c623743a6d76", "photo-1506784983877-45594efa4cbe", "photo-1513364776144-60967b0f800f", "photo-1533928298208-27ff66555d8d", "photo-1596464716127-f2a82984de30"},
        // Food & Health (8)
        {"photo-1553456558-aff63285bdd1", "photo-1597481499750-3e6b22637e12", "photo-1587049352846-4a222e784d38", "photo-1590080875515-8a3a8dc5735e", "photo-1586444248902-2f64eddc13df", "photo-1474979266404-7eaacbcd87c5", "photo-1579758682665-53a1a614eea6", "photo-1611080626919-7cf5a9dbab5b", "photo-1553456558-aff63285bdd1", "photo-1615485290382-441e4d049cb5", "photo-1579758682665-53a1a614eea6", "photo-1611080626919-7cf5a9dbab5b", "photo-1590080875515-8a3a8dc5735e", "photo-1586201375761-83865001e31c", "photo-1615485290382-441e4d049cb5"},
        // Auto Accessories (9)
        {"photo-1583863788434-e58a36330cf0", "photo-1552519507-da3b142c6e3d", "photo-1614850523459-c2f4c699c52e", "photo-1552519507-da3b142c6e3d", "photo-1614850523459-c2f4c699c52e", "photo-1503376780353-7e6692767b70", "photo-1583947215259-38e31be8751f", "photo-1563206767-5b18f218e8de", "photo-1502877338535-766e1452684a", "photo-1621905251189-08b45d6a269e", "photo-1605647540924-852290f6b0d5", "photo-1552519507-da3b142c6e3d", "photo-1552519507-da3b142c6e3d", "photo-1518770660439-4636190af475", "photo-1599819811279-d5ad9cccf838"},
        // 2 Wheelers (10)
        {"photo-1599819811279-d5ad9cccf838", "photo-1609630875171-b1321377ee65", "photo-1516259762381-22954d7d3ad2", "photo-1558981806-ec527fa84c39", "photo-1621905251189-08b45d6a269e", "photo-1518770660439-4636190af475", "photo-1599819811279-d5ad9cccf838", "photo-1558981806-ec527fa84c39", "photo-1516259762381-22954d7d3ad2", "photo-1558981403-c5f9899a28bc", "photo-1485965120184-e220f721d03e", "photo-1558980664-769d59546b3d", "photo-1551028719-00167b16eac5", "photo-1558980664-769d59546b3d", "photo-1558981359-219d6364c9c8"},
        // Sports & Fitness (11)
        {"photo-1592432678016-e910b452f9a2", "photo-1638536532686-d610adfc8e5c", "photo-1517838277536-f5f99be501cd", "photo-1601422407692-ec4eeec1d9b3", "photo-1593079831268-3381b0db4a77", "photo-1517838277536-f5f99be501cd", "photo-1626224583764-f87db24ac4ea", "photo-1517747614396-d21a78b850e8", "photo-1593766827228-8737b4534aa6", "photo-1601422407692-ec4eeec1d9b3", "photo-1599058917212-d750089bc07e", "photo-1592432678016-e910b452f9a2", "photo-1584735935682-2f2b69dff9d2", "photo-1571019613454-1cb2f99b2d8b", "photo-1599058917212-d750089bc07e"},
        // Books (12)
        {"photo-1544947950-fa07a98d237f", "photo-1532012197267-da84d127e765", "photo-1512820790803-83ca734da794", "photo-1543002588-bfa74002ed7e", "photo-1554774853-aae0a22c8aa4", "photo-1497633762265-9d179a990aa6", "photo-1495640388908-05fa85288e61", "photo-1506880018603-83d5b814b5a6", "photo-1481627834876-b7833e8f5570", "photo-1515378791036-0648a3ef77b2", "photo-1541963463532-d68292c34b19", "photo-1509021436665-8f07dbf5bf1d", "photo-1601662528567-526cd06f6582", "photo-1506880018603-83d5b814b5a6", "photo-1497633762265-9d179a990aa6"},
        // Furniture (13)
        {"photo-1505797149-43b0069ec26b", "photo-1518455027359-f3f8164ba6bd", "photo-1615066390971-03e4e1c36ddf", "photo-1555041469-a586c61ea9bc", "photo-1595428774223-ef52624120d2", "photo-1583847268964-b28dc8f51f92", "photo-1532372320572-cda25653a26d", "photo-1531297484001-80022131f5a1", "photo-1567538096630-e0c55bd6374c", "photo-1503602642458-232111445657", "photo-1594620302200-9a762244a156", "photo-1616486338812-3dadae4b4ace", "photo-1567538096630-e0c55bd6374c", "photo-1518455027359-f3f8164ba6bd", "photo-1586023492125-27b2c045efd7"},
    };

    const double product_prices[14][15] = {
        // For You (0)
        {2499.00, 489.00, 129900.00, 899.00, 18999.00, 1499.00, 299.00, 599.00, 89999.00, 799.00, 499.00, 8999.00, 2499.00, 1499.00, 799.00},
        // Fashion (1)
        {999.00, 1499.00, 899.00, 1299.00, 1699.00, 1999.00, 2999.00, 799.00, 1199.00, 2499.00, 2299.00, 499.00, 699.00, 4999.00, 1599.00},
        // Mobiles (2)
        {129900.00, 119999.00, 14499.00, 39999.00, 79999.00, 17999.00, 32999.00, 24999.00, 18999.00, 21999.00, 9999.00, 27999.00, 49999.00, 94999.00, 35999.00},
        // Beauty (3)
        {489.00, 349.00, 599.00, 299.00, 199.00, 450.00, 249.00, 299.00, 149.00, 399.00, 1299.00, 699.00, 199.00, 149.00, 899.00},
        // Electronics (4)
        {14189.00, 19000.00, 3499.00, 6999.00, 18999.00, 1999.00, 2499.00, 5999.00, 1499.00, 29999.00, 899.00, 1299.00, 799.00, 1199.00, 1499.00},
        // Home (5)
        {899.00, 299.00, 399.00, 249.00, 999.00, 199.00, 599.00, 449.00, 899.00, 499.00, 699.00, 349.00, 1199.00, 499.00, 199.00},
        // Appliances (6)
        {45999.00, 18999.00, 7999.00, 32999.00, 24999.00, 11999.00, 1299.00, 1999.00, 14999.00, 2199.00, 1499.00, 3499.00, 999.00, 4999.00, 8999.00},
        // Toys (7)
        {599.00, 1499.00, 2499.00, 899.00, 799.00, 299.00, 499.00, 699.00, 1199.00, 899.00, 1299.00, 399.00, 599.00, 249.00, 499.00},
        // Food & Health (8)
        {299.00, 399.00, 599.00, 199.00, 149.00, 899.00, 249.00, 349.00, 199.00, 450.00, 399.00, 299.00, 199.00, 899.00, 149.00},
        // Auto Accessories (9)
        {599.00, 399.00, 1299.00, 1499.00, 249.00, 699.00, 349.00, 299.00, 499.00, 4999.00, 199.00, 1999.00, 499.00, 349.00, 299.00},
        // 2 Wheelers (10)
        {89999.00, 1899.00, 999.00, 499.00, 349.00, 249.00, 199.00, 399.00, 899.00, 449.00, 299.00, 399.00, 249.00, 149.00, 699.00},
        // Sports & Fitness (11)
        {799.00, 2499.00, 499.00, 299.00, 349.00, 499.00, 1299.00, 899.00, 1899.00, 399.00, 449.00, 699.00, 499.00, 299.00, 1999.00},
        // Books (12)
        {499.00, 399.00, 299.00, 349.00, 450.00, 799.00, 249.00, 399.00, 199.00, 499.00, 299.00, 599.00, 899.00, 199.00, 1499.00},
        // Furniture (13)
        {8999.00, 4999.00, 18999.00, 14999.00, 2499.00, 1299.00, 3499.00, 1199.00, 1599.00, 899.00, 19999.00, 7999.00, 12999.00, 2999.00, 4500.00},
    };

    for (int c = 0; c < cat_count; c++) {
        const char* cat_name = categories[c];
        
        for (int i = 0; i < items_per_cat; i++) {
            char pid[32];
            sprintf(pid, "p%d_%d", c, i);
            
            // If we already added this product above (our hardcoded ones), skip putting a generated one
            if (hashmap_get(map, pid) != NULL) {
                continue;
            }
            
            // Programmatic generation details
            // Determine brand, noun, description
            const char* brand = brand_names[(c * 3 + i) % brands_len];
            const char* noun = product_nouns[c][i];
            const char* desc = desc_templates[c];
            
            char name[64];
            sprintf(name, "%s %s", brand, noun);
            
            // Unsplash photo search keyword
            const char* img_id = img_ids[c][i];
            char img_url[256];
            if (strncmp(img_id, "photo-", 6) == 0) {
                sprintf(img_url, "https://images.unsplash.com/%s?auto=format&fit=crop&q=80&w=400", img_id);
            } else {
                sprintf(img_url, "https://images.unsplash.com/photo-%s?auto=format&fit=crop&q=80&w=400", img_id);
            }
            
            // Random pricing and ratings
            double base_price = product_prices[c][i];
            double rating = 4.0 + ((i + c) * 3 % 10) / 10.0;
            int discount = (i * 7 + c) % 40; // up to 40% discount
            
            Product gen_product;
            strcpy(gen_product.id, pid);
            strncpy(gen_product.name, name, sizeof(gen_product.name) - 1);
            gen_product.name[sizeof(gen_product.name) - 1] = '\0';
            strncpy(gen_product.description, desc, sizeof(gen_product.description) - 1);
            gen_product.description[sizeof(gen_product.description) - 1] = '\0';
            gen_product.price = base_price;
            strcpy(gen_product.image_url, img_url);
            strcpy(gen_product.category, cat_name);
            gen_product.rating = rating;
            gen_product.discount_percent = discount;
            
            hashmap_put(map, gen_product.id, gen_product);
        }
    }
}
