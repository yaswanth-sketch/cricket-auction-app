#include "../include/auction.h"
#include "../include/utils.h"
#include <stdio.h>

void start_auction(Auction *auction) {
    print_header("CRICKET AUCTION SYSTEM STARTING");
    Node *temp = auction->available_players;
    while (temp) {
        Player *p = (Player*)temp->data;
        display_player(p);
        process_bid(auction, p);
        temp = temp->next;
    }
}

void process_bid(Auction *auction, Player *player) {
    // Basic logic for manual input or simulation
    printf("Bidding for %s...\n", player->name);
    // For now, let's just mark it as sold to the first team for base price as a stub
    if (auction->teams) {
        Team *t = (Team*)auction->teams->data;
        player->is_sold = 1;
        player->sold_price = player->base_price;
        strcpy(player->team_name, t->name);
        add_player_to_team(t, player);
        printf("Sold to %s for %d!\n", t->name, player->sold_price);
    }
}
