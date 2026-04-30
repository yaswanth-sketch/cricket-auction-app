#ifndef AUCTION_H
#define AUCTION_H

#include "player.h"
#include "team.h"

typedef struct {
    Node *available_players;
    Node *teams;
} Auction;

void start_auction(Auction *auction);
void process_bid(Auction *auction, Player *player);

#endif
