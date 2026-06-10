#ifndef TRIE_H
#define TRIE_H

#define ALPHABET_SIZE 128 // Standard ASCII range

typedef struct TrieNode {
    struct TrieNode* children[ALPHABET_SIZE];
    char** product_ids;
    int product_count;
    int product_capacity;
    int is_end;
} TrieNode;

TrieNode* create_trie_node();
void free_trie(TrieNode* root);
void trie_insert(TrieNode* root, const char* word, const char* product_id);
void trie_insert_product(TrieNode* root, const char* product_name, const char* product_id);
char** trie_search_prefix(TrieNode* root, const char* prefix, int* out_count);

#endif
