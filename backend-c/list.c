#include "list.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

List* create_list() {
    List* list = (List*)malloc(sizeof(List));
    if (!list) return NULL;
    list->head = NULL;
    list->tail = NULL;
    list->size = 0;
    return list;
}

void free_list(List* list) {
    if (!list) return;
    list_clear(list);
    free(list);
}

ListNode* list_find(List* list, const char* product_id) {
    if (!list || !product_id) return NULL;
    ListNode* curr = list->head;
    while (curr) {
        if (strcmp(curr->item.product_id, product_id) == 0) {
            return curr;
        }
        curr = curr->next;
    }
    return NULL;
}

void list_add(List* list, const char* product_id, int quantity) {
    if (!list || !product_id || quantity <= 0) return;
    
    // Check if item already exists
    ListNode* existing = list_find(list, product_id);
    if (existing) {
        existing->item.quantity += quantity;
        return;
    }
    
    // Create new node
    ListNode* new_node = (ListNode*)malloc(sizeof(ListNode));
    if (!new_node) return;
    
    strncpy(new_node->item.product_id, product_id, sizeof(new_node->item.product_id) - 1);
    new_node->item.product_id[sizeof(new_node->item.product_id) - 1] = '\0';
    new_node->item.quantity = quantity;
    new_node->next = NULL;
    new_node->prev = NULL;
    
    if (list->tail == NULL) {
        list->head = new_node;
        list->tail = new_node;
    } else {
        list->tail->next = new_node;
        new_node->prev = list->tail;
        list->tail = new_node;
    }
    list->size++;
}

int list_remove(List* list, const char* product_id) {
    if (!list || !product_id) return 0;
    
    ListNode* node = list_find(list, product_id);
    if (!node) return 0; // Not found
    
    if (node->prev) {
        node->prev->next = node->next;
    } else {
        list->head = node->next; // Node was head
    }
    
    if (node->next) {
        node->next->prev = node->prev;
    } else {
        list->tail = node->prev; // Node was tail
    }
    
    free(node);
    list->size--;
    return 1;
}

int list_update(List* list, const char* product_id, int quantity) {
    if (!list || !product_id) return 0;
    
    if (quantity <= 0) {
        return list_remove(list, product_id);
    }
    
    ListNode* node = list_find(list, product_id);
    if (!node) return 0;
    
    node->item.quantity = quantity;
    return 1;
}

void list_clear(List* list) {
    if (!list) return;
    ListNode* curr = list->head;
    while (curr) {
        ListNode* temp = curr;
        curr = curr->next;
        free(temp);
    }
    list->head = NULL;
    list->tail = NULL;
    list->size = 0;
}
