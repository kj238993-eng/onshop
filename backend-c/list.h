#ifndef LIST_H
#define LIST_H

typedef struct CartItem {
    char product_id[32];
    int quantity;
} CartItem;

typedef struct ListNode {
    CartItem item;
    struct ListNode* prev;
    struct ListNode* next;
} ListNode;

typedef struct List {
    ListNode* head;
    ListNode* tail;
    int size;
} List;

List* create_list();
void free_list(List* list);
void list_add(List* list, const char* product_id, int quantity);
int list_remove(List* list, const char* product_id);
int list_update(List* list, const char* product_id, int quantity);
void list_clear(List* list);
ListNode* list_find(List* list, const char* product_id);

#endif
