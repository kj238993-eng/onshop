#include "stack.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

Stack* create_stack() {
    Stack* stack = (Stack*)malloc(sizeof(Stack));
    if (!stack) return NULL;
    stack->top = NULL;
    stack->size = 0;
    return stack;
}

void free_stack(Stack* stack) {
    if (!stack) return;
    stack_clear(stack);
    free(stack);
}

void stack_push(Stack* stack, List* cart_list, const char* coupon, double discount_percent) {
    if (!stack || !cart_list) return;
    
    StackNode* new_node = (StackNode*)malloc(sizeof(StackNode));
    if (!new_node) return;
    
    // Copy coupon details
    if (coupon) {
        strncpy(new_node->coupon, coupon, sizeof(new_node->coupon) - 1);
        new_node->coupon[sizeof(new_node->coupon) - 1] = '\0';
    } else {
        new_node->coupon[0] = '\0';
    }
    new_node->discount_percent = discount_percent;
    
    // Snapshot the cart list items
    new_node->item_count = cart_list->size;
    if (cart_list->size > 0) {
        new_node->items = (CartItem*)malloc(sizeof(CartItem) * cart_list->size);
        if (!new_node->items) {
            free(new_node);
            return;
        }
        
        ListNode* curr = cart_list->head;
        int idx = 0;
        while (curr) {
            new_node->items[idx++] = curr->item;
            curr = curr->next;
        }
    } else {
        new_node->items = NULL;
    }
    
    // Push onto stack
    new_node->next = stack->top;
    stack->top = new_node;
    stack->size++;
}

int stack_pop(Stack* stack, List* cart_list, char* out_coupon, double* out_discount_percent) {
    if (!stack || !stack->top || !cart_list) return 0;
    
    StackNode* popped = stack->top;
    stack->top = popped->next;
    stack->size--;
    
    // Restore cart list
    list_clear(cart_list);
    for (int i = 0; i < popped->item_count; i++) {
        list_add(cart_list, popped->items[i].product_id, popped->items[i].quantity);
    }
    
    // Restore coupon details
    if (out_coupon) {
        strcpy(out_coupon, popped->coupon);
    }
    if (out_discount_percent) {
        *out_discount_percent = popped->discount_percent;
    }
    
    // Free resources of popped node
    if (popped->items) {
        free(popped->items);
    }
    free(popped);
    
    return 1;
}

void stack_clear(Stack* stack) {
    if (!stack) return;
    
    StackNode* curr = stack->top;
    while (curr) {
        StackNode* temp = curr;
        curr = curr->next;
        if (temp->items) {
            free(temp->items);
        }
        free(temp);
    }
    stack->top = NULL;
    stack->size = 0;
}
