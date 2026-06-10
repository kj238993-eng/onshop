#ifndef STACK_H
#define STACK_H

#include "list.h"

typedef struct StackNode {
    CartItem* items;
    int item_count;
    char coupon[32];
    double discount_percent;
    struct StackNode* next;
} StackNode;

typedef struct Stack {
    StackNode* top;
    int size;
} Stack;

Stack* create_stack();
void free_stack(Stack* stack);
void stack_push(Stack* stack, List* cart_list, const char* coupon, double discount_percent);
// Restores the cart list and coupon from the popped stack state.
// Returns 1 if successful, 0 if stack was empty.
int stack_pop(Stack* stack, List* cart_list, char* out_coupon, double* out_discount_percent);
void stack_clear(Stack* stack);

#endif
