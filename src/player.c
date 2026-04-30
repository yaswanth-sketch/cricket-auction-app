#include "../include/player.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

Player* create_player(int id, const char *name, const char *role, int base_price) {
    Player *p = (Player*)malloc(sizeof(Player));
    p->id = id;
    strcpy(p->name, name);
    strcpy(p->role, role);
    p->base_price = base_price;
    p->sold_price = 0;
    p->is_sold = 0;
    strcpy(p->team_name, "None");
    return p;
}

void display_player(Player *p) {
    printf("[%d] %-20s | %-12s | Base: %-7d | Status: %s\n", 
           p->id, p->name, p->role, p->base_price, 
           p->is_sold ? "SOLD" : "Available");
}
