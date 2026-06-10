#ifndef HASHMAP_H
#define HASHMAP_H

typedef struct Product {
    char id[32];
    char name[64];
    char description[256];
    double price;
    char image_url[256];
    char category[64];
    double rating;
    int discount_percent;
} Product;

typedef struct HashMapNode {
    char key[32];
    Product value;
    struct HashMapNode* next;
} HashMapNode;

#define HASH_MAP_SIZE 101

typedef struct HashMap {
    HashMapNode* buckets[HASH_MAP_SIZE];
} HashMap;

HashMap* create_hashmap();
void free_hashmap(HashMap* map);
unsigned int hash(const char* key);
void hashmap_put(HashMap* map, const char* key, Product value);
Product* hashmap_get(HashMap* map, const char* key);
int hashmap_remove(HashMap* map, const char* key);
void populate_default_products(HashMap* map);

#endif
