#include "../include/team.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

Team* create_team(const char *name, int budget) {
    Team *t = (Team*)malloc(sizeof(Team));
    strcpy(t->name, name);
    t->budget = budget;
    t->players = NULL;
    return t;
}

void add_player_to_team(Team *team, Player *player) {
    append_node(&team->players, player);
    team->budget -= player->sold_price;
}

void display_team(Team *team) {
    printf("\nTeam: %s | Budget Left: %d\n", team->name, team->budget);
    printf("Players:\n");
    Node *temp = team->players;
    while (temp) {
        Player *p = (Player*)temp->data;
        printf(" - %s (%d)\n", p->name, p->sold_price);
        temp = temp->next;
    }
}
