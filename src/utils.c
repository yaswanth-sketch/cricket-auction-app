#include "../include/utils.h"
#include "../include/player.h"
#include "../include/data_structures.h"
#include <stdio.h>
#include <stdlib.h>

void clear_screen() {
    #ifdef _WIN32
        system("cls");
    #else
        system("clear");
    #endif
}

void print_header(const char *text) {
    printf("\n========================================\n");
    printf("       %s\n", text);
    printf("========================================\n");
}

void load_players_from_file(const char *filename, Node **head) {
    FILE *file = fopen(filename, "r");
    if (!file) {
        printf("Error: Could not open file %s\n", filename);
        return;
    }

    int id, price;
    char name[100], role[50];
    while (fscanf(file, "%d,%99[^,],%49[^,],%d", &id, name, role, &price) == 4) {
        Player *p = create_player(id, name, role, price);
        append_node(head, p);
    }

    fclose(file);
}
