#ifndef TEAM_H
#define TEAM_H

#include "player.h"
#include "data_structures.h"

typedef struct {
    char name[100];
    int budget;
    Node *players; // Linked list of Players
} Team;

Team* create_team(const char *name, int budget);
void add_player_to_team(Team *team, Player *player);
void display_team(Team *team);

#endif
