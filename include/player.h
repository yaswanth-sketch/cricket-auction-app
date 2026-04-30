#ifndef PLAYER_H
#define PLAYER_H

typedef struct {
    int id;
    char name[100];
    char role[50]; // Batsman, Bowler, All-rounder
    int base_price;
    int sold_price;
    char team_name[100];
    int is_sold;
} Player;

void display_player(Player *p);
Player* create_player(int id, const char *name, const char *role, int base_price);

#endif
