#include "../include/data_structures.h"

HashTable* create_hash_table() {
    HashTable *table = (HashTable*)malloc(sizeof(HashTable));
    for (int i = 0; i < TABLE_SIZE; i++) {
        table->buckets[i] = NULL;
    }
    return table;
}

unsigned int hash(const char *key) {
    unsigned int hash = 0;
    while (*key) {
        hash = (hash << 5) + *key++;
    }
    return hash % TABLE_SIZE;
}

void insert_hash(HashTable *table, const char *key, void *data) {
    unsigned int index = hash(key);
    append_node(&table->buckets[index], data);
}

void* search_hash(HashTable *table, const char *key) {
    unsigned int index = hash(key);
    Node *temp = table->buckets[index];
    // This is a simplified search; usually, you'd compare keys stored in data
    return temp ? temp->data : NULL;
}
