#ifndef DATA_STRUCTURES_H
#define DATA_STRUCTURES_H

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

// Generic Linked List Node
typedef struct Node {
    void *data;
    struct Node *next;
} Node;

// Hash Table structure
#define TABLE_SIZE 100
typedef struct HashTable {
    Node *buckets[TABLE_SIZE];
} HashTable;

// Function prototypes for linked list
Node* create_node(void *data);
void append_node(Node **head, void *data);

// Function prototypes for hash table
HashTable* create_hash_table();
unsigned int hash(const char *key);
void insert_hash(HashTable *table, const char *key, void *data);
void* search_hash(HashTable *table, const char *key);

#endif
