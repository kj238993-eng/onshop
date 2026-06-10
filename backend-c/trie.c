#include "trie.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

TrieNode* create_trie_node() {
    TrieNode* node = (TrieNode*)malloc(sizeof(TrieNode));
    if (!node) return NULL;
    
    node->is_end = 0;
    node->product_count = 0;
    node->product_capacity = 4;
    node->product_ids = (char**)malloc(sizeof(char*) * node->product_capacity);
    
    for (int i = 0; i < ALPHABET_SIZE; i++) {
        node->children[i] = NULL;
    }
    return node;
}

void free_trie(TrieNode* root) {
    if (!root) return;
    
    for (int i = 0; i < ALPHABET_SIZE; i++) {
        if (root->children[i]) {
            free_trie(root->children[i]);
        }
    }
    
    for (int i = 0; i < root->product_count; i++) {
        free(root->product_ids[i]);
    }
    free(root->product_ids);
    free(root);
}

static void add_product_id_to_node(TrieNode* node, const char* product_id) {
    // Check if duplicate
    for (int i = 0; i < node->product_count; i++) {
        if (strcmp(node->product_ids[i], product_id) == 0) {
            return;
        }
    }
    
    // Resize if needed
    if (node->product_count >= node->product_capacity) {
        node->product_capacity *= 2;
        node->product_ids = (char**)realloc(node->product_ids, sizeof(char*) * node->product_capacity);
    }
    
    node->product_ids[node->product_count] = strdup(product_id);
    node->product_count++;
}

void trie_insert(TrieNode* root, const char* word, const char* product_id) {
    if (!root || !word || !product_id) return;
    
    TrieNode* curr = root;
    int len = strlen(word);
    
    for (int i = 0; i < len; i++) {
        // Safe mapping to ASCII
        unsigned char c = (unsigned char)tolower(word[i]);
        if (c >= ALPHABET_SIZE) continue; // Skip non-ASCII
        
        if (!curr->children[c]) {
            curr->children[c] = create_trie_node();
        }
        curr = curr->children[c];
        // Associate the product with this prefix node as well, 
        // which helps speed up prefix matching without complete DFS
        add_product_id_to_node(curr, product_id);
    }
    curr->is_end = 1;
}

void trie_insert_product(TrieNode* root, const char* product_name, const char* product_id) {
    if (!root || !product_name || !product_id) return;
    
    // Copy product name to tokenize
    char* name_copy = strdup(product_name);
    if (!name_copy) return;
    
    // Split by spaces and punctuation
    const char* delimiters = " \t\r\n.,!?-()_@/*+";
    char* token = strtok(name_copy, delimiters);
    
    while (token != NULL) {
        if (strlen(token) > 0) {
            trie_insert(root, token, product_id);
        }
        token = strtok(NULL, delimiters);
    }
    
    free(name_copy);
}

// DFS function to collect unique product IDs from a node and its descendants
static void collect_ids(TrieNode* node, char*** results, int* count, int* capacity) {
    if (!node) return;
    
    // Collect from current node
    for (int i = 0; i < node->product_count; i++) {
        char* id = node->product_ids[i];
        
        // Check if already in results
        int exists = 0;
        for (int j = 0; j < *count; j++) {
            if (strcmp((*results)[j], id) == 0) {
                exists = 1;
                break;
            }
        }
        
        if (!exists) {
            if (*count >= *capacity) {
                *capacity *= 2;
                *results = (char**)realloc(*results, sizeof(char*) * (*capacity));
            }
            (*results)[*count] = strdup(id);
            (*count)++;
        }
    }
    
    // Recurse into children
    for (int i = 0; i < ALPHABET_SIZE; i++) {
        if (node->children[i]) {
            collect_ids(node->children[i], results, count, capacity);
        }
    }
}

char** trie_search_prefix(TrieNode* root, const char* prefix, int* out_count) {
    *out_count = 0;
    if (!root || !prefix || strlen(prefix) == 0) return NULL;
    
    TrieNode* curr = root;
    int len = strlen(prefix);
    
    for (int i = 0; i < len; i++) {
        unsigned char c = (unsigned char)tolower(prefix[i]);
        if (c >= ALPHABET_SIZE) return NULL;
        
        if (!curr->children[c]) {
            return NULL; // Prefix not found
        }
        curr = curr->children[c];
    }
    
    // Prefix node found. Now collect all unique product IDs at or below this node.
    int capacity = 8;
    char** results = (char**)malloc(sizeof(char*) * capacity);
    int count = 0;
    
    collect_ids(curr, &results, &count, &capacity);
    
    *out_count = count;
    return results;
}
