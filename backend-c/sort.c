#include "sort.h"
#include <string.h>

static void swap(Product* a, Product* b) {
    Product temp = *a;
    *a = *b;
    *b = temp;
}

static int compare(Product a, Product b, const char* sortBy) {
    if (strcmp(sortBy, "price_asc") == 0) {
        if (a.price < b.price) return -1;
        if (a.price > b.price) return 1;
        return 0;
    } else if (strcmp(sortBy, "price_desc") == 0) {
        if (a.price > b.price) return -1;
        if (a.price < b.price) return 1;
        return 0;
    } else if (strcmp(sortBy, "name_desc") == 0) {
        return strcmp(b.name, a.name);
    } else {
        // Default to name_asc
        return strcmp(a.name, b.name);
    }
}

static int partition(Product* arr, int low, int high, const char* sortBy) {
    Product pivot = arr[high];
    int i = (low - 1);
    
    for (int j = low; j < high; j++) {
        if (compare(arr[j], pivot, sortBy) <= 0) {
            i++;
            swap(&arr[i], &arr[j]);
        }
    }
    swap(&arr[i + 1], &arr[high]);
    return (i + 1);
}

static void quick_sort_recurse(Product* arr, int low, int high, const char* sortBy) {
    if (low < high) {
        int pi = partition(arr, low, high, sortBy);
        quick_sort_recurse(arr, low, pi - 1, sortBy);
        quick_sort_recurse(arr, pi + 1, high, sortBy);
    }
}

void quick_sort_products(Product* arr, int n, const char* sortBy) {
    if (!arr || n <= 1 || !sortBy) return;
    quick_sort_recurse(arr, 0, n - 1, sortBy);
}
