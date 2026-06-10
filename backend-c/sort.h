#ifndef SORT_H
#define SORT_H

#include "hashmap.h"

// Sorts an array of Products of size 'n' based on criteria:
// "price_asc"  - Price lowest to highest
// "price_desc" - Price highest to lowest
// "name_asc"   - Alphabetical name A-Z
// "name_desc"  - Alphabetical name Z-A
void quick_sort_products(Product* arr, int n, const char* sortBy);

#endif
