#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "hashmap.h"
#include "trie.h"
#include "list.h"
#include "stack.h"
#include "sort.h"

#define STATE_FILE "state.txt"

// Global logs to send back to UI
char op_log[512] = "";

// Helper to save state in our simple DSL
void save_state(List* cart, Stack* undo, Stack* redo, const char* coupon, double discount) {
    FILE* f = fopen(STATE_FILE, "w");
    if (!f) return;
    
    // Save coupon
    if (coupon && strlen(coupon) > 0) {
        fprintf(f, "COUPON %s %.2f\n", coupon, discount);
    } else {
        fprintf(f, "COUPON NONE 0.00\n");
    }
    
    // Save cart items
    ListNode* curr = cart->head;
    while (curr) {
        fprintf(f, "CART_ITEM %s %d\n", curr->item.product_id, curr->item.quantity);
        curr = curr->next;
    }
    
    // Save Undo Stack (from bottom to top is fine, but top to bottom is easier to output)
    StackNode* u_curr = undo->top;
    while (u_curr) {
        fprintf(f, "STACK_UNDO ");
        for (int i = 0; i < u_curr->item_count; i++) {
            fprintf(f, "%s %d", u_curr->items[i].product_id, u_curr->items[i].quantity);
            if (i < u_curr->item_count - 1) fprintf(f, ",");
        }
        fprintf(f, "|%s %.2f\n", strlen(u_curr->coupon) > 0 ? u_curr->coupon : "NONE", u_curr->discount_percent);
        u_curr = u_curr->next;
    }
    
    // Save Redo Stack
    StackNode* r_curr = redo->top;
    while (r_curr) {
        fprintf(f, "STACK_REDO ");
        for (int i = 0; i < r_curr->item_count; i++) {
            fprintf(f, "%s %d", r_curr->items[i].product_id, r_curr->items[i].quantity);
            if (i < r_curr->item_count - 1) fprintf(f, ",");
        }
        fprintf(f, "|%s %.2f\n", strlen(r_curr->coupon) > 0 ? r_curr->coupon : "NONE", r_curr->discount_percent);
        r_curr = r_curr->next;
    }
    
    fclose(f);
}

// Helper to parse stack frames in our simple DSL
void parse_stack_frame(char* line, Stack* stack) {
    // line format: "STACK_UNDO p1 1,p2 2|DISCOUNT10 10.0"
    // Find the '|' character
    char* pipe = strchr(line, '|');
    if (!pipe) return;
    
    *pipe = '\0';
    char* left = line; // "STACK_UNDO p1 1,p2 2" or "STACK_UNDO "
    char* right = pipe + 1; // "DISCOUNT10 10.0"
    
    // Skip token prefix "STACK_UNDO " or "STACK_REDO "
    char* space = strchr(left, ' ');
    char* items_str = space ? space + 1 : "";
    
    char coupon[32] = "";
    double discount = 0.0;
    sscanf(right, "%s %lf", coupon, &discount);
    if (strcmp(coupon, "NONE") == 0) coupon[0] = '\0';
    
    // Create temporary cart list to push onto stack
    List* temp_cart = create_list();
    
    if (strlen(items_str) > 0 && items_str[0] != '\n') {
        char* item_copy = strdup(items_str);
        char* token = strtok(item_copy, ",");
        while (token) {
            char pid[32] = "";
            int qty = 0;
            if (sscanf(token, "%s %d", pid, &qty) == 2) {
                list_add(temp_cart, pid, qty);
            }
            token = strtok(NULL, ",");
        }
        free(item_copy);
    }
    
    // Push onto stack
    stack_push(stack, temp_cart, coupon, discount);
    
    // Free temporary list
    free_list(temp_cart);
}

// Helper to load state
void load_state(List* cart, Stack* undo, Stack* redo, char* coupon, double* discount) {
    FILE* f = fopen(STATE_FILE, "r");
    if (!f) return; // Start fresh if file does not exist
    
    char line[1024];
    // Stacks are stored top-to-bottom, so when we load them in sequence they would be inverted.
    // To preserve correct order, we can load them into temp stacks, then pop them into the main stacks!
    Stack* temp_undo = create_stack();
    Stack* temp_redo = create_stack();
    
    while (fgets(line, sizeof(line), f)) {
        // Strip trailing newline
        line[strcspn(line, "\r\n")] = '\0';
        
        if (strncmp(line, "COUPON ", 7) == 0) {
            sscanf(line + 7, "%s %lf", coupon, discount);
            if (strcmp(coupon, "NONE") == 0) coupon[0] = '\0';
        } else if (strncmp(line, "CART_ITEM ", 10) == 0) {
            char pid[32];
            int qty;
            if (sscanf(line + 10, "%s %d", pid, &qty) == 2) {
                list_add(cart, pid, qty);
            }
        } else if (strncmp(line, "STACK_UNDO ", 11) == 0) {
            parse_stack_frame(line, temp_undo);
        } else if (strncmp(line, "STACK_REDO ", 11) == 0) {
            parse_stack_frame(line, temp_redo);
        }
    }
    
    fclose(f);
    
    // Reverse temp stacks into main stacks to maintain original order
    // Because parsing top-to-bottom and pushing results in bottom-to-top layout.
    // Reversing them fixes this.
    char c_tmp[32];
    double d_tmp;
    List* l_tmp = create_list();
    
    while (temp_undo->top) {
        stack_pop(temp_undo, l_tmp, c_tmp, &d_tmp);
        stack_push(undo, l_tmp, c_tmp, d_tmp);
    }
    while (temp_redo->top) {
        stack_pop(temp_redo, l_tmp, c_tmp, &d_tmp);
        stack_push(redo, l_tmp, c_tmp, d_tmp);
    }
    
    free_list(l_tmp);
    free_stack(temp_undo);
    free_stack(temp_redo);
}

// Function to print current state in JSON format to stdout
void print_json_output(HashMap* catalog, List* cart, Stack* undo, Stack* redo, 
                       const char* coupon, double discount_percent, 
                       Product* sorted_products, int sorted_count) {
    
    printf("{\n");
    
    // 1. Operation Log
    printf("  \"operation_log\": \"%s\",\n", op_log);
    
    // 2. Active Coupon summary
    double subtotal = 0.0;
    ListNode* curr = cart->head;
    while (curr) {
        Product* p = hashmap_get(catalog, curr->item.product_id);
        if (p) {
            subtotal += p->price * curr->item.quantity;
        }
        curr = curr->next;
    }
    double discount_amount = subtotal * (discount_percent / 100.0);
    double total = subtotal - discount_amount;
    
    printf("  \"summary\": {\n");
    printf("    \"coupon\": \"%s\",\n", coupon ? coupon : "");
    printf("    \"discount_percent\": %.2f,\n", discount_percent);
    printf("    \"discount_amount\": %.2f,\n", discount_amount);
    printf("    \"subtotal\": %.2f,\n", subtotal);
    printf("    \"total\": %.2f\n", total);
    printf("  },\n");
    
    // 3. Stacks Info
    printf("  \"undo_stack_size\": %d,\n", undo->size);
    printf("  \"redo_stack_size\": %d,\n", redo->size);
    
    // 4. Cart Items
    printf("  \"cart\": [\n");
    curr = cart->head;
    while (curr) {
        Product* p = hashmap_get(catalog, curr->item.product_id);
        printf("    {\n");
        printf("      \"product_id\": \"%s\",\n", curr->item.product_id);
        printf("      \"quantity\": %d,\n", curr->item.quantity);
        if (p) {
            printf("      \"name\": \"%s\",\n", p->name);
            printf("      \"price\": %.2f,\n", p->price);
            printf("      \"image_url\": \"%s\"\n", p->image_url);
        } else {
            printf("      \"name\": \"Unknown Product\",\n");
            printf("      \"price\": 0.00,\n");
            printf("      \"image_url\": \"\"\n");
        }
        printf("    }%s\n", curr->next ? "," : "");
        curr = curr->next;
    }
    printf("  ],\n");
    
    // 5. Catalog Products (either custom sorted/filtered or all)
    printf("  \"catalog\": [\n");
    if (sorted_products && sorted_count > 0) {
        for (int i = 0; i < sorted_count; i++) {
            printf("    {\n");
            printf("      \"id\": \"%s\",\n", sorted_products[i].id);
            printf("      \"name\": \"%s\",\n", sorted_products[i].name);
            printf("      \"description\": \"%s\",\n", sorted_products[i].description);
            printf("      \"price\": %.2f,\n", sorted_products[i].price);
            printf("      \"image_url\": \"%s\",\n", sorted_products[i].image_url);
            printf("      \"category\": \"%s\",\n", sorted_products[i].category);
            printf("      \"rating\": %.1f,\n", sorted_products[i].rating);
            printf("      \"discount_percent\": %d\n", sorted_products[i].discount_percent);
            printf("    }%s\n", (i < sorted_count - 1) ? "," : "");
        }
    } else {
        // Print all catalog items from hashmap
        int first = 1;
        for (int i = 0; i < HASH_MAP_SIZE; i++) {
            HashMapNode* node = catalog->buckets[i];
            while (node) {
                if (!first) printf(",\n");
                first = 0;
                printf("    {\n");
                printf("      \"id\": \"%s\",\n", node->value.id);
                printf("      \"name\": \"%s\",\n", node->value.name);
                printf("      \"description\": \"%s\",\n", node->value.description);
                printf("      \"price\": %.2f,\n", node->value.price);
                printf("      \"image_url\": \"%s\",\n", node->value.image_url);
                printf("      \"category\": \"%s\",\n", node->value.category);
                printf("      \"rating\": %.1f,\n", node->value.rating);
                printf("      \"discount_percent\": %d\n", node->value.discount_percent);
                printf("    }");
                node = node->next;
            }
        }
        if (!first) printf("\n");
    }
    printf("  ],\n");
    
    // 6. Visualizer memory representation of C structures
    printf("  \"visualizer\": {\n");
    
    // Hash Map buckets representing chaining
    printf("    \"hashmap\": [\n");
    for (int i = 0; i < HASH_MAP_SIZE; i++) {
        printf("      {\n");
        printf("        \"bucket_index\": %d,\n", i);
        printf("        \"chain\": [\n");
        HashMapNode* node = catalog->buckets[i];
        while (node) {
            printf("          \"%s\"%s\n", node->key, node->next ? "," : "");
            node = node->next;
        }
        printf("        ]\n");
        printf("      }%s\n", (i < HASH_MAP_SIZE - 1) ? "," : "");
    }
    printf("    ],\n");
    
    // Cart Linked List showing pointers representation
    printf("    \"linked_list\": [\n");
    curr = cart->head;
    while (curr) {
        printf("      {\n");
        printf("        \"product_id\": \"%s\",\n", curr->item.product_id);
        printf("        \"prev_ptr\": \"%s\",\n", curr->prev ? curr->prev->item.product_id : "NULL");
        printf("        \"next_ptr\": \"%s\"\n", curr->next ? curr->next->item.product_id : "NULL");
        printf("      }%s\n", curr->next ? "," : "");
        curr = curr->next;
    }
    printf("    ],\n");
    
    // Undo Stack snapshot representation
    printf("    \"undo_stack\": [\n");
    StackNode* sn = undo->top;
    while (sn) {
        printf("      {\n");
        printf("        \"coupon\": \"%s\",\n", sn->coupon);
        printf("        \"discount\": %.2f,\n", sn->discount_percent);
        printf("        \"items\": [");
        for (int i = 0; i < sn->item_count; i++) {
            printf("{\"id\": \"%s\", \"qty\": %d}%s", sn->items[i].product_id, sn->items[i].quantity, (i < sn->item_count - 1) ? ", " : "");
        }
        printf("]\n");
        printf("      }%s\n", sn->next ? "," : "");
        sn = sn->next;
    }
    printf("    ],\n");
    
    // Redo Stack snapshot representation
    printf("    \"redo_stack\": [\n");
    sn = redo->top;
    while (sn) {
        printf("      {\n");
        printf("        \"coupon\": \"%s\",\n", sn->coupon);
        printf("        \"discount\": %.2f,\n", sn->discount_percent);
        printf("        \"items\": [");
        for (int i = 0; i < sn->item_count; i++) {
            printf("{\"id\": \"%s\", \"qty\": %d}%s", sn->items[i].product_id, sn->items[i].quantity, (i < sn->item_count - 1) ? ", " : "");
        }
        printf("]\n");
        printf("      }%s\n", sn->next ? "," : "");
        sn = sn->next;
    }
    printf("    ]\n");
    
    printf("  }\n");
    printf("}\n");
}

int main(int argc, char** argv) {
    // Create and populate core structures
    HashMap* catalog = create_hashmap();
    populate_default_products(catalog);
    
    TrieNode* trie = create_trie_node();
    // Index catalog products in Trie
    for (int i = 0; i < HASH_MAP_SIZE; i++) {
        HashMapNode* node = catalog->buckets[i];
        while (node) {
            trie_insert_product(trie, node->value.name, node->value.id);
            node = node->next;
        }
    }
    
    List* cart = create_list();
    Stack* undo = create_stack();
    Stack* redo = create_stack();
    
    char active_coupon[32] = "";
    double discount_percent = 0.0;
    
    // Load persisted state if exists
    load_state(cart, undo, redo, active_coupon, &discount_percent);
    
    Product* sorted_catalog = NULL;
    int sorted_count = 0;
    
    if (argc > 1) {
        char* action = argv[1];
        
        if (strcmp(action, "--init") == 0) {
            strcpy(op_log, "Initialized empty cart and catalog map.");
        } 
        else if (strcmp(action, "--add") == 0 && argc > 3) {
            char* pid = argv[2];
            int qty = atoi(argv[3]);
            Product* p = hashmap_get(catalog, pid);
            
            if (p) {
                // Save state to undo stack first
                stack_push(undo, cart, active_coupon, discount_percent);
                stack_clear(redo); // Clear redo on new action
                
                list_add(cart, pid, qty);
                sprintf(op_log, "Added %d '%s' to cart. Stored undo snapshot.", qty, p->name);
            } else {
                sprintf(op_log, "Error: Product '%s' not found in Catalog.", pid);
            }
        } 
        else if (strcmp(action, "--remove") == 0 && argc > 2) {
            char* pid = argv[2];
            Product* p = hashmap_get(catalog, pid);
            ListNode* item = list_find(cart, pid);
            
            if (item) {
                stack_push(undo, cart, active_coupon, discount_percent);
                stack_clear(redo);
                
                list_remove(cart, pid);
                sprintf(op_log, "Removed '%s' from cart. Stored undo snapshot.", p ? p->name : pid);
            } else {
                sprintf(op_log, "Error: Product '%s' not in cart.", pid);
            }
        } 
        else if (strcmp(action, "--update") == 0 && argc > 3) {
            char* pid = argv[2];
            int qty = atoi(argv[3]);
            Product* p = hashmap_get(catalog, pid);
            ListNode* item = list_find(cart, pid);
            
            if (item) {
                stack_push(undo, cart, active_coupon, discount_percent);
                stack_clear(redo);
                
                list_update(cart, pid, qty);
                sprintf(op_log, "Updated '%s' quantity to %d. Stored undo snapshot.", p ? p->name : pid, qty);
            } else {
                sprintf(op_log, "Error: Product '%s' not in cart.", pid);
            }
        } 
        else if (strcmp(action, "--clear") == 0) {
            if (cart->size > 0) {
                stack_push(undo, cart, active_coupon, discount_percent);
                stack_clear(redo);
                
                list_clear(cart);
                strcpy(op_log, "Cleared shopping cart. Stored undo snapshot.");
            } else {
                strcpy(op_log, "Cart is already empty.");
            }
        } 
        else if (strcmp(action, "--undo") == 0) {
            // Push current state to redo
            stack_push(redo, cart, active_coupon, discount_percent);
            
            // Pop from undo to restore state
            int success = stack_pop(undo, cart, active_coupon, &discount_percent);
            if (success) {
                strcpy(op_log, "Undid last action. Restored cart snapshot from Undo Stack.");
            } else {
                // Pop failed (stack was empty), restore redo
                char temp_c[32];
                double temp_d;
                stack_pop(redo, cart, temp_c, &temp_d);
                strcpy(op_log, "Undo stack is empty! No actions to revert.");
            }
        } 
        else if (strcmp(action, "--redo") == 0) {
            // Push current state to undo
            stack_push(undo, cart, active_coupon, discount_percent);
            
            // Pop from redo to restore
            int success = stack_pop(redo, cart, active_coupon, &discount_percent);
            if (success) {
                strcpy(op_log, "Redid action. Restored cart snapshot from Redo Stack.");
            } else {
                char temp_c[32];
                double temp_d;
                stack_pop(undo, cart, temp_c, &temp_d);
                strcpy(op_log, "Redo stack is empty! No actions to redo.");
            }
        } 
        else if (strcmp(action, "--coupon") == 0 && argc > 2) {
            char* code = argv[2];
            stack_push(undo, cart, active_coupon, discount_percent);
            stack_clear(redo);
            
            if (strcmp(code, "DISCOUNT10") == 0) {
                strcpy(active_coupon, "DISCOUNT10");
                discount_percent = 10.0;
                strcpy(op_log, "Applied coupon 'DISCOUNT10' (10% off). Stored undo snapshot.");
            } else if (strcmp(code, "DISCOUNT20") == 0) {
                strcpy(active_coupon, "DISCOUNT20");
                discount_percent = 20.0;
                strcpy(op_log, "Applied coupon 'DISCOUNT20' (20% off). Stored undo snapshot.");
            } else if (strcmp(code, "WELCOME50") == 0) {
                strcpy(active_coupon, "WELCOME50");
                discount_percent = 50.0;
                strcpy(op_log, "Applied coupon 'WELCOME50' (50% off). Stored undo snapshot.");
            } else if (strcmp(code, "CLEAR") == 0) {
                active_coupon[0] = '\0';
                discount_percent = 0.0;
                strcpy(op_log, "Removed coupon. Stored undo snapshot.");
            } else {
                // Revert undo push since operation was invalid
                char temp_c[32];
                double temp_d;
                stack_pop(undo, cart, temp_c, &temp_d);
                sprintf(op_log, "Invalid coupon code '%s'.", code);
            }
        }
        else if (strcmp(action, "--search") == 0 && argc > 2) {
            char* prefix = argv[2];
            int match_count = 0;
            char** match_ids = trie_search_prefix(trie, prefix, &match_count);
            
            if (match_count > 0) {
                sorted_catalog = (Product*)malloc(sizeof(Product) * match_count);
                sorted_count = 0;
                for (int i = 0; i < match_count; i++) {
                    Product* p = hashmap_get(catalog, match_ids[i]);
                    if (p) {
                        sorted_catalog[sorted_count++] = *p;
                    }
                    free(match_ids[i]);
                }
                free(match_ids);
                sprintf(op_log, "Trie prefix search matched %d products for prefix '%s'.", sorted_count, prefix);
            } else {
                sprintf(op_log, "Trie search returned 0 matches for prefix '%s'.", prefix);
                sorted_catalog = NULL;
                sorted_count = 0;
            }
        }
        else if (strcmp(action, "--sort") == 0 && argc > 2) {
            char* criteria = argv[2];
            
            // Gather all products into an array
            int capacity = HASH_MAP_SIZE;
            Product* all_products = (Product*)malloc(sizeof(Product) * capacity);
            int count = 0;
            
            for (int i = 0; i < HASH_MAP_SIZE; i++) {
                HashMapNode* node = catalog->buckets[i];
                while (node) {
                    all_products[count++] = node->value;
                    node = node->next;
                }
            }
            
            // Sort using Quick Sort in C
            quick_sort_products(all_products, count, criteria);
            
            sorted_catalog = all_products;
            sorted_count = count;
            sprintf(op_log, "Sorted product catalog using C Quick Sort algorithm based on '%s'.", criteria);
        }
        else {
            sprintf(op_log, "Unknown command argument.");
        }
    } else {
        strcpy(op_log, "Loaded existing cart state.");
    }
    
    // Save updated state back to disk
    save_state(cart, undo, redo, active_coupon, discount_percent);
    
    // Print the complete state as JSON to stdout for Node.js API
    print_json_output(catalog, cart, undo, redo, active_coupon, discount_percent, sorted_catalog, sorted_count);
    
    // Free resources
    if (sorted_catalog && sorted_count > 0 && strcmp(argv[1], "--sort") == 0) {
        free(sorted_catalog);
    } else if (sorted_catalog) {
        free(sorted_catalog);
    }
    
    free_list(cart);
    free_stack(undo);
    free_stack(redo);
    free_trie(trie);
    free_hashmap(catalog);
    
    return 0;
}
